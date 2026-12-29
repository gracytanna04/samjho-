// Drafts of the three complaint papers, written on the phone from what the person
// typed. Nothing is sent anywhere: the person copies or shares the text themselves.
// The drafts are in English on purpose: 1930 operators, the cybercrime.gov.in form
// and bank branches all accept English, and an English draft is the same for every
// helper who reads it. The screen explains each paper in the person's language.
//
// Secrets never go in: every field passes through redactSecrets first, so an OTP
// or card number typed by mistake comes out hidden.

import { redactSecrets } from "@/lib/redact";

export type CaseFacts = {
  /** yyyy-mm-dd, from the date input. */
  when: string;
  amount: string;
  how: "upi" | "card" | "netbanking" | "other";
  ref: string;
  other: string;
  /** What happened, already redacted. */
  story: string;
};

const HOW: Record<CaseFacts["how"], string> = { upi: "UPI", card: "debit/credit card", netbanking: "net banking", other: "another method" };

function clean(s: string, max = 400): string {
  return redactSecrets(s.replace(/\s+/g, " ").trim().slice(0, max)).text;
}

/** Only digits and letters, as a UTR or reference number has. Anything else is dropped. */
function cleanRef(s: string): string {
  const ref = s.replace(/[^0-9A-Za-z]/g, "").slice(0, 22);
  // A 4 to 6 digit number looks like an OTP or PIN, not a reference: never keep it.
  return /^\d{4,6}$/.test(ref) ? "" : ref;
}

function amountText(a: string): string {
  const digits = a.replace(/[^0-9.]/g, "");
  if (!digits) return "[amount]";
  const n = Number(digits);
  return Number.isFinite(n) ? `Rs. ${n.toLocaleString("en-IN")}` : "[amount]";
}

function dateText(d: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return "[date]";
  const [y, m, day] = d.split("-");
  return `${day}-${m}-${y}`;
}

export function writePapers(f: CaseFacts): { p1930: string; portal: string; bank: string } {
  const amount = amountText(f.amount);
  const date = dateText(f.when);
  const ref = cleanRef(f.ref);
  const how = HOW[f.how];
  const story = clean(f.story);
  const other = clean(f.other, 240);
  const refLine = ref ? `Transaction reference (UTR): ${ref}.` : "Transaction reference (UTR): I will give it from my bank SMS.";

  const p1930 = [
    "I want to report a financial cyber fraud.",
    `On ${date}, ${amount} went from my bank account by ${how}.`,
    refLine,
    story ? `What happened: ${story}` : "",
    other ? `Other details: ${other}` : "",
    "Please put a hold on this money and give me the complaint (acknowledgement) number.",
  ].filter(Boolean).join("\n");

  const portal = [
    "Category: Online financial fraud.",
    `Date of incident: ${date}.`,
    `Amount lost: ${amount}, by ${how}.`,
    refLine,
    story ? `Description: ${story}` : "Description: [write what happened in your own words]",
    other ? `Suspect details: ${other}` : "Suspect details: [phone number, UPI ID or website, if known]",
    "I did not authorise this transaction.",
  ].join("\n");

  const bank = [
    "To,\nThe Branch Manager,\n[Bank name and branch]",
    "",
    "Subject: Unauthorised transaction on my account. Request to block and to credit back.",
    "",
    "Sir/Madam,",
    `On ${date}, ${amount} was taken from my account [account number, last 4 digits only: XXXX] by ${how}. I did not authorise it.`,
    refLine,
    story ? `What happened: ${story}` : "",
    "I request you to: 1) block my card, UPI and net banking at once; 2) raise a dispute for this transaction; 3) credit the amount back as per the RBI circular on limiting customer liability in unauthorised electronic banking transactions (6 July 2017).",
    "I have also reported this on 1930 / cybercrime.gov.in. Complaint number: [write it here].",
    "",
    "Thank you,\n[Your name]\n[Phone number]\n[Date]",
  ].filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");

  return { p1930, portal, bank };
}

/** Working days (Mon to Sat, as Indian banks open) since the money went, from yyyy-mm-dd. Public holidays are not counted out. */
export function workingDaysSince(when: string, now: Date): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(when)) return null;
  const start = new Date(`${when}T00:00:00`);
  if (Number.isNaN(start.getTime()) || start > now) return null;
  let days = 0;
  const d = new Date(start);
  d.setDate(d.getDate() + 1);
  while (d <= now) {
    if (d.getDay() !== 0) days++;
    d.setDate(d.getDate() + 1);
  }
  return days;
}

/** Working days left of the 3 that RBI gives for zero liability. Negative when late. */
export function daysLeft(when: string, now: Date): number | null {
  const used = workingDaysSince(when, now);
  return used === null ? null : 3 - used;
}
