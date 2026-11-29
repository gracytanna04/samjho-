// A family summary LINK, built entirely on this device.
// The summary text travels inside the link's "#" part, which browsers never
// send to any server, so Samjho stores nothing. Honest limits:
// - a link that was already sent cannot be taken back; instead every link
//   stops working after LINK_DAYS days;
// - turning sharing off stops new links from being made.

export const LINK_DAYS = 7;
const MAX_TEXT = 2000;

type Payload = { v: 1; lang: "gu" | "en"; text: string; exp: string };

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

export function buildSummaryLink(origin: string, text: string, lang: "gu" | "en", now: Date): string {
  const exp = new Date(now.getTime() + LINK_DAYS * 86_400_000).toISOString();
  const payload: Payload = { v: 1, lang, text: text.slice(0, MAX_TEXT), exp };
  return `${origin}/family/summary#d=${toBase64Url(JSON.stringify(payload))}`;
}

export type SummaryView =
  | { ok: true; text: string; lang: "gu" | "en"; expiresAt: string }
  | { ok: false; reason: "missing" | "invalid" | "expired" };

export function readSummaryHash(hash: string, now: Date): SummaryView {
  const m = /(?:^#|&)d=([A-Za-z0-9_-]+)/.exec(hash);
  if (!m) return { ok: false, reason: "missing" };
  try {
    const p = JSON.parse(fromBase64Url(m[1])) as Payload;
    if (p.v !== 1 || typeof p.text !== "string" || typeof p.exp !== "string" || (p.lang !== "gu" && p.lang !== "en")) {
      return { ok: false, reason: "invalid" };
    }
    const exp = Date.parse(p.exp);
    if (Number.isNaN(exp)) return { ok: false, reason: "invalid" };
    if (exp <= now.getTime()) return { ok: false, reason: "expired" };
    return { ok: true, text: p.text.slice(0, MAX_TEXT), lang: p.lang, expiresAt: p.exp };
  } catch {
    return { ok: false, reason: "invalid" };
  }
}
