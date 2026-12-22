// Message mode: is this text an ordinary notice from a bank or a service?
//
// The rules in safety.ts read a PERSON's description ("he asked for my OTP"), so there
// the word "OTP" alone is a warning. In a message, "482913 is your OTP. Do not share it"
// only delivers a code. This module tells the two apart with fixed rules, no AI:
//
//   1. the text must have the shape of a known notice (a code, a debit, a credit, a due date), AND
//   2. nothing in it may ask the reader to act: no request, threat, prize, unknown link or
//      phone number to call. One veto is enough, and the normal rules then decide as before.
//
// A notice is never called "safe": anybody can copy the shape of a bank message, so the
// result always comes with a line saying what to do if the reader did not expect it.
// Keep it strict. A missed notice is an unneeded warning; a missed veto could hide a scam.

import { isPlainOfficialLink, type LinkFinding } from "./linkCheck";

export type NoticeKind = "otp" | "debit" | "credit" | "info";

/** "Do not share this with anyone", "bank never asks for your OTP": removed before looking for requests. */
const SAFE_ADVICE: RegExp[] = [
  /\b(?:do not|don't|dont|never|should not) (?:share|disclose|reveal|give|tell|forward)(?: (?:it|this|the|your|any))?(?: (?:otp|code|pin|cvv|password)s?)*(?: (?:with|to) (?:anyone|anybody))?/g,
  /\bnever (?:calls?|asks?)(?: you)?(?: to ask)?(?: for)?(?: (?:your|the|an|any))? (?:otp|pin|cvv|password)\b/g,
  /(?:(?:otp|ઓટીપી|કોડ) )?કોઈને (?:પણ )?(?:આપશો નહીં|ન આપો|ન આપશો|જણાવશો નહીં|શેર કરશો નહીં|શેર ન કરો|કહેશો નહીં|ન કહો)/g,
];

/** Anything here means the message wants something, threatens, or offers: not a plain notice. */
const VETO: RegExp[] = [
  // Requests
  /\b(?:share|send|forward|reply|respond|give|tell|read (?:it )?out|provide|submit|confirm your|enter|fill|click|tap|install|download|scan|approve|accept|claim|redeem|return|refund|invest|join|register|activate|reactivate|re-?kyc|verify|update|press \d|cancel|reverse|release|unblock|needs?|asked|asks?|wants?|show|mention|quote|say (?:it|this))\b/,
  /\bwill (?:call|phone|ring|contact|visit)\b|\b(?:representative|staff|employee|manager)\b/,
  // A web address written so that link checks miss it
  /\b(?:hxxp|dot (?:com|in|top|xyz|net|org|site|online))\b|\[\.\]/,
  /(?<!\b(?:by|via|upi|neft|imps|rtgs|bank|fund) )\btransfer\b/,
  /\b(?:bhej(?:o|en|iye|do)|bata(?:o|yen|yein|iye|do)|bharo|bhar(?:en|iye)|karo|kijiye|dabaye?n?|mokl(?:o|jo)|aapo)\b/,
  /મોકલો|મોકલી આપો|જણાવો|આપો|ખોલો|ખોલી|દબાવો|ક્લિક|ભરો|સ્કેન|ઇન્સ્ટ|ડાઉનલોડ|અપડેટ|વેરિફાય|માંગ/,
  // Pressure, threats, authority
  /\b(?:block\w*|suspend\w*|deactivat\w*|disconnect\w*|cut|arrest\w*|police|court|legal|penalty|fine|warrant|kyc|immediately|urgent\w*|expir\w*|last chance|final notice|tonight|turant|jaldi|officer|agent|executive|customer care|support team|trai|cbi|customs|secret|don't tell)\b/,
  /\bwithin \d+ ?(?:hours?|hrs?|minutes?|mins?)\b/,
  /બંધ થ|બ્લોક|કપાઈ જશે|તરત|તાત્કાલિક|અધિકારી|ધરપકડ|પોલીસ|કેવાયસી|દંડ/,
  // Offers and "money by mistake"
  /\b(?:won|win|winner|prize|lottery|rewards?|bonus|cashback|gifts?|offer|congratulations|badhai|pre-?approved|double|profit|earn|mistake|mistakenly|wrongly|galti|anydesk|teamviewer|apk|telegram|whatsapp)\b/,
  /લોટરી|ઇનામ|ભૂલથી|અભિનંદન|જીત્યા/,
  // "anyone except our staff"
  /\b(?:except|unless|only (?:our|with|to))\b|સિવાય/,
  // A person telling their own story, not a pasted notice
  /\b(?:i|i'm|i've|me|my|mine|he|she|someone|caller)\b|(?:^|\s)(?:મને|મારા|મારો|મારી|મારું|મેં|હું)(?:\s|$)/,
];
const SECRET_WORD = /\b(?:otp|pin|cvv|password|passcode|aadhaar|aadhar|pan (?:card|number)|account number|card number|bank details)\b|ઓટીપી|પિન|પાસવર્ડ|આધાર/;

const CONTACT = /\b(?:call|contact|dial|ring|reach|sms|helpline|helpdesk|phone|mobile|number|not you|not done by you|if not|did not|didn't)\b|ફોન|કૉલ|કોલ|સંપર્ક|નંબર/g;
/** 1800 / 1860 numbers belong to registered businesses; any other number to call is a veto. */
const TOLL_FREE = /^\D{0,30}?(?:1800|1860)[\s-]?\d{3}[\s-]?\d{3,4}(?!\d)/;
const ANY_NUMBER = /^[^.\n]{0,40}?(?:•••|\d[\d\s-]{4,}\d)/;
const PHONE = /(?<!\d)(?:(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}|0\d{2,4}[\s-]\d{3,4}[\s-]?\d{4})(?!\d)/;
/** A UPI ID or email. Normal in a debit alert ("to VPA shop@ybl"), a place to pay anywhere else. */
const HANDLE = /[\w.•-]{2,}@[a-z•]/;

const CODE = "(?:•••|\\d{4,8})";
const OTP: RegExp[] = [
  new RegExp(`${CODE} is (?:your|the) (?:[a-z]+ ){0,3}(?:otp|one[- ]time password|verification code)\\b`),
  new RegExp(`\\b(?:otp|one[- ]time password|verification code)\\b[^.\\n]{0,70}? is ${CODE}`),
  new RegExp(`(?:otp|ઓટીપી) ${CODE} છે`),
];
const AMOUNT = /(?:₹|\brs\.?|\binr)\s?[\d,•]+|[\d,•]+\s?(?:રૂપિયા|rupees)/;
const MASKED_ACCOUNT = /(?:\ba\/?c|\bacct|\baccount|\bcard|ખાતા|કાર્ડ)(?: no\.?)?(?: ending(?: in| with)?)?\s*(?:[x*•]+\s?\d{0,6}|\d{3,6}\b)/;
const YOUR_ACCOUNT = /\byour (?:[a-z]+ ){0,2}(?:a\/?c|account|card)\b|તમારા ખાતા/;
const BALANCE = /\b(?:avl|avail(?:able)?)\.? ?(?:bal|balance)\b|બેલેન્સ/;
const DEBIT = /\b(?:debited|withdrawn|spent|deducted)\b|ડેબિટ|ઉપાડ|કપાયા/;
const CREDIT = /\b(?:credited|deposited)\b|જમા થ/;
const INFO: RegExp[] = [
  /\bstatement\b.{0,80}\b(?:has been sent|is ready|due date)\b/,
  /\b(?:emi|premium|bill)\b.{0,120}\b(?:is due on|due date|due on)\b/,
  /\b(?:payment|premium)\b.{0,100}\b(?:was successful|is successful|has been received)\b/,
  /\breceived your payment\b/,
  /\bcheque\b.{0,80}\b(?:cleared|dispatched)\b/,
  /\bcard\b.{0,40}\bdispatched to your registered address\b/,
  /\bfixed deposit\b.{0,80}\b(?:will mature|has been renewed)\b/,
  /\blife certificate has been received\b/,
  /\bbranches will (?:remain|be) closed\b/,
  /\bappointment\b.{0,60}\bconfirmed\b/,
  /બિલ.{0,60}છેલ્લી તારીખ/,
];

/** The kind of ordinary notice this text is, or null when it is not one (or anything in it is a reason to doubt it). */
export function detectNotice(input: string, links: LinkFinding[]): NoticeKind | null {
  if (input.length > 600 || !links.every(isPlainOfficialLink)) return null;
  let t = input.toLowerCase().normalize("NFC").replace(/[’‘]/g, "'").replace(/\s+/g, " ");
  t = t.replace(/\b(?:https?:\/\/|www\.)\S+/g, " ");
  for (const re of SAFE_ADVICE) t = t.replace(re, " ");
  t = t.replace(/\s+/g, " ").trim();

  if (VETO.some((re) => re.test(t))) return null;
  for (const m of t.matchAll(CONTACT)) {
    const after = t.slice(m.index + m[0].length);
    if (ANY_NUMBER.test(after) && !TOLL_FREE.test(after)) return null;
  }
  // Phone numbers, wherever they are (long reference numbers have more digits and are not matched).
  if (PHONE.test(t.replace(/(?:1800|1860)[\s-]?\d{3}[\s-]?\d{3,4}/g, " "))) return null;

  const account = MASKED_ACCOUNT.test(t) || (YOUR_ACCOUNT.test(t) && BALANCE.test(t));
  const moved = AMOUNT.test(t) && account;
  const debit = moved && DEBIT.test(t) && !SECRET_WORD.test(t);
  if (HANDLE.test(t) && !debit) return null;
  if (OTP.some((re) => re.test(t))) return "otp";
  if (SECRET_WORD.test(t)) return null;
  if (debit) return "debit";
  if (moved && CREDIT.test(t)) return "credit";
  return INFO.some((re) => re.test(t)) ? "info" : null;
}
