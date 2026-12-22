// Deterministic teach-back evaluation.
// Checks an answer against a concept's rubric and known misconceptions.
// An AI model may later help interpret free text, but this rubric stays the
// source of truth for what "understood" means.

import type { KeywordRule, Misconception, RubricPoint } from "@/content/schema";
import { normaliseDigits } from "@/lib/redact";

export function normaliseText(text: string): string {
  return normaliseDigits(text)
    .normalize("NFC")
    .toLowerCase()
    // Treat Gujarati nukta/chandra variants used in loanwords as equal (ઑ → ઓ, ૉ → ો).
    .replace(/ઑ/g, "ઓ")
    .replace(/ૉ/g, "ો")
    .replace(/[’']/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function matchesRule(text: string, rule: KeywordRule): boolean {
  const t = normaliseText(text);
  return rule.some((alternative) => alternative.every((word) => t.includes(normaliseText(word))));
}

export type Evaluation = {
  /** "understood": all required points, no misconception. */
  verdict: "understood" | "partial" | "not_yet";
  covered: RubricPoint[];
  missing: RubricPoint[];
  misconceptions: Misconception[];
  /** 0..1 share of required points covered (shown only as feedback, never as a "score"). */
  coverage: number;
};

/** The evaluation of words that were not an answer to anything. */
export const NOTHING_COVERED: Evaluation = { verdict: "not_yet", covered: [], missing: [], misconceptions: [], coverage: 0 };

export function evaluateAnswer(
  answer: string,
  rubric: RubricPoint[],
  misconceptions: Misconception[],
  onlyPointIds?: string[],
): Evaluation {
  const points = onlyPointIds ? rubric.filter((p) => onlyPointIds.includes(p.id)) : rubric;
  const covered = points.filter((p) => matchesRule(answer, p.keywords));
  const missing = points.filter((p) => !covered.includes(p));
  const found = misconceptions.filter((m) => matchesRule(answer, m.patterns));
  const required = points.filter((p) => p.required);
  const requiredCovered = required.filter((p) => covered.includes(p));
  const coverage = required.length ? requiredCovered.length / required.length : covered.length ? 1 : 0;

  let verdict: Evaluation["verdict"];
  if (found.length === 0 && requiredCovered.length === required.length && covered.length > 0) verdict = "understood";
  else if (covered.length > 0) verdict = "partial";
  else verdict = "not_yet";

  return { verdict, covered, missing, misconceptions: found, coverage };
}
