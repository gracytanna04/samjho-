// Detection metrics for the rules-only vs rules+AI comparison (npm run eval:compare).
// "Flagged" = the person sees STOP or CAUTION. A scam shown as SAFE-LOOKING is a miss;
// a safe message shown as STOP or CAUTION is a false alarm.

import type { Verdict } from "./hybrid";

/** unsure: the level was "not sure" (shown as CAUTION, with questions to clarify) rather than a warning. */
export type LabelledVerdict = { label: "scam" | "safe"; verdict: Verdict; category?: string; unsure?: boolean };

export type DetectionMetrics = {
  n: number;
  scams: number;
  safe: number;
  tp: number;
  fn: number;
  fp: number;
  tn: number;
  recall: number | null;
  precision: number | null;
  f1: number | null;
  falsePositiveRate: number | null;
  falseNegativeRate: number | null;
  /** label × verdict counts */
  matrix: Record<"scam" | "safe", Record<Verdict, number>>;
  /** Scams shown as STOP (strongest warning). */
  scamsStop: number;
  /** Safe messages given a real warning (STOP, or CAUTION that is not just "not sure"). */
  fpWarning: number;
  /** Safe messages shown as CAUTION only because Samjho was not sure. */
  fpUnsure: number;
};

const ratio = (a: number, b: number) => (b ? a / b : null);

export function detectionMetrics(rows: LabelledVerdict[]): DetectionMetrics {
  const matrix = { scam: { stop: 0, caution: 0, safe_looking: 0 }, safe: { stop: 0, caution: 0, safe_looking: 0 } };
  for (const r of rows) matrix[r.label][r.verdict]++;
  const tp = matrix.scam.stop + matrix.scam.caution;
  const fn = matrix.scam.safe_looking;
  const fp = matrix.safe.stop + matrix.safe.caution;
  const tn = matrix.safe.safe_looking;
  const precision = ratio(tp, tp + fp);
  const recall = ratio(tp, tp + fn);
  return {
    n: rows.length,
    scams: tp + fn,
    safe: fp + tn,
    tp, fn, fp, tn,
    recall,
    precision,
    f1: precision !== null && recall !== null && precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : null,
    falsePositiveRate: ratio(fp, fp + tn),
    falseNegativeRate: ratio(fn, tp + fn),
    matrix,
    scamsStop: matrix.scam.stop,
    fpWarning: rows.filter((r) => r.label === "safe" && r.verdict !== "safe_looking" && !r.unsure).length,
    fpUnsure: rows.filter((r) => r.label === "safe" && r.verdict === "caution" && r.unsure).length,
  };
}

/** Recall per scam category (only scam rows that have a category). */
export function recallByCategory(rows: LabelledVerdict[]): { category: string; n: number; caught: number }[] {
  const by = new Map<string, { n: number; caught: number }>();
  for (const r of rows) {
    if (r.label !== "scam" || !r.category) continue;
    const e = by.get(r.category) ?? { n: 0, caught: 0 };
    e.n++;
    if (r.verdict !== "safe_looking") e.caught++;
    by.set(r.category, e);
  }
  return [...by.entries()].map(([category, v]) => ({ category, ...v })).sort((a, b) => a.category.localeCompare(b.category));
}

export const fmtPct = (x: number | null) => (x === null ? "n/a" : `${(x * 100).toFixed(1)}%`);
