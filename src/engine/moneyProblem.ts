// Ordinary money problems: a slip of the finger, a machine or a payment that failed. Nobody cheated them.
//
// They used to get the fraud steps ("call 1930, block the card, freeze the account"), because the safety
// engine sees only "money went" and "wrong". The right first step is their own bank and the payment app.
// Fixed rules, no AI. They look for one plain cue of what went wrong (a machine, a wrong number, a failed
// payment) next to money that went, not for whole phrases. Any sign of somebody else (a caller, a link, a
// code, a refund), or money nobody can explain, stays with the fraud steps. No word list is complete, so
// every reply also starts with "if nobody else was involved" and ends with when to call 1930.

import { normaliseText } from "./evaluate";
import { analyseSituation } from "./safety";
import type { SafetyLang, SignalId } from "@/i18n/safety";

export type MoneyProblem = "wrong_transfer" | "no_cash" | "failed_payment";

/** Longer than this is a pasted message or a story, which the safety check should judge. */
const MAX_CHARS = 200;

/** Harmless mentions of other people, taken out before looking for somebody who may be cheating them. */
const HARMLESS =
  /\b(?:someone|somebody) else(?:'s)?\b|\b(?:the |my )?(?:shop(?:keeper)?|petrol pump|friend|son|daughter|brother|sister) (?:says?|said)\b|\b(?:he|she|they) (?:did not|didn't|has not|hasn't|have not|haven't) (?:get|got|receive|received)\b|(?:કોઈ|koi) (?=બીજા|bija)/g;

