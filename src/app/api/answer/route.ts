// POST /api/answer  { text, recent? }
// → { enabled: false } when no language model is configured
// → { enabled: true, factIds: string[] | null }   [] = no lesson sentence answers it; null = the model failed
// The model only picks sentences that are already in Samjho's lessons (src/content/facts.ts).
// The browser says those sentences, so no text written by the model is ever shown.

import { connection, NextResponse } from "next/server";
import { chooseFacts, getLlmConfig, LLM_MAX_OUTPUT_TOKENS } from "@/server/understanding/llm";
import { readRecent } from "@/server/understanding/recent";
import { recordAiCall } from "@/server/aiMetrics";
import { reserveAiTokens } from "@/server/aiBudget";
import { factCatalogue } from "@/content/facts";
import { redactSecrets } from "@/lib/redact";
import { allowRequest, clientKey, estimateLlmTokens } from "@/server/speech/limits";

const PROMPT_CHARS = factCatalogue().length + 2_500;

export async function POST(request: Request) {
  await connection();
  const config = getLlmConfig();
  if (!config) return NextResponse.json({ enabled: false });
  if (!allowRequest(`llm:${clientKey(request)}`, config.perMinute)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const { text } = redactSecrets(typeof body?.text === "string" ? body.text.slice(0, 500) : "");
  if (text.trim().length < 2) return NextResponse.json({ enabled: true, factIds: [] });
  const recent = readRecent(body?.recent);
  const chars = PROMPT_CHARS + text.length + recent.reduce((n, r) => n + r.text.length, 0);
  const refused = await reserveAiTokens(request, estimateLlmTokens(chars, LLM_MAX_OUTPUT_TOKENS), config);
  if (refused) return NextResponse.json({ error: refused }, { status: 429 });
  const result = await chooseFacts(text, recent, config);
  recordAiCall("answer", result);
  return NextResponse.json({ enabled: true, factIds: result.value }, { headers: { "cache-control": "no-store" } });
}
