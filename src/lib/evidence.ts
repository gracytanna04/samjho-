// What /demo may show about user testing. The data comes only from the
// ```json samjho-evidence block in docs/USER_TEST_RESULTS.md (copied to
// src/content/evidence.json by scripts/sync-evidence.mjs).

export type EvidenceQuote = { text: string; code: string; consent: boolean };
export type Evidence = {
  participants: number;
  taskSuccessPct: number | null;
  taskSuccessN: number;
  recallDay3Pct: number | null;
  recallDay3N: number;
  susMean: number | null;
  susN: number;
  quotes: EvidenceQuote[];
  resultsBy: string | null;
};

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const count = (v: unknown) => { const n = num(v); return n !== null && n >= 0 ? Math.floor(n) : 0; };
const pct = (v: unknown, n: number) => { const x = num(v); return x !== null && n > 0 && x >= 0 && x <= 100 ? Math.round(x) : null; };

/** Cleans the raw data: a number with no sample behind it is dropped, quotes need consent, at most 2. */
export function demoEvidence(raw: unknown): Evidence {
  const r = (raw ?? {}) as Record<string, unknown>;
  const participants = count(r.participants);
  const taskSuccessN = count(r.taskSuccessN);
  const recallDay3N = count(r.recallDay3N);
  const susN = count(r.susN);
  const sus = num(r.susMean);
  const quotes = Array.isArray(r.quotes)
    ? (r.quotes as Partial<EvidenceQuote>[])
        .filter((q) => q && q.consent === true && typeof q.text === "string" && q.text.trim() && typeof q.code === "string")
        .slice(0, 2)
        .map((q) => ({ text: q.text!.trim(), code: q.code!, consent: true }))
    : [];
  const resultsBy = typeof r.resultsBy === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.resultsBy) ? r.resultsBy : null;
  if (participants === 0) return { participants: 0, taskSuccessPct: null, taskSuccessN: 0, recallDay3Pct: null, recallDay3N: 0, susMean: null, susN: 0, quotes: [], resultsBy };
  return {
    participants,
    taskSuccessPct: pct(r.taskSuccessPct, taskSuccessN),
    taskSuccessN,
    recallDay3Pct: pct(r.recallDay3Pct, recallDay3N),
    recallDay3N,
    susMean: sus !== null && susN > 0 && sus >= 0 && sus <= 100 ? Math.round(sus * 10) / 10 : null,
    susN,
    quotes,
    resultsBy,
  };
}
