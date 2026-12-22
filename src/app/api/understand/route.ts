// POST /api/understand  { text, language, mode?, question?, recent? }
// → { enabled: false } when no language model is configured (no ANTHROPIC_API_KEY or GROQ_API_KEY, or LLM_PROVIDER=off)
// → { enabled: true, hint: UnderstandingHint | null }
// Text is redacted on the server before anything leaves it.

import { connection, NextResponse } from "next/server";
import { getLlmConfig, interpretUtterance, LLM_MAX_OUTPUT_TOKENS } from "@/server/understanding/llm";
import { recordAiCall } from "@/server/aiMetrics";
import { reserveAiTokens } from "@/server/aiBudget";
import { readRecent } from "@/server/understanding/recent";
import { redactSecrets } from "@/lib/redact";
import { allowRequest, clientKey, estimateLlmTokens } from "@/server/speech/limits";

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
  const recent = readRecent(body?.recent);
  const chars = text.length + (question?.length ?? 0) + recent.reduce((n, r) => n + r.text.length, 0) + 4_000;
  const refused = await reserveAiTokens(request, estimateLlmTokens(chars, LLM_MAX_OUTPUT_TOKENS), config);
  if (refused) return NextResponse.json({ error: refused }, { status: 429 });
  const result = await interpretUtterance(text, language, { mode, question, recent }, config);
  recordAiCall("understand", result);
  return NextResponse.json({ enabled: true, hint: result.value }, { headers: { "cache-control": "no-store" } });
}
