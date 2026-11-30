// A family summary LINK, built entirely on this device.
// The summary text travels inside the link's "#" part, which browsers never
// send to any server, so Samjho stores nothing. Honest limits:
// - a link that was already sent cannot be taken back; instead every link
//   stops working after LINK_DAYS days;
// - turning sharing off stops new links from being made.
// The link carries only topic ids, dates and a count, never free text. The
// summary page rebuilds the words from Samjho's own fixed text, so nobody can
// make a Samjho link that says "send money to …". Anything else is rejected.

import { CONCEPTS } from "@/content/concepts";
import { buildFamilyReport } from "./familyReport";

export const LINK_DAYS = 7;
const MAX_TOPICS = 50;
const MAX_DUE = 999;

type LearnedItem = { id: string; l: string; n: string };
type Payload = { v: 2; lang: "gu" | "en"; exp: string; learned: LearnedItem[]; due: number };
export type SummaryInput = { learned: { id: string; learnedAt: string; nextReviewAt: string }[]; dueCount: number };

function toBase64Url(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string): string {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

const day = (iso: string) => iso.slice(0, 10);
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const KNOWN = new Set<string>(CONCEPTS.map((c) => c.id));
const exactKeys = (o: object, keys: string[]) => {
  const k = Object.keys(o);
  return k.length === keys.length && keys.every((x) => k.includes(x));
};

export function buildSummaryLink(origin: string, input: SummaryInput, lang: "gu" | "en", now: Date): string {
  const exp = new Date(now.getTime() + LINK_DAYS * 86_400_000).toISOString();
  const payload: Payload = {
    v: 2,
    lang,
    exp,
    learned: input.learned.slice(0, MAX_TOPICS).map((c) => ({ id: c.id, l: day(c.learnedAt), n: day(c.nextReviewAt) })),
    due: Math.min(MAX_DUE, Math.max(0, Math.round(input.dueCount))),
  };
  return `${origin}/family/summary#d=${toBase64Url(JSON.stringify(payload))}`;
}

export type SummaryView =
  | { ok: true; text: string; lang: "gu" | "en"; expiresAt: string }
  | { ok: false; reason: "missing" | "invalid" | "expired" };

function valid(p: unknown): p is Payload {
  if (!p || typeof p !== "object" || Array.isArray(p)) return false;
  const o = p as Record<string, unknown>;
  if (!exactKeys(o, ["v", "lang", "exp", "learned", "due"])) return false;
  if (o.v !== 2 || (o.lang !== "gu" && o.lang !== "en") || typeof o.exp !== "string") return false;
  if (!Number.isInteger(o.due) || (o.due as number) < 0 || (o.due as number) > MAX_DUE) return false;
  if (!Array.isArray(o.learned) || o.learned.length > MAX_TOPICS) return false;
  return o.learned.every((c: unknown) => {
    if (!c || typeof c !== "object") return false;
    const x = c as Record<string, unknown>;
    return exactKeys(x, ["id", "l", "n"]) && typeof x.id === "string" && KNOWN.has(x.id)
      && typeof x.l === "string" && DATE.test(x.l) && !Number.isNaN(Date.parse(x.l))
      && typeof x.n === "string" && DATE.test(x.n) && !Number.isNaN(Date.parse(x.n));
  });
}

export function readSummaryHash(hash: string, now: Date): SummaryView {
  const m = /(?:^#|&)d=([A-Za-z0-9_-]+)/.exec(hash);
  if (!m) return { ok: false, reason: "missing" };
  try {
    const p: unknown = JSON.parse(fromBase64Url(m[1]));
    if (!valid(p)) return { ok: false, reason: "invalid" };
    const exp = Date.parse(p.exp);
    if (Number.isNaN(exp)) return { ok: false, reason: "invalid" };
    if (exp <= now.getTime()) return { ok: false, reason: "expired" };
    const made = new Date(exp - LINK_DAYS * 86_400_000);
    const learned = p.learned.map((c) => ({
      id: c.id,
      title: CONCEPTS.find((k) => k.id === c.id)!.text[p.lang].title,
      learnedAt: c.l,
      nextReviewAt: c.n,
    }));
    return { ok: true, text: buildFamilyReport({ learned, dueCount: p.due }, p.lang, made), lang: p.lang, expiresAt: p.exp };
  } catch {
    return { ok: false, reason: "invalid" };
  }
}
