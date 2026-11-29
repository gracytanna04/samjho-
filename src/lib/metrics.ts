// On-device learning metrics for the "My learning" page.
// Stored only in this browser (localStorage). Never sent to any server, never
// aggregated. "Delete everything" in Settings removes it.

import type { LearningEvent } from "./learningEvents";

export const METRICS_KEY = "samjho.metrics.v1";
export const RECALL_BUCKETS = [3, 7, 21] as const;

type Tally = { attempts: number; passes: number };
export type Metrics = {
  v: 1;
  teachBack: Tally;
  /** Recall by how many days after learning it happened: ~3, ~7, ~21 days (and "other"). */
  recall: Record<"3" | "7" | "21" | "other", Tally>;
  safetyChecks: number;
  dontUnderstand: number;
};

export const emptyMetrics = (): Metrics => ({
  v: 1,
  teachBack: { attempts: 0, passes: 0 },
  recall: { "3": { attempts: 0, passes: 0 }, "7": { attempts: 0, passes: 0 }, "21": { attempts: 0, passes: 0 }, other: { attempts: 0, passes: 0 } },
  safetyChecks: 0,
  dontUnderstand: 0,
});

/** Which bucket a recall belongs to, by days since the lesson was learned. */
export function recallBucket(daysSinceLearned: number | null): "3" | "7" | "21" | "other" {
  if (daysSinceLearned == null) return "other";
  if (daysSinceLearned >= 2 && daysSinceLearned < 5) return "3";
  if (daysSinceLearned >= 5 && daysSinceLearned < 14) return "7";
  if (daysSinceLearned >= 14) return "21";
  return "other";
}

const add = (t: Tally, passed: boolean): Tally => ({ attempts: t.attempts + 1, passes: t.passes + (passed ? 1 : 0) });

export function applyEvent(m: Metrics, e: LearningEvent): Metrics {
  switch (e.type) {
    case "teachBack":
      return { ...m, teachBack: add(m.teachBack, e.passed) };
    case "recall": {
      const b = recallBucket(e.daysSinceLearned);
      return { ...m, recall: { ...m.recall, [b]: add(m.recall[b], e.passed) } };
    }
    case "safetyCheck":
      return { ...m, safetyChecks: m.safetyChecks + 1 };
    case "signal":
      return e.signal === "dont_understand" ? { ...m, dontUnderstand: m.dontUnderstand + 1 } : m;
  }
}

/** Rate as a whole percent, or null when there is nothing to show yet. */
export function rate(t: Tally): number | null {
  return t.attempts === 0 ? null : Math.round((100 * t.passes) / t.attempts);
}

export function loadMetrics(): Metrics {
  try {
    const raw = JSON.parse(localStorage.getItem(METRICS_KEY) ?? "null");
    if (raw && raw.v === 1) return { ...emptyMetrics(), ...raw, recall: { ...emptyMetrics().recall, ...raw.recall } };
  } catch {
    /* ignore */
  }
  return emptyMetrics();
}

export function saveMetrics(m: Metrics): void {
  try {
    localStorage.setItem(METRICS_KEY, JSON.stringify(m));
  } catch {
    /* storage full or blocked */
  }
}
