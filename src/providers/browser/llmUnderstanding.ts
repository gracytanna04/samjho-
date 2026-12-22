"use client";

// Browser side of the optional language-model understanding.
// Asks our server only when it says a model is configured; gives up after
// 3 seconds; re-validates the answer. Any problem → null (keyword rules).

import { answerFromFacts, validFactIds, type GroundedAnswer } from "@/content/facts";
import type { LanguageCode } from "@/i18n/languages";
import { validateHint, type UnderstandingHint } from "@/engine/hint";

let enabledPromise: Promise<boolean> | null = null;

export function llmEnabled(): Promise<boolean> {
  enabledPromise ??= fetch("/api/speech/status", { cache: "no-store" })
    .then((r) => r.json())
    .then((d: { llm?: boolean }) => Boolean(d.llm))
    .catch(() => false);
  return enabledPromise;
}

export type RecentLine = { who: "person" | "samjho"; text: string };

/** One call to an AI route. Gives up after `ms`; any problem → null, and the fixed rules carry on alone. */
async function ask(path: string, body: object, ms: number): Promise<Record<string, unknown> | null> {
  if (!(await llmEnabled())) return null;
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

export async function getUnderstandingHint(
  text: string,
  language: string,
  context: { mode: string; question?: string; recent?: RecentLine[] },
): Promise<UnderstandingHint | null> {
  const data = await ask("/api/understand", { text, language, ...context }, AI_WAIT_MS);
  return data ? validateHint(data.hint) : null;
}

/** Optional model opinion on a teach-back answer. Only ever used to ask a follow-up. */
export async function getLlmGrade(
  text: string,
  language: string,
  conceptId: string,
  pointIds?: string[],
): Promise<{ pointId: string; covered: boolean; contradicted: boolean }[] | null> {
  const data = await ask("/api/grade", { text, language, conceptId, pointIds }, AI_WAIT_MS);
  if (!data || !Array.isArray(data.points)) return null;
  return data.points
    .filter((p): p is { pointId: string; covered: boolean; contradicted: boolean } =>
      typeof p === "object" && p !== null && typeof (p as Record<string, unknown>).pointId === "string" &&
      typeof (p as Record<string, unknown>).covered === "boolean" && typeof (p as Record<string, unknown>).contradicted === "boolean")
    .slice(0, 10);
}

/** An answer to the person's own question, made only of sentences from Samjho's lessons. Null: nothing fits, or no AI. */
export async function findAnswer(text: string, language: LanguageCode, recent: RecentLine[] = []): Promise<GroundedAnswer | null> {
  const data = await ask("/api/answer", { text, recent }, AI_WAIT_MS);
  const ids = data ? validFactIds(data.factIds) : null;
  return ids?.length ? answerFromFacts(ids, language) : null;
}
