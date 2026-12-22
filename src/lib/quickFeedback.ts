// Voluntary comprehension feedback after a safety check.
// Stores ONLY counts of yes/no answers per question and verdict, on this device.
// No message text, no time stamps per answer, no identifiers. Exportable for a
// consented user-testing session (docs/USER_TESTING_PLAN.md).

import type { Verdict } from "@/engine/hybrid";
import type { KeyValueStorage } from "./settings";

export const FEEDBACK_KEY = "samjho.feedback.v1";
export const FEEDBACK_QUESTIONS = ["understood", "knewAction", "useful", "confident", "neededFamily"] as const;
export type FeedbackQuestion = (typeof FEEDBACK_QUESTIONS)[number];

type Tally = { yes: number; no: number };
export type FeedbackTotals = Record<Verdict, Record<FeedbackQuestion, Tally>>;

function empty(): FeedbackTotals {
  const q = () => Object.fromEntries(FEEDBACK_QUESTIONS.map((k) => [k, { yes: 0, no: 0 }])) as Record<FeedbackQuestion, Tally>;
  return { stop: q(), caution: q(), cant_tell: q(), safe_looking: q() };
}

export function loadFeedback(storage: KeyValueStorage): FeedbackTotals {
  const base = empty();
  try {
    const raw = JSON.parse(storage.getItem(FEEDBACK_KEY) ?? "null") as unknown;
    if (typeof raw !== "object" || raw === null) return base;
    for (const v of Object.keys(base) as Verdict[]) {
      for (const q of FEEDBACK_QUESTIONS) {
        const t = (raw as Record<string, Record<string, Tally>>)[v]?.[q];
        if (t && Number.isInteger(t.yes) && Number.isInteger(t.no) && t.yes >= 0 && t.no >= 0) base[v][q] = { yes: t.yes, no: t.no };
      }
    }
  } catch {
    // corrupted → start again
  }
  return base;
}

export function recordFeedback(storage: KeyValueStorage, verdict: Verdict, answers: Record<FeedbackQuestion, boolean>): FeedbackTotals {
  const totals = loadFeedback(storage);
  for (const q of FEEDBACK_QUESTIONS) totals[verdict][q][answers[q] ? "yes" : "no"] += 1;
  try {
    storage.setItem(FEEDBACK_KEY, JSON.stringify(totals));
  } catch {
    // storage unavailable: feedback is optional
  }
  return totals;
}
