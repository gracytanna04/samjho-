"use client";

// Browser side of the optional language-model understanding.
// Asks our server only when it says a model is configured; gives up after
// 3 seconds; re-validates the answer. Any problem → null (keyword rules).

import { answerFromFacts, validFactIds, type GroundedAnswer } from "@/content/facts";
import { llmEnabled } from "./llmEnabled";
import type { LanguageCode } from "@/i18n/languages";
import { safeReply } from "@/engine/aiReply";
import type { LlmPointGrade } from "@/engine/grader";
import { validateHint, type UnderstandingHint } from "@/engine/hint";

export type RecentLine = { who: "person" | "samjho"; text: string };

/** One call to an AI route. Gives up after `ms`; any problem → null, and the fixed rules carry on alone. */
async function ask(path: string, body: object, ms: number): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(ms),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, unknown>;
    return data.enabled ? data : null;
  } catch {
    return null;
  }
}

/** The most Samjho keeps a person waiting for the AI before it answers with its rules. */
export const AI_WAIT_MS = 3_000;
/** For an open question the rules have no answer of their own, so a little longer is worth it. Most answers come within a second or two. */
export const ANSWER_WAIT_MS = 5_000;

export async function getUnderstandingHint(
  text: string,
  language: string,
  context: { mode: string; question?: string; recent?: RecentLine[] },
): Promise<UnderstandingHint | null> {
  if (!(await llmEnabled())) return null;
  const data = await ask("/api/understand", { text, language, ...context }, AI_WAIT_MS);
  return data ? validateHint(data.hint) : null;
}

function readPoints(raw: unknown): LlmPointGrade[] | null {
  if (!Array.isArray(raw)) return null;
  const is = (p: unknown): p is LlmPointGrade => {
    const x = (p ?? {}) as Record<string, unknown>;
    return typeof x.pointId === "string" && typeof x.covered === "boolean" && typeof x.contradicted === "boolean" && typeof x.evidence === "string";
  };
  return raw.filter(is).slice(0, 10);
}

export type Understood = {
  /** Sentences from Samjho's lessons when they fit, otherwise a short answer the AI wrote (`ai: true`). */
  answer: GroundedAnswer | null;
  /** It was not for an answer: a possible scam, or somebody who is lost. */
  hint: UnderstandingHint | null;
  /** It was a try at the lesson question: the ideas in it. */
  llmGrade: LlmPointGrade[] | null;
  /** One warm sentence about that try. */
  reaction: string | null;
  /** There is an AI, but no usable answer came: it was busy, too slow, or what it wrote broke a safety rule. */
  missed: boolean;
};

/** One call for what the person meant: an answer to the lesson question, or whatever they asked or told us outside the rules. Null: no AI. */
export async function understand(
  text: string,
  language: LanguageCode,
  context: { recent?: RecentLine[]; question?: string; topic?: string; pointIds?: string[] } = {},
): Promise<Understood | null> {
  if (!(await llmEnabled())) return null;
  const data = await ask("/api/answer", { text, language, ...context }, ANSWER_WAIT_MS);
  if (!data) return { answer: null, hint: null, llmGrade: null, reaction: null, missed: true };
  const ids = validFactIds(data.factIds);
  const reply = safeReply(data.reply, language);
  const llmGrade = readPoints(data.points);
  return {
    answer: ids?.length ? answerFromFacts(ids, language) : reply && !llmGrade ? { text: reply, sources: [], ai: true } : null,
    hint: validateHint(data.hint),
    llmGrade,
    reaction: llmGrade && reply,
    missed: data.factIds === null || (typeof data.withheld === "string" && data.withheld !== "unclear"),
  };
}
