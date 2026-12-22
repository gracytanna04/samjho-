// Applies reviewer-approved Gujarati text (src/content/review-ledger.json).
// A row counts as approved only if:
//   - its status is high enough: native_reviewed for app text, banking_reviewed
//     for safety content (lessons, safety strings, scam stories), and
//   - the draft has not changed since the reviewer saw it (hash matches).
// Approved text replaces the draft everywhere it is shown.

import ledgerFile from "./review-ledger.json";
import { reviewHash } from "./reviewHash";
import type { ReviewStatus } from "./schema";

export type LedgerEntry = { status: ReviewStatus; reviewer: string; text: string; sourceHash: string; comment?: string; reviewedAt?: string };
export type Ledger = Record<string, LedgerEntry>;

export const LEDGER: Ledger = (ledgerFile as { rows: Ledger }).rows;

const RANK: Record<ReviewStatus, number> = { draft: 0, native_reviewed: 1, banking_reviewed: 2 };

/** Safety content needs banking review as well as language review. */
export function requiredStatus(id: string): ReviewStatus {
  return /^(pack|safety|scan|stories)\./.test(id) ? "banking_reviewed" : "native_reviewed";
}

export function isApproved(id: string, draft: string, ledger: Ledger = LEDGER): boolean {
  const e = ledger[id];
  return Boolean(e && e.sourceHash === reviewHash(draft) && RANK[e.status] >= RANK[requiredStatus(id)]);
}

/** The text to show: the reviewer's approved version, or the draft. */
export function reviewedText(id: string, draft: string, ledger: Ledger = LEDGER): string {
  return isApproved(id, draft, ledger) && ledger[id].text.trim() ? ledger[id].text : draft;
}

/** Walks every string leaf (objects, arrays) and calls fn(id, text). Functions are kept as they are. */
export function mapStrings<T>(value: T, id: string, fn: (id: string, text: string) => string): T {
  if (typeof value === "string") return fn(id, value) as T;
  if (Array.isArray(value)) return value.map((v, i) => mapStrings(v, `${id}.${i}`, fn)) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = mapStrings(v, `${id}.${k}`, fn);
    return out as T;
  }
  return value;
}

/** Gujarati strings with approved reviewer text applied. No-op while nothing is approved. */
export function withReviewed<T>(prefix: string, obj: T, ledger: Ledger = LEDGER): T {
  if (Object.keys(ledger).length === 0) return obj;
  return mapStrings(obj, prefix, (id, text) => reviewedText(id, text, ledger));
}
