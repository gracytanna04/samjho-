// POST /api/grade  { text, language, conceptId, pointIds? }
// → { enabled: false } without ANTHROPIC_API_KEY, or with LLM_PROVIDER=off or LLM_GRADER=off.
// → { enabled: true, points: [{ pointId, covered, contradicted, evidence }] | null }
// The answer is redacted on the server first. The result can only make Samjho
// ask a follow-up question; it can never pass an answer.

import { connection, NextResponse } from "next/server";
import { getLlmConfig, gradeTeachBack, llmGraderEnabled, LLM_MAX_OUTPUT_TOKENS } from "@/server/understanding/llm";
import { recordAiCall } from "@/server/aiMetrics";
import { reserveAiTokens } from "@/server/aiBudget";
import { redactSecrets } from "@/lib/redact";
import { allowRequest, clientKey, estimateLlmTokens } from "@/server/speech/limits";
import { getPack } from "@/content/packs";
import { CONCEPT_IDS } from "@/engine/hint";
import type { ConceptId } from "@/content/concepts";

export async function POST(request: Request) {
  await connection();
  const config = getLlmConfig();
  if (!config || !llmGraderEnabled()) return NextResponse.json({ enabled: false });
  // Paid model calls: per-client rate limit and a daily token budget (the client treats 429 as "no opinion").
  if (!allowRequest(`llm:${clientKey(request)}`, config.perMinute)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const conceptId = body?.conceptId as ConceptId;
  if (!CONCEPT_IDS.includes(conceptId)) return NextResponse.json({ enabled: true, points: null });
  const language = body?.language === "gu" ? "gu" : "en";
  const { text } = redactSecrets(typeof body?.text === "string" ? body.text.slice(0, 600) : "");
  if (text.trim().length < 2) return NextResponse.json({ enabled: true, points: null });
  const pack = getPack(conceptId, language);
  const wanted = Array.isArray(body?.pointIds) ? (body.pointIds as unknown[]).filter((x): x is string => typeof x === "string") : null;
  const points = pack.teachBack.rubric.filter((p) => !wanted || wanted.includes(p.id)).map((p) => ({ id: p.id, label: p.label }));
  const refused = await reserveAiTokens(request, estimateLlmTokens(text.length + 3_000, LLM_MAX_OUTPUT_TOKENS), config);
  if (refused) return NextResponse.json({ error: refused }, { status: 429 });
  const result = await gradeTeachBack(text, language, pack.teachBack.question, points, config);
  recordAiCall("grade", result);
  return NextResponse.json({ enabled: true, points: result.value }, { headers: { "cache-control": "no-store" } });
}
