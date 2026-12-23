// The lesson sentences Samjho may use to answer a person's own question.
//
// They are the facts, corrections and safety notes already written in the lessons,
// plus the safety steps. The AI only picks ids from this list; Samjho says the
// sentences word for word, in the person's language, and shows where they come from.
// They come first. Only when none fits may the AI write a short answer itself (src/engine/aiReply.ts).

import { CONCEPTS, type ConceptId } from "./concepts";
import { packAllowed } from "./contentGate";
import { getPack } from "./packs";
import { CONCEPT_SOURCES, STEP_SOURCES, sourcesFor, type Source } from "./sources";
import { SAFETY_STRINGS, type StepId } from "@/i18n/safety";
import type { LanguageCode } from "@/i18n/languages";

/** Short answers: two or three sentences at most. */
export const MAX_ANSWER_FACTS = 3;

const CONCEPT_ORDER = CONCEPTS.map((c) => c.id) as ConceptId[];
const STEP_ORDER = Object.keys(STEP_SOURCES) as StepId[];

type Fact = { id: string; text: string };

/** Ids are positions ("otp.fact.0", "step.lost_block"), the same in every language because every pack has the same shape. */
export function allFacts(lang: LanguageCode): Fact[] {
  const steps = STEP_ORDER.map((id) => ({ id: `step.${id}`, text: SAFETY_STRINGS[lang].steps[id] }));
  const lessons = CONCEPT_ORDER.flatMap((id) => {
    const pack = getPack(id, lang, { request: false });
    return [
      { id: `${id}.meaning`, text: pack.definition },
      ...pack.facts.map((text, i) => ({ id: `${id}.fact.${i}`, text })),
      ...pack.misunderstandings.map((m, i) => ({ id: `${id}.truth.${i}`, text: m.truth })),
      ...pack.safetyNotes.map((text, i) => ({ id: `${id}.note.${i}`, text })),
    ];
  });
  return [...lessons, ...steps];
}

const KNOWN = new Set(allFacts("en").map((f) => f.id));

/** What every topic is, and the safety steps: the same for every question, so the AI service can reuse it. */
export function commonFacts(): string {
  return factLines((f) => f.id.startsWith("step.") || f.id.endsWith(".meaning"));
}

/** Everything the lessons say about these topics. Kept apart so that a question does not carry all thirteen lessons. */
export function topicFacts(topics: ConceptId[]): string {
  return factLines((f) => !f.id.endsWith(".meaning") && topics.some((id) => f.id.startsWith(`${id}.`)));
}

/** In English; the ids are what matters. */
const factLines = (keep: (f: Fact) => boolean) => allFacts("en").filter(keep).map((f) => `${f.id}: ${f.text}`).join("\n");

/** Keeps known ids only, without repeats, at most three. An empty list means "Samjho does not know". */
export function validFactIds(raw: unknown): string[] | null {
  if (!Array.isArray(raw) || !raw.every((x) => typeof x === "string")) return null;
  return [...new Set(raw as string[])].filter((id) => KNOWN.has(id)).slice(0, MAX_ANSWER_FACTS);
}

export type GroundedAnswer = { text: string; sources: Source[]; /** Written by the AI, not taken from a lesson. */ ai?: true };

/** The chosen sentences in the person's language, with their public sources. Null when nothing was chosen. */
export function answerFromFacts(ids: string[], lang: LanguageCode): GroundedAnswer | null {
  // A lesson that is not shown in this language (still waiting for review) is not quoted either.
  const facts = allFacts(lang).filter((f) => f.id.startsWith("step.") || packAllowed(f.id.split(".")[0] as ConceptId, lang));
  const chosen = validFactIds(ids)?.flatMap((id) => facts.find((f) => f.id === id) ?? []) ?? [];
  if (!chosen.length) return null;
  const sourceIds = chosen.flatMap((f) => {
    const [head, step] = f.id.split(".");
    return head === "step" ? STEP_SOURCES[step as StepId] : CONCEPT_SOURCES[head as ConceptId];
  });
  return { text: [...new Set(chosen.map((f) => f.text))].join(" "), sources: sourcesFor(sourceIds) };
}
