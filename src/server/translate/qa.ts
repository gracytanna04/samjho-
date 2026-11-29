import "server-only";

// Automatic translation QA. A line is translated English → language, then back → English, and
// these checks decide whether the meaning survived. A failed line is never shown: the app keeps
// the English (safety lines: English + locked Hindi). These are heuristics: they catch flipped
// negations, changed numbers, lost glossary terms and added instructions, not subtle tone.

import { lostGlossary } from "@/i18n/extra/safetyCore";

const NEGATION = /\b(never|not|no|don't|doesn't|didn't|won't|can't|cannot|isn't|aren't|wasn't|mustn't|shouldn't|nobody|nothing|none|neither|nor|without)\b|n't\b/i;
/** Actions that would hurt someone if added or un-negated. */
const RISKY = ["share", "tell", "give", "click", "install", "pay", "scan", "approve", "send", "enter", "transfer", "download", "type"];

const digits = (s: string) => (s.match(/\d+/g) ?? []).sort().join(",");
const words = (s: string) => new Set(s.toLowerCase().match(/[a-z']+/g) ?? []);

export type QaResult = { ok: boolean; reasons: string[] };

export function qaCheck(en: string, t: string, back: string): QaResult {
  const reasons: string[] = [];
  const lost = lostGlossary(en, t);
  if (lost.length) reasons.push(`glossary changed: ${lost.join(", ")}`);
  if (digits(en) !== digits(t)) reasons.push(`numbers changed: [${digits(en)}] → [${digits(t)}]`);
  const negEn = NEGATION.test(en);
  const negBack = NEGATION.test(back);
  if (negEn && !negBack) reasons.push("negation lost (e.g. 'never share' may now read 'share')");
  if (!negEn && negBack) reasons.push("negation added");
  const enWords = words(en);
  const added = RISKY.filter((r) => [...words(back)].some((w) => w.startsWith(r)) && ![...enWords].some((w) => w.startsWith(r)));
  if (added.length) reasons.push(`instruction added: ${added.join(", ")}`);
  const ratio = back.length / Math.max(1, en.length);
  if (en.length > 20 && (ratio > 1.8 || ratio < 0.45)) reasons.push(`length changed a lot (×${ratio.toFixed(1)}): text added or dropped`);
  return { ok: reasons.length === 0, reasons };
}

/** Does this part get the back-translation check? Lessons and safety lines do. */
export function needsQa(part: string, safety: boolean): boolean {
  return safety || part.startsWith("pack:") || part.startsWith("story:") || part === "concepts";
}
