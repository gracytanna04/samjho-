import "server-only";

// Groq's chat API (OpenAI-style), over plain fetch so no extra package is needed.
// Docs checked 2026-12-22: console.groq.com/docs/structured-outputs, /reasoning, /vision.
// Same prompts, same schemas and same checks as the Anthropic path (llm.ts askJson).

import { z } from "zod";

export type GroqContent = string | ({ type: "text"; text: string } | { type: "image_url"; image_url: { url: string } })[];

export type GroqCall = {
  apiKey: string;
  baseUrl: string;
  model: string;
  maxTokens: number;
  timeoutMs: number;
  system: string;
  content: GroqContent;
  schema: z.ZodType;
};

/** `failure` uses the same short codes as the Anthropic path. */
export type GroqReply = { json: unknown; failure: string | null; inputTokens: number; outputTokens: number; /** On http_429: how long Groq asks us to wait. */ retryAfterMs?: number };

/** Keeps thinking short (or off) so an answer comes inside the time a person will wait. Unknown models get no setting. */
export function reasoningParams(model: string): Record<string, unknown> {
  if (model.startsWith("openai/gpt-oss")) return { reasoning_effort: "low", include_reasoning: false };
  if (model.startsWith("qwen/")) return { reasoning_effort: "none", reasoning_format: "hidden" };
  return {};
}

/**
 * Models that have used up their limit, and until when. They are skipped, so nobody waits for a call that will be refused.
 * Kept in this server instance's memory. A daily limit can ask for hours: we look again every ten minutes, in case the plan changed.
 */
const resting = new Map<string, number>();
const REST_DEFAULT_MS = 15_000;
const REST_MAX_MS = 600_000;

/** Asks the first model that is not resting, then the next one when Groq says its limit is used up. Other failures are not retried. */
export async function askGroqInTurn(models: string[], ask: (model: string) => Promise<GroqReply>, now = Date.now): Promise<GroqReply & { model: string }> {
  let last: GroqReply & { model: string } = { json: null, failure: "http_429", inputTokens: 0, outputTokens: 0, model: models[0] };
  for (const model of models) {
    if ((resting.get(model) ?? 0) > now()) continue;
    last = { ...(await ask(model)), model };
    if (last.failure !== "http_429") return last;
    resting.set(model, now() + Math.min(last.retryAfterMs ?? REST_DEFAULT_MS, REST_MAX_MS));
  }
  return last;
}

export function resetRestingForTests(): void {
  resting.clear();
}

/** One schema-checked call. Never throws. */
export async function askGroq(call: GroqCall, fetchImpl: typeof fetch = fetch): Promise<GroqReply> {
  const reply: GroqReply = { json: null, failure: null, inputTokens: 0, outputTokens: 0 };
  const schema: Record<string, unknown> = z.toJSONSchema(call.schema);
  delete schema.$schema; // only names the JSON Schema version
  try {
    const res = await fetchImpl(`${call.baseUrl}/chat/completions`, {
      method: "POST",
      headers: { authorization: `Bearer ${call.apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({
        model: call.model,
        max_completion_tokens: call.maxTokens,
        temperature: 0,
        ...reasoningParams(call.model),
        response_format: { type: "json_schema", json_schema: { name: "result", strict: true, schema } },
        messages: [{ role: "system", content: call.system }, { role: "user", content: call.content }],
      }),
      signal: AbortSignal.timeout(call.timeoutMs),
    });
    if (!res.ok) return { ...reply, failure: `http_${res.status}`, ...(res.status === 429 ? { retryAfterMs: 1000 * Number(res.headers.get("retry-after")) || undefined } : {}) };
    const data = (await res.json()) as {
      choices?: { finish_reason?: string; message?: { content?: string | null } }[];
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    reply.inputTokens = data.usage?.prompt_tokens ?? 0;
    reply.outputTokens = data.usage?.completion_tokens ?? 0;
    const choice = data.choices?.[0];
    if (choice?.finish_reason === "length") return { ...reply, failure: "cut_off" };
    const parsed = call.schema.safeParse(JSON.parse(choice?.message?.content ?? ""));
    return parsed.success ? { ...reply, json: parsed.data } : { ...reply, failure: "bad_output" };
  } catch (err) {
    const name = err instanceof Error ? err.name : "";
    return { ...reply, failure: name === "TimeoutError" || name === "AbortError" ? "timeout" : err instanceof SyntaxError ? "bad_output" : "network" };
  }
}