/** Somebody else is behind it, or something that ordinary slips do not have. */
const SOMEBODY_BEHIND_IT = new RegExp(
  "\\b(?:he|she|they|him|them|his|their|someone|somebody|man|woman|lady|boy|girl|guy|person|people|fellow|youngster|helper|stranger|unknown|caller|call(?:ed|ing|s)?|phoned|rang|officer|agent|admin|group|company|hotel|police|" +
    "seller|buyer|customer (?:care|support|service)|support|telegram|facebook|instagram|whatsapp|advert\\w*|ad|online|trap|trick\\w*|lie[ds]?|lying|wants?|answering|disappeared|promis\\w*|offer\\w*|printed|poster|exist|executive|manager|i live in|pretend\\w*|text|google(?! pay)|share\\w*|screen shar\\w*|missing|" +
    "(?:friend|son|daughter|brother|sister|neighbou?r)(?:'s \\w+)? (?:sent|paid|transferred|did|used|took)|(?:took|take|gave|kept) my (?:card|phone)|" +
    "says?|said|told|asked|asking|made me|forced|helped|link|website|qr|scan\\w*|otp|pin|cvv|password|code|kyc|install\\w*|download\\w*|anydesk|refund|prize|lottery|" +
    "job|task|earn\\w*|invest\\w*|profit|trading|loan|scam\\w*|fraud\\w*|cheat\\w*|fake|hack\\w*|stolen|your|dear|" +
    "koi|ek (?:bhai|manas|aadmi|chhokr\\w*)|kahe|kahyu|kahi|kidhu|bole|bola|phone (?:aav\\w*|aay\\w*|kar\\w*)|dhoka|chhetar\\w*)\\b|" +
    "કોઈ|એક (?:ભાઈ|માણસ|બહેન|છોકર)|કહે|કહેતા|કહ્યું|કહી|એણે|તેણે|એમણે|એ લોકો|પેલા|વાત કરી|વાત થઈ|મદદ|પોલીસ|ગૂગલ(?! પે)|અજાણ|સ્ક્રીન|કીધું|ગ્રૂપ|ગ્રુપ|વોટ્સએપ|વૉટ્સએપ|ટેલિગ્રામ|ફોન (?:આવ|કર)|કૉલ|કોલ|લિંક|વેબસાઇટ|ક્યુઆર|સ્કેન|ઓટીપી|પિન|પીન|પાસવર્ડ|કોડ|કેવાયસી|ઇન્સ્ટોલ|ડાઉનલોડ|રિફંડ|ઇનામ|લોટરી|નોકરી|રોકાણ|લોન|છેતર|ફ્રોડ|ચોર|તમાર|" +
    "किसी|एक आदमी|कहा|बोला|फोन आ|लिंक|ओटीपी|पिन|धोखा|आपका|आपके",
);
/** News of it that came as a message may be the trick itself. An ATM slip or a debit message is normal. */
const HEARD_OF_IT = /\b(?:message|msg|sms|email|mail)\b|મેસેજ|એસએમએસ|मैसेज/;
/** They did not do it, or do not know why: that may be theft. */
const UNEXPLAINED =
  /\b(?:not|never|didn't|haven't|without)(?: \w+){0,1} (?:do|did|done|make|made|making|pay|paid|use|used|withdraw|withdrew|authori[sz]e\w*|approve\w*|permission|knowledge|know)\b|\bnot (?:me|at|there)\b|\bnever (?:saw|seen|heard)\b|\bevery (?:day|night|week|month)\b|\bbought nothing\b|\b(?:don't|do not|no) (?:know|idea)\b|\b(?:khabar nathi|pata nahi|kai karyu nathi|kai nathi karyu)\b|ખબર નથી|(?:કંઈ|કાંઈ|કશું) (?:\S+ )?(?:નથી|નહીં)|રોજ(?=\s)|નથી (?:કર|મોકલ)|(?:મોકલ્યા|કર્યા) નથી|मालूम नहीं|पता नहीं|कुछ नहीं किया/;
/** Money that came TO them "by mistake", or that somebody wants back, is a known trick. */
const INCOMING =
  /\b(?:sent|paid|transferred) (?:it )?(?:to )?me\b|\b(?:to|in|into) my (?:account|number|gpay|bank)\b|\b(?:return it|send it back|wants? it back)\b|\bmara khata ma\b(?! ?thi)|\bpach[ah]? (?:mokl?\w*|mokal\w*|aap\w*|mang\w*)|મને પૈસા|ખાતામાં (?:પૈસા )?આવ|પાછા (?:મોકલ|આપ|માંગ|માગ)|मेरे खाते में|वापस (?:भेज|मांग)/;

/** The safety engine's own signs that these sentences set off without any trick in them ("by mistake", "transfer rs"). */
const EXPECTED: SignalId[] = ["money_lost", "money_offer", "send_money", "urgency_pressure"];

const MONEY_WENT =
  /\b(?:sent|send|paid|pay|transfer\w*|went|gone|jata|nakh\w*|mokl\w*|bhej\w*|gaya|gaye|kar(?:i|yu) didh\w*)\b|મોકલ|નાખ|ટ્રાન્સફર|ચૂકવ|ગયા|ગયું|જતા રહ|ચાલ્યા|भेज|ट्रांसफर|चले गए/;
const WRONG_PLACE =
  /\bwrong (?:\w+ ){0,2}(?:person|account|number|id|upi|contact|name|man|one|place)\b|\b(?:khot[aiou]|galat)\b(?: \w+){0,1} (?:number|khat\w*|account|manas\w*|vyakti|aadmi|id)|ખોટ(?:ા|ી|ું|ો) (?:\S+ )?(?:નંબર|ખાત|યુપીઆઈ|એકાઉન્ટ|માણસ|વ્યક્તિ|જગ્યા|આઈડી)|गलत (?:नंबर|खाते|आदमी|व्यक्ति)/;
const OTHER_PLACE =
  /\b(?:another|different|other) (?:\w+ )?(?:person|account|number|id|contact|man)\b|\b(?:someone|somebody) else\b|\bbija\b|બીજા|दूसरे/;
const SLIP = /\b(?:by mistake|mistake\w*|wrong(?:ly)?|but|instead|typed|bh[uo]+l\s?thi|galti se)\b|ભૂલથી|ભૂલમાં|ખોટ|गलती से/;

/** "I sent 5000 instead of 500 by mistake", "sent it to the old number by mistake". */
const SENT_BY_SLIP = /\b(?:sent|paid|transferred)\b.*\b(?:by mistake|instead of)\b|\bby mistake\b.*\b(?:sent|paid|transferred)\b/;

/** Something did not happen: any "not", or a word for a machine or payment that broke off. */
const TROUBLE =
  /\b(?:no|not|nothing|never|before|incomplete|didn't|hasn't|haven't|without|only|half|less|fail\w*|error|stuck|pending|processing|declined|swallowed|went off|out of cash|twice|two times|double|na|nahi|nathi|atk\w*|be var|do baar)\b|(?:^|\s)(?:ન|ના|નહીં|નહિ|નથી)(?=[\s,.]|$)|ફેલ|નિષ્ફળ|એરર|અધૂર|અટક|અટવા|અડધા|બંધ|બે વાર|બે વખત|नहीं|फेल|अटक|दो बार/;
const MACHINE = /\b(?:atm|machine|cash)\b|\bwithdraw\b|એટીએમ|મશીન|રોકડ|एटीएम|मशीन/;
const PAYMENT =
  /\b(?:payment|transaction|transfer\w*|upi|gpay|google pay|phonepe|paytm|recharge|bill|bills|booking|ticket|order|shop\w*|friend|merchant|dukan\w*)\b|પેમેન્ટ|ચુકવણી|ગૂગલ પે|ફોનપે|પેટીએમ|ટ્રાન્ઝેક્શન|ટ્રાન્સફર|યુપીઆઈ|રિચાર્જ|બિલ|ટિકિટ|દુકાન|पेमेंट|रिचार्ज|बिल|दुकान/;
const CHARGED =
  /\b(?:cut|deduct\w*|debit\w*|gone|charged|withdrawn|reduced|less|minus|went down|took the money|kapa\w*|kat ga\w*|upadi ga\w*|jata rahya|ochh\w*)\b|કપા|ઉપડી|ઓછ(?:ું|ી|ા)|જતા રહ્યા|પૈસા ગયા|કટ થ|कट/;

/** What ordinary thing went wrong with their money, or null when it is not clearly one. */
export function moneyProblem(text: string, lang: SafetyLang): MoneyProblem | null {
  const t = normaliseText(text);
  if (t.length > MAX_CHARS) return null;
  const kind = whichProblem(t);
  if (!kind) return null;
  if (kind !== "no_cash" && HEARD_OF_IT.test(t)) return null;
  const rest = t.replace(HARMLESS, " ").replace(WRONG_PLACE, " ").replace(OTHER_PLACE, " ");
  if (SOMEBODY_BEHIND_IT.test(rest) || UNEXPLAINED.test(rest) || INCOMING.test(rest)) return null;
  const a = analyseSituation(text, lang);
  if (a.postIncident === "secret_shared" || a.detected.some((d) => !EXPECTED.includes(d))) return null;
  return kind;
}

function whichProblem(t: string): MoneyProblem | null {
  if (MACHINE.test(t) && TROUBLE.test(t) && CHARGED.test(t)) return "no_cash";
  if (MONEY_WENT.test(t) && (WRONG_PLACE.test(t) || (OTHER_PLACE.test(t) && SLIP.test(t)) || SENT_BY_SLIP.test(t))) return "wrong_transfer";
  if (PAYMENT.test(t) && TROUBLE.test(t) && CHARGED.test(t)) return "failed_payment";
  return null;
}
