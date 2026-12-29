// Reads the facts a complaint needs straight out of what the person already said
// or pasted, so they aren't asked again: the amount, when it happened, how the
// money went, and the bank's transaction reference (UTR).
//
// Runs on the phone. A 4 to 6 digit number is never taken as a reference,
// because it is more likely an OTP or a PIN.

import type { CaseFacts } from "./casePapers";

export type FoundFacts = Partial<Pick<CaseFacts, "amount" | "when" | "how" | "ref">>;

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function daysAgo(now: Date, n: number): string {
  const d = new Date(now);
  d.setDate(d.getDate() - n);
  return iso(d);
}

export function findFacts(text: string, now: Date = new Date()): FoundFacts {
  const out: FoundFacts = {};
  const t = text.replace(/[\u0AE6-\u0AEF]/g, (c) => String(c.charCodeAt(0) - 0x0ae6)).replace(/[\u0966-\u096F]/g, (c) => String(c.charCodeAt(0) - 0x0966));
  const low = t.toLowerCase();

  // Amount: "₹18,000", "Rs. 1,250.00", "INR 500", "18000 rupees", "18,000 રૂપિયા".
  const amt =
    t.match(/(?:₹|rs\.?|inr|rupees?)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i) ??
    t.match(/([0-9][0-9,]*(?:\.[0-9]{1,2})?)\s*(?:rupees?|rs\b|રૂપિયા|રૂ\.?|रुपये|रुपए|रु\.?)/i);
  if (amt) {
    const n = Number(amt[1].replace(/,/g, ""));
    if (Number.isFinite(n) && n > 0) out.amount = String(n);
  }

  // Reference: a 12-digit UPI reference, or a longer one after "UTR", "Ref", "Txn".
  const ref = t.match(/(?:utr|upi\s*ref(?:erence)?|ref(?:erence)?\s*no\.?|ref|txn\s*(?:id|no)?)[\s:#.-]*([0-9A-Za-z]{10,22})/i) ?? t.match(/\b(\d{12})\b/);
  if (ref && !/^\d{4,6}$/.test(ref[1])) out.ref = ref[1];

  // How the money went.
  if (/\bupi\b|gpay|google pay|phonepe|paytm|bhim|યુપીઆઈ|यूपीआई|\bvpa\b|@ok/i.test(low)) out.how = "upi";
  else if (/\bcard\b|કાર્ડ|कार्ड|\bcvv\b/i.test(low)) out.how = "card";
  else if (/net ?banking|નેટ બેંકિંગ|नेट बैंकिंग/i.test(low)) out.how = "netbanking";

  // When: a written date (dd-mm-yy or dd/mm/yyyy), else today / yesterday words.
  const date = t.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})\b/);
  if (date) {
    const [d, m] = [Number(date[1]), Number(date[2])];
    const y = date[3].length === 2 ? 2000 + Number(date[3]) : Number(date[3]);
    const when = new Date(y, m - 1, d);
    if (when.getMonth() === m - 1 && when <= now) out.when = iso(when);
  }
  if (!out.when) {
    if (/day before yesterday|પરમ દિવસે|परसों/i.test(low)) out.when = daysAgo(now, 2);
    else if (/yesterday|last night|ગઈ ?કાલે|ગઈકાલ|कल रात|कल\b/i.test(low)) out.when = daysAgo(now, 1);
    else if (/\btoday\b|this morning|just now|a few minutes|આજે|હમણાં|अभी|आज/i.test(low)) out.when = iso(now);
  }
  return out;
}

/** Turns a found date into the answer to "When did the money go?", so the question can be skipped. */
export function lostWhen(when: string | undefined, now: Date = new Date()): "today" | "days" | "older" | null {
  if (!when) return null;
  const days = Math.round((new Date(`${iso(now)}T00:00:00`).getTime() - new Date(`${when}T00:00:00`).getTime()) / 86_400_000);
  return days <= 0 ? "today" : days <= 3 ? "days" : "older";
}
