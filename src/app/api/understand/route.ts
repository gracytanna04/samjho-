// POST /api/understand  { text, language, mode?, question? }
// → { enabled: false } when no language model is configured (no ANTHROPIC_API_KEY, or LLM_PROVIDER=off)
// → { enabled: true, hint: UnderstandingHint | null }
// Text is redacted on the server before anything leaves it.

import { connection, NextResponse } from "next/server";
import { getLlmConfig, interpretUtterance, LLM_MAX_OUTPUT_TOKENS, takeLastUsage } from "@/server/understanding/llm";
import { recordAiCall } from "@/server/aiMetrics";
import { redactSecrets } from "@/lib/redact";
import { allowRequest, clientKey, estimateLlmTokens, spendLlmTokens } from "@/server/speech/limits";

export async function POST(request: Request) {
  await connection();
  const config = getLlmConfig();
  if (!config) return NextResponse.json({ enabled: false });
  // Paid model calls: per-client rate limit and a daily token budget (the client treats 429 as "no hint").
  if (!allowRequest(`llm:${clientKey(request)}`, config.perMinute)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const raw = typeof body?.text === "string" ? body.text : "";
  const language = body?.language === "gu" ? "gu" : "en";
  const mode = typeof body?.mode === "string" ? body.mode.slice(0, 20) : "idle";
  const question = typeof body?.question === "string" ? redactSecrets(body.question.slice(0, 300)).text : undefined;
  const { text } = redactSecrets(raw.slice(0, 500));
  if (text.trim().length < 2) return NextResponse.json({ enabled: true, hint: null });
  if (!spendLlmTokens(estimateLlmTokens(text.length + (question?.length ?? 0) + 2_000, LLM_MAX_OUTPUT_TOKENS), config.dailyTokens)) {
    return NextResponse.json({ error: "budget_exhausted" }, { status: 429 });
  }
  const hint = await interpretUtterance(text, language, { mode, question }, config);
  recordAiCall("understand", hint !== null, takeLastUsage());
  return NextResponse.json({ enabled: true, hint }, { headers: { "cache-control": "no-store" } });
}
