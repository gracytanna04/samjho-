// Message mode: is this text an ordinary notice from a bank or a service?
//
// The rules in safety.ts read a PERSON's description ("he asked for my OTP"), so there
// the word "OTP" alone is a warning. In a message, "482913 is your OTP. Do not share it"
// only delivers a code. This module tells the two apart with fixed rules, no AI:
//
//   1. the text must have the shape of a known notice (a code, a debit, a credit, a due date, news about
//      a service) or of an everyday family message, AND
//   2. nothing in it may ask the reader to act: no request, threat, prize, unknown link or
//      phone number to call. One veto is enough, and the normal rules then decide as before.
//
// A notice is never called "safe": anybody can copy the shape of a bank message, so the
// result always comes with a line saying what to do if the reader did not expect it.
// Keep it strict. A missed notice is an unneeded warning; a missed veto could hide a scam.

import { isPlainOfficialLink, type LinkFinding } from "./linkCheck";

export type NoticeKind = "otp" | "debit" | "credit" | "info" | "personal";

/** "Do not share this with anyone", "bank never asks for your OTP": removed before looking for requests. */
const SAFE_ADVICE: RegExp[] = [
  /\botps? (?:is|are) secret\b\.?(?: do not disclose\b)?/g,
  /\b(?:do not|don't|dont|never|should not) (?:share|disclose|reveal|give|tell|forward)(?: (?:it|this|the|your|any))?(?: (?:otp|code|pin|cvv|password)s?)*(?: (?:with|to) (?:anyone|anybody))?/g,
  /\bnever (?:calls?|asks?)(?: you)?(?: to ask)?(?: for)?(?: (?:your|the|an|any))? (?:otp|pin|cvv|password)\b/g,
  /(?:(?:otp|ઓટીપી|કોડ) )?કોઈને (?:પણ )?(?:આપશો નહીં|ન આપો|ન આપશો|જણાવશો નહીં|શેર કરશો નહીં|શેર ન કરો|કહેશો નહીં|ન કહો)/g,
];

/** Fixed phrases that hold a veto word but ask for nothing. Replaced before the vetoes run. */
const HARMLESS: [RegExp, string][] = [
  // How to stop a payment you did not make, as banks write it: "SMS BLOCK 123 to 92XXXXXXXX", "To Block UPI send SMS UPIBLOCK ... to ...".
  // Only this fixed form, a keyword sent by SMS. A number to CALL is still checked below.
  [/\b(?:to block upi send )?sms (?:block|blkcc|blk|upiblock|stopupi)\b(?: ?<[^>]{1,12}>|[^.;]{0,24}?) ?\bto \d{10,11}\b/g, " "],
  [/\bblock a\/c\?/g, "not you?"],
  // Telling the reader whom to ask, with no number at all in the message to call
  [/\bcontact (?:the )?customer care\b(?!.{0,80}\d{5})/g, " "],
  [/\b(?:income )?tax returns?\b/g, "itr"],
  [/\bcollect your (?:pin|card|cheque book) (?:from|at) (?:the|any|your) (?:atm|branch|home branch)\b/g, " "],
  [/\b(otp|code|password) to (?:confirm|verify) your\b/g, "$1 for"],
  // "aapke account XX12 me": the Hindi / Gujarati "me" is "in", not the English word
  [/\b((?:account|khat[ae]|a\/?c)(?: [x*•\d]+)?) (?:me|mein|ma)\b/g, "$1 in"],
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
const TOLL_FREE = /^\D{0,30}?(?:1800|1860)[\s-]?\d{3,4}(?:[\s-]?\d{3,4})?(?!\d)/;
const ANY_NUMBER = /^[^.\n]{0,40}?(?:•••|\d[\d\s-]{4,}\d)/;
const PHONE = /(?<!\d)(?:(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}|0\d{2,4}[\s-]\d{3,4}[\s-]?\d{4})(?!\d)/;
/** Reference numbers can look like a mobile number: "NEFT RRN ZX9876543210", "UPI:568069174081". */
const REFERENCE = /\b(?:rrn|utr|ref(?:erence)?(?: no\.?| id)?|txn id|upi)\b[\s.:]*[a-z]{0,6}\d{8,}/g;
/** A UPI ID or email. Normal in a debit alert ("to VPA shop@ybl"), a place to pay anywhere else. */
const HANDLE = /[\w.•-]{2,}@[a-z•]/;

const CODE = "(?:•••|\\d{4,8})";
const OTP: RegExp[] = [
  /(?:^|\s)(?:\d{4,8}|\d{2,6}x{1,4}|•••) is (?:your )?(?:otp|one[- ]time password) for\b/,
  new RegExp(`${CODE} is (?:your|the) (?:[a-z]+ ){0,3}(?:otp|one[- ]time password|verification code)\\b`),
  new RegExp(`\\b(?:otp|one[- ]time password|verification code)\\b[^.\\n]{0,70}? is ${CODE}`),
  new RegExp(`\\buse ${CODE} as (?:your |the )?(?:otp|one[- ]time password|verification code)\\b`),
  new RegExp(`(?:otp|ઓટીપી) ${CODE} છે`),
];
const AMOUNT = /(?:₹|\brs\.?|\binr)\s?[\d,•]+|[\d,•]+\s?(?:રૂપિયા|rupees)/;
const MASKED_ACCOUNT = /(?:\ba\/?c|\bacct?|\baccount|\bcard|ખાતા|કાર્ડ)(?: no\.?)?(?: ending(?: in| with)?)?\s*(?:[x*•]+\s?\d{0,6}|\d{3,6}\b)/;
const YOUR_ACCOUNT = /\byour (?:[a-z]+ ){0,3}(?:a\/?c|account|card)\b|તમારા ખાતા/;
const BALANCE = /\b(?:avl|avail(?:able)?)\.? ?(?:bal|balance)\b|બેલેન્સ/;
const DEBIT = /\b(?:debited|withdrawn|spent|deducted|kat gaye|kapaya)\b|\bdebit:|\bsent from a\/c\b|^sent (?:rs|inr)\b|ડેબિટ|ઉપાડ|કપાયા/;
const CREDIT = /\bcredit:|\b(?:credited|deposited|jama (?:hue|ho gaye|thaya|thayela))\b|જમા થ/;
/** "your account": enough when the alert also carries what a real booking has, a balance, a reference or a date. */
const BOOKED = /\b(?:ref(?:erence)?|rrn|utr|txn id|umn|autopay|via upi)\b|\bon \d{1,2}[-/](?:[a-z]{3}|\d{2})[-/]\d{2}/;
/** A payment the person set up earlier: "E-Mandate! Rs 299 will be deducted on 15/04/26". */
const MANDATE = /\b(?:e-?mandate|auto ?pay|auto ?debit|emi)\b/;
const WILL_DEBIT = /\bwill be (?:debited|deducted)\b/;
const INFO: RegExp[] = [
  /\bstatement\b.{0,80}\b(?:has been sent|is ready|due date)\b/,
  /\b(?:emi|premium|bill)\b.{0,120}\b(?:is due on|due date|due on)\b/,
  /\b(?:payment|premium)\b.{0,100}\b(?:was successful|is successful|has been received)\b/,
  /\bpayment\b.{0,80}\b(?:has failed|failed|could not be completed)\b/,
  /\breceived your payment\b/,
  /\bcheque\b.{0,80}\b(?:cleared|dispatched)\b/,
  /\bcard\b.{0,40}\bdispatched to your registered address\b/,
  /\bfixed deposit\b.{0,80}\b(?:will mature|has been renewed)\b/,
  /\blife certificate has been received\b/,
  /\bbranches will (?:remain|be) closed\b/,
  /\bappointment\b.{0,60}\bconfirmed\b/,
  /બિલ.{0,60}છેલ્લી તારીખ/,
];

/**
 * News from a bank or a service: a thing AND what happened to it. Both are needed, and every veto above
 * has already passed, so nothing here is called ordinary just because no warning word was found.
 */
const THING =
  /\b(?:branch(?:es)?|atms?|passbook|cheque|chequebook|(?:debit|credit) card|locker|deposit|fd|itr|receipt|recharge|balance|instruction|cylinder|train|flight|bus|parcel|order|reports?|appointment|medicines?|water|power|electricity|school|class(?:es)?|office|clinic|ration|policy|pension|life certificate)\b|બેંક|શાખા|સિલિન્ડર|પાણી|વીજળી|રિપોર્ટ|અનાજ|પાર્સલ|ટ્રેન|દવા|શાળા/;
const WHAT_HAPPENED =
  /\b(?:(?:has|have) been (?:dispatched|delivered|processed|renewed|opened|received|cleared|printed|confirmed|completed|sent)|(?:is|are|was|were) (?:ready|delivered|opened|confirmed|successful|returned unpaid|closed|cleared|needed|shut|complete)|will (?:be|remain) closed|will not (?:work|come|run)|will (?:mature|run|arrive|work|resume)|can be (?:printed|collected)|departs|ho gaya|thai gayu)\b|બંધ રહેશે|તૈયાર છે|આવી ગયું|આવી ગયો|પહોંચાડ્યું|આવશે નહીં|નહીં આવે|થઈ ગયું/;
/** For this wide shape only: any payment to make, or a vague "come / call us", is a reason to doubt. */
const NEWS_VETO = /\b(?:pay|cash|charge|fee|call|contact|team|documents?|pending|form)\b|ભરવા|રોકડ|ફી|બાકી|અધૂર/;

/** Everyday words between people who know each other. Two different ones are needed. */
const EVERYDAY: RegExp[] = [
  /\b(?:mummy|mum|mom|papa|dad|daddy|dada|dadi|nana|nani|ba|beta|grandma|grandpa|grandson|granddaughter|uncle|aunty|kaka|kaki|mama|masi|foi|bhabhi|bapuji)\b|મમ્મી|પપ્પા|દાદા|દાદી|નાના|નાની|(?:^|\s)બા(?=[\s,])|બેટા|કાકા|કાકી|માસી|ફોઈ|બાપુજી/,
  /\b(?:good (?:morning|night|evening)|happy (?:birthday|anniversary|diwali|new year|holi)|congratulations on your|jai shri krishna|jsk|god bless|take care|don't worry|no need to worry)\b|શુભેચ્છા|જય શ્રી કૃષ્ણ|શુભ સવાર|શુભ રાત્રી|ચિંતા (?:ન|ના)/,
  /\b(?:lunch|dinner|breakfast|tea|cook\w*|sweets?|vegetables?|khichdi|dhokla|roti)\b|જમવા|જમી|ખીચડી|રસોઈ|ચા પીવા|ભાજી|શાક|મીઠાઈ/,
  /\b(?:home|house|temple|mandir|garden|walk|bhajan|wedding|function)\b|ઘરે|ઘેર|મંદિર|ભજન|લગ્ન|બગીચા/,
  /\b(?:medicines?|dava|rest|feeling better|reports? (?:is|are) normal|get well)\b|દવા|આરામ|તબિયત/,
  /\b(?:sunday|monday|tuesday|wednesday|thursday|friday|saturday|tomorrow|tonight|this evening|weekend|kal|kale|aaj|aaje|savare|sanje)\b|રવિવાર|સોમવાર|મંગળવાર|બુધવાર|ગુરુવાર|શુક્રવાર|શનિવાર|કાલે|આજે|સવારે|સાંજે/,
  /\b(?:reached|coming|will come|see you|miss(?:ing)? you|wait(?:ing)? for (?:me|you|us)|yaad kar|together|aavis|aavish|aaunga|aaungi)\b|આવીશ|આવું છું|આવજો|પહોંચી ગ|પહોંચી ગઈ|જઈશું|રાહ જો/,
  /\b(?:school|exam|competition|drawing|cricket|photos?|kids|children|bachche)\b|શાળા|પરીક્ષા|બાળકો/,
];
/** Money, a number, a call, a code, a hurry or trouble: then it is not an everyday message, whoever it says it is from. */
const PERSONAL_VETO =
  /\d{3,}|₹|•|@|\b(?:rs|inr|rupees?|rupiya|money|paisa|paise|cash|pay|paid|payment|loan|fees?|lakh|thousand|hazar|bank|account|card|atm|upi|gpay|paytm|phonepe|balance|number|phone|mobile|sim|call|sms|otp|pin|code|password|link|app|click|download|install|scan|form|send|sent|transfer|urgent\w*|immediately|jaldi|turant|help|madad|hospital|accident|police|arrest\w*|court|emergency|trouble|problem|secret|don't tell|job|earn|offer|prize|gift|won|win|lottery|join|group|reply|invest\w*|profit|parcel|courier|delivery|stuck|lost|stolen|new here|who is this)\b|પૈસા|રૂપિયા|રૂ\.|નંબર|ફોન|કૉલ|કોલ|બેંક|ખાતા|ખાતું|કાર્ડ|કોડ|ઓટીપી|પિન|લિંક|મોકલ|તાત્કાલિક|તરત|જલદી|જલ્દી|હોસ્પિટલ|અકસ્માત|પોલીસ|કહેતા નહીં|કહેશો નહીં|મદદ|ઉધાર|ઉછીના|લોન|ઇનામ|લોટરી|નોકરી|કમાઓ|ખોવાઈ/;

function isPersonal(t: string): boolean {
  return t.length <= 300 && !PERSONAL_VETO.test(t) && EVERYDAY.filter((re) => re.test(t)).length >= 2;
}

/** The kind of ordinary notice this text is, or null when it is not one (or anything in it is a reason to doubt it). */
export function detectNotice(input: string, links: LinkFinding[]): NoticeKind | null {
  if (input.length > 600 || !links.every(isPlainOfficialLink)) return null;
  let t = input.toLowerCase().normalize("NFC").replace(/[’‘]/g, "'").replace(/\s+/g, " ");
  if (!links.length && isPersonal(t)) return "personal";
  t = t.replace(/\b(?:https?:\/\/|www\.)\S+/g, " ");
  for (const [re, plain] of HARMLESS) t = t.replace(re, plain);
  for (const re of SAFE_ADVICE) t = t.replace(re, " ");
  t = t.replace(/\s+/g, " ").trim();

  if (VETO.some((re) => re.test(t))) return null;
  for (const m of t.matchAll(CONTACT)) {
    const after = t.slice(m.index + m[0].length);
    if (ANY_NUMBER.test(after) && !TOLL_FREE.test(after)) return null;
  }
  // Phone numbers, wherever they are (long reference numbers have more digits and are not matched).
  if (PHONE.test(t.replace(REFERENCE, " ").replace(/(?:1800|1860)[\s-]?\d{3}[\s-]?\d{3,4}/g, " "))) return null;

  const account = MASKED_ACCOUNT.test(t) || (YOUR_ACCOUNT.test(t) && (BALANCE.test(t) || BOOKED.test(t))) || (/\bwallet\b/.test(t) && /\bbal\b/.test(t));
  const moved = AMOUNT.test(t) && account;
  const planned = AMOUNT.test(t) && MANDATE.test(t) && WILL_DEBIT.test(t);
  const debit = (moved || planned) && DEBIT.test(t) && !SECRET_WORD.test(t);
  if (HANDLE.test(t) && !debit) return null;
  if (OTP.some((re) => re.test(t))) return "otp";
  if (SECRET_WORD.test(t)) return null;
  if (debit) return "debit";
  if (moved && CREDIT.test(t)) return "credit";
  if (INFO.some((re) => re.test(t))) return "info";
  return THING.test(t) && WHAT_HAPPENED.test(t) && !NEWS_VETO.test(t) ? "info" : null;
}
