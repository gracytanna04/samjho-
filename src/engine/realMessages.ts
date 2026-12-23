// Real messages collected from people (docs/REAL_MESSAGES_KIT.md). Used only by `npm run eval:real`, never by the app.
// Reads the collection sheet, cleans every message, and holds back the rows that should not be scored.
// The cleaning keeps the SHAPE of a message (a phone number still looks like one), because the rules read the shape.

import { normaliseDigits } from "@/lib/redact";

export type RealMessage = { id: string; person: string; lang: "en" | "gu"; label: "scam" | "safe"; category?: string; checked: boolean; text: string };
export type HeldBack = { row: number; why: "no permission" | "not sure" | "no message" | "repeat" | "language" | "name left in" };

/** The columns of the sheet. */
export const COLUMNS = { person: "Person", permission: "Permission", type: "Scam or genuine", kind: "Kind", language: "Language", message: "Message", checked: "Checked by a second person" } as const;

const MONTH = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*";
/** Numbers that say nothing about a person: amounts, dates, toll-free lines and the 1930 helpline. */
const KEEP = new RegExp(
  [
    "(?:₹|\\brs\\.?|\\binr)\\s?\\d[\\d,]*(?:\\.\\d+)?",
    "\\b\\d[\\d,]*(?:\\.\\d+)?\\s?(?:rupees?\\b|rs\\b|રૂપિયા|રૂ\\.?)",
    "(?<!\\d)\\d{1,3}(?:,\\d{2,3})+(?:\\.\\d+)?(?!\\d)",
    "(?<!\\d)\\d{4}-\\d{2}-\\d{2}(?!\\d)",
    "(?<!\\d)\\d{1,2}[-/.]\\d{1,2}[-/.](?:\\d{4}|\\d{2})(?!\\d)",
    `(?<!\\d)\\d{1,2}[\\s-]?${MONTH}[\\s,-]*(?:\\d{4}|\\d{2})(?!\\d)`,
    "(?<!\\d)(?:1800|1860)[\\s-]?\\d{3}[\\s-]?\\d{3,4}(?!\\d)",
    "(?<!\\d)1930(?!\\d)",
  ].join("|"),
  "giu",
);
const LINK = /\b((?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,})(\/[^\s]*)/gi;
const HANDLE = /[\p{L}\p{N}._%+-]{2,}(?=@[a-z])/giu;

/** Zeros in place of the digits. A mobile number stays recognisable as one: 9000000000. */
function hideDigits(run: string): string {
  const digits = run.replace(/\D/g, "");
  const mobile = /^(?:91|0)?[6-9]\d{9}$/.test(digits);
  const prefix = mobile ? digits.length - 10 : 0;
  let i = -1;
  return run.replace(/\d/g, (d) => {
    i++;
    return i < prefix ? d : mobile && i === prefix ? "9" : "0";
  });
}

/** Keeps the site and plain words such as /login. A code after the slash can point to one person, so it goes. */
function cleanPath(path: string): string {
  return path
    .replace(/[?#].*$/, "")
    .split("/")
    .map((part) => (/^[a-z-]{0,20}(?:\.(?:apk|html?|php))?$/.test(part) ? part : /\.apk$/i.test(part) ? "0.apk" : "0"))
    .join("/");
}

/** Hides numbers, link codes and handles. It cannot find names: see `nameLeftIn`. */
export function cleanMessage(input: string): string {
  const kept: string[] = [];
  const keep = (m: string) => `\u0000${String.fromCharCode(0xe000 + kept.push(m) - 1)}\u0000`;
  return normaliseDigits(input.normalize("NFC"))
    .replace(LINK, (_m, site: string, path: string) => keep(site + cleanPath(path)))
    .replace(HANDLE, "name")
    .replace(/((?:otp|pin|cvv|code|password)\D{0,12})(\d{3,})/giu, (_m, lead: string, n: string) => lead + hideDigits(n))
    .replace(KEEP, keep)
    .replace(/\d(?:[\s-]?\d){3,}/g, hideDigits)
    .replace(/\u0000(.)\u0000/gu, (_m, c: string) => kept[c.charCodeAt(0) - 0xe000])
    .replace(/\s+/g, " ")
    .trim();
}

const NOT_A_NAME =
  /^(?:name|customer|cust|consumer|client|sir|madam|sir\/madam|user|member|valued|investor|parent|parents|student|friend|friends|all|team|applicant|passenger|policyholder|cardholder|card|account|bank|net|taxpayer|citizen|beneficiary|subscriber|there|mom|mum|dad|mummy|papa|sbi|hdfc|icici|axis|kotak|bob|pnb|yono|jio|airtel|paytm|this|your|you|we|ગ્રાહક|સાહેબ|મિત્ર)$/iu;

/** "Dear Ramesh", "Mr. Shah": a name that should have been changed to NAME. Catches only names after a greeting or a title. */
export function nameLeftIn(text: string): boolean {
  for (const m of text.matchAll(/(?<![\p{L}\p{M}])(?:dear|hi|hello|mr|mrs|ms|smt|shri|શ્રી|પ્રિય)\.?[\s,]+([\p{L}\p{M}/]+)/giu)) if (!NOT_A_NAME.test(m[1])) return true;
  return false;
}

/** Turns the sheet's rows into messages to score. Row numbers are the ones people see in the sheet (the first message is row 2). */
export function readSheet(rows: Record<string, string>[]): { messages: RealMessage[]; heldBack: HeldBack[] } {
  const missing = rows.length ? Object.values(COLUMNS).filter((c) => !(c in rows[0])) : [];
  if (missing.length) throw new Error(`The sheet has no column called: ${missing.join(", ")}`);
  const messages: RealMessage[] = [];
  const heldBack: HeldBack[] = [];
  const seen = new Set<string>();
  rows.forEach((r, i) => {
    const row = i + 2;
    const get = (c: keyof typeof COLUMNS) => r[COLUMNS[c]].trim();
    const hold = (why: HeldBack["why"]) => void heldBack.push({ row, why });
    const text = cleanMessage(get("message"));
    if (!text) return get("person") || get("type") ? hold("no message") : undefined;
    if (get("permission").toLowerCase() !== "yes") return hold("no permission");
    const label = ({ scam: "scam", genuine: "safe" } as const)[get("type").toLowerCase()];
    if (!label) return hold("not sure");
    const lang = ({ english: "en", gujarati: "gu", "gujarati in english letters": "gu" } as const)[get("language").toLowerCase()];
    if (!lang) return hold("language");
    if (nameLeftIn(text)) return hold("name left in");
    const key = text.toLowerCase().replace(/[^\p{L}\p{M}]+/gu, "");
    if (seen.has(key)) return hold("repeat");
    seen.add(key);
    messages.push({ id: `real-${row}`, person: get("person"), lang, label, category: get("kind") || undefined, checked: get("checked").toLowerCase() === "yes", text });
  });
  return { messages, heldBack };
}

/** The range the true rate probably lies in (95%, Wilson), so 9 out of 10 is not read as "90% accurate". */
export function likelyRange(k: number, n: number): [number, number] | null {
  if (!n) return null;
  const z = 1.96, p = k / n, d = 1 + (z * z) / n;
  const mid = (p + (z * z) / (2 * n)) / d, half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [Math.max(0, mid - half), Math.min(1, mid + half)];
}
