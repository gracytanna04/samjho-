// POST /api/answer  { text, language, recent?, question?, topic?, pointIds? }
// → { enabled: false } when no language model is configured
// → { enabled: true, factIds: string[] | null, reply: string | null, hint: UnderstandingHint | null, points: LlmPointGradeOut[] | null }
//   factIds: lesson sentences that answer it (src/content/facts.ts); null = the model failed
//   reply:   the AI's own short answer when no lesson sentence fits, already checked by safeReply();
//            for a lesson answer, one warm sentence about it; null = a possible scam, unclear, or it broke a rule
//   hint:    a possible scam (with its warning signs), or "I did not understand"
//   points:  it is a try at the waiting lesson question, and these ideas are in it. gradeAnswer() decides what that counts for
// One call says all of this, because a free AI plan allows few calls. The browser checks everything again and marks an AI-written answer as one.

import { connection, NextResponse } from "next/server";
import { ANSWER_SYSTEM, answerPerson, getLlmConfig, llmGraderEnabled, LLM_MAX_OUTPUT_TOKENS } from "@/server/understanding/llm";
import { readRecent } from "@/server/understanding/recent";
import { recordAiCall } from "@/server/aiMetrics";
import { reserveAiTokens } from "@/server/aiBudget";
import { getConcept, type ConceptId } from "@/content/concepts";
import { getPack } from "@/content/packs";
import { topicFacts } from "@/content/facts";
import { askedConcept } from "@/engine/learner";
import { LANGUAGES } from "@/i18n/languages";
import { redactSecrets } from "@/lib/redact";
import { allowRequest, clientKey, estimateLlmTokens } from "@/server/speech/limits";

const MAX_TOPICS = 2;

export async function POST(request: Request) {
  await connection();
  const config = getLlmConfig();
  if (!config) return NextResponse.json({ enabled: false });
  if (!allowRequest(`llm:${clientKey(request)}`, config.perMinute)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const { text } = redactSecrets(typeof body?.text === "string" ? body.text.slice(0, 500) : "");
  if (text.trim().length < 2) return NextResponse.json({ enabled: true, factIds: [], reply: null, hint: null, points: null });
  const recent = readRecent(body?.recent);
  const question = typeof body?.question === "string" ? redactSecrets(body.question.slice(0, 300)).text : undefined;
  const language = LANGUAGES.find((l) => l.code === body?.language) ?? LANGUAGES.find((l) => l.code === "en")!;
  const open = typeof body?.topic === "string" && getConcept(body.topic) ? (body.topic as ConceptId) : null;
  const asked = Array.isArray(body?.pointIds) ? (body.pointIds as unknown[]) : null;
  const points = question && open && llmGraderEnabled()
    ? getPack(open, language.code).teachBack.rubric.filter((p) => !asked || asked.includes(p.id)).map(({ id, label }) => ({ id, label }))
    : undefined;
  // What they name now, then the lesson that is open, then what was said just before.
  const named = [askedConcept(text), open, ...recent.map((r) => askedConcept(r.text)).reverse()];
  const topics = [...new Set(named.filter((id): id is ConceptId => id !== null))].slice(0, MAX_TOPICS);

  const chars = ANSWER_SYSTEM.length + topicFacts(topics).length + 500 + text.length + recent.reduce((n, r) => n + r.text.length, 0);
  const refused = await reserveAiTokens(request, estimateLlmTokens(chars, LLM_MAX_OUTPUT_TOKENS), config);
  if (refused) return NextResponse.json({ error: refused }, { status: 429 });
  const result = await answerPerson(text, { lang: language.code, langName: language.englishName, question, points, topics, recent }, config);
  recordAiCall("answer", result);
  return NextResponse.json(
    { enabled: true, factIds: result.value?.factIds ?? null, reply: result.value?.reply ?? null, hint: result.value?.hint ?? null, points: result.value?.points ?? null },
    { headers: { "cache-control": "no-store" } },
  );
}
