// Detection metrics for the rules-only vs rules+AI comparison (npm run eval:compare).
// Three outcomes, never mixed:
//   recognised  STOP or CAUTION   (for a safe message this is a false alarm)
//   unsure      NOT SURE      (not caught, but not called fine either)
//   missed      SAFE-LOOKING      (for a scam, the worst outcome)

import type { Verdict } from "./hybrid";

export type LabelledVerdict = { label: "scam" | "safe"; verdict: Verdict; category?: string };

export type DetectionMetrics = {
  n: number;
  scams: number;
  safe: number;
  /** Scams shown as STOP or CAUTION. */
  tp: number;
  /** Scams shown as NOT SURE. */
  scamsUnsure: number;
  /** Scams shown as SAFE-LOOKING. */
  missed: number;
  /** Safe messages shown as STOP or CAUTION. */
  fp: number;
  /** Safe messages shown as NOT SURE. */
  safeUnsure: number;
  tn: number;
  recall: number | null;
  precision: number | null;
  f1: number | null;
  falsePositiveRate: number | null;
  /** Scams shown as SAFE-LOOKING ÷ all scams. "Unsure" scams are reported on their own. */
  missRate: number | null;
  /** label × verdict counts */
  matrix: Record<"scam" | "safe", Record<Verdict, number>>;
  /** Scams shown as STOP (strongest warning). */
  scamsStop: number;
};

const ratio = (a: number, b: number) => (b ? a / b : null);

export function detectionMetrics(rows: LabelledVerdict[]): DetectionMetrics {
  const matrix = { scam: { stop: 0, caution: 0, cant_tell: 0, safe_looking: 0 }, safe: { stop: 0, caution: 0, cant_tell: 0, safe_looking: 0 } };
  for (const r of rows) matrix[r.label][r.verdict]++;
  const tp = matrix.scam.stop + matrix.scam.caution;
  const scamsUnsure = matrix.scam.cant_tell;
  const missed = matrix.scam.safe_looking;
  const scams = tp + scamsUnsure + missed;
  const fp = matrix.safe.stop + matrix.safe.caution;
  const safeUnsure = matrix.safe.cant_tell;
  const tn = matrix.safe.safe_looking;
  const safe = fp + safeUnsure + tn;
  const precision = ratio(tp, tp + fp);
  const recall = ratio(tp, scams);
  return {
    n: rows.length,
    scams,
    safe,
    tp, scamsUnsure, missed, fp, safeUnsure, tn,
    recall,
    precision,
    f1: precision !== null && recall !== null && precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : null,
    falsePositiveRate: ratio(fp, safe),
    missRate: ratio(missed, scams),
    matrix,
    scamsStop: matrix.scam.stop,
  };
}

/** Recall per scam category (only scam rows that have a category). */
export function recallByCategory(rows: LabelledVerdict[]): { category: string; n: number; caught: number }[] {
  const by = new Map<string, { n: number; caught: number }>();
  for (const r of rows) {
    if (r.label !== "scam" || !r.category) continue;
    const e = by.get(r.category) ?? { n: 0, caught: 0 };
    e.n++;
    if (r.verdict === "stop" || r.verdict === "caution") e.caught++;
    by.set(r.category, e);
  }
  return [...by.entries()].map(([category, v]) => ({ category, ...v })).sort((a, b) => a.category.localeCompare(b.category));
}

export const fmtPct = (x: number | null) => (x === null ? "n/a" : `${(x * 100).toFixed(1)}%`);
