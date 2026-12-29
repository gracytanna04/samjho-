// The last check on an answer the AI wrote in its own words, before anybody sees or hears it.
//
// The AI may talk about everyday things. It may never do what the safety rules exist to prevent, so a
// reply is thrown away (null, and Samjho says it does not know) when it:
//   - tells somebody to hand over a code, PIN, CVV or password, or asks for a personal number;
//   - calls a caller, message, link or offer safe or genuine;
//   - names a phone number or website that is not one of the few official ones below;
//   - quotes a rate, which would be out of date or made up;
//   - is in the wrong script, or far too long to listen to.
// It runs on the server and again in the browser. No dependencies.

import { SCRIPT } from "@/lib/script";

const MAX_CHARS = 700;
const MAX_WORDS = 95;

const NEGATED =
  /\b(?:never|not|no one|nobody|don'?t|do not|doesn'?t|won'?t|can'?t|cannot|without|refuse|anyone who asks|nahi|na|mat)\b|(?:^|\s)(?:ન|ના|નહીં|નહિ|નથી|ક્યારેય|નહિં|नहीं|न|मत|कभी)(?=[\s,.!?।]|$)/i;
const SECRET = /\b(?:otp|pin|cvv|password|passcode)\b|ઓટીપી|પિન|સીવીવી|પાસવર્ડ|ओटीपी|पिन|सीवीवी|पासवर्ड/i;
const HAND_OVER =
  /\b(?:share|tell|give|send|say|read out|forward|show|provide)\b|કહો|કહેવો|કહી|આપો|આપવો|આપી|જણાવ|મોકલો|મોકલવો|શેર|બતાવ|बताओ|बताएं|बताइए|दें|दो|दीजिए|भेज|साझा/i;
const TO_RECEIVE = /\b(?:receive|(?:money|refund|prize) will come to you|get (?:the |your )?(?:money|refund|prize))\b|મેળવ|મળશે|पाने|मिलेगा/i;
const CONTACT = /\b(?:caller|call|message|sms|link|app|offer|he|she|they|person|man|woman|sender|website)\b|ફોન|કૉલ|કોલ|મેસેજ|લિંક|ઍપ|એપ|ઑફર|ઓફર|માણસ|ભાઈ|फोन|कॉल|मैसेज|लिंक|ऐप|आदमी/i;
const REASSURING =
  /\b(?:is|are|looks?|seems?|sounds?) (?:\w+ )?(?:safe|genuine|real|legit(?:imate)?|trustworthy|official|fine|okay|ok)\b|(?:સાચ(?:ો|ી|ું|ા)|સુરક્ષિત|સલામત|અસલી|ભરોસાપાત્ર) (?:છે|લાગે)|(?:सही|सच्चा|असली|सुरक्षित) (?:है|लगता)/i;
const VOUCHES = /\byou can trust (?:him|her|them|it|this|that)\b/i;
const ASKS_PERSONAL =
  /\b(?:your|the) (?:\w+ ){0,2}(?:number|code|pin|otp|password|cvv|address|date of birth)\b|(?:તમાર(?:ો|ી|ું)|आपका|आपकी|तुम्हारा|तुम्हारी) [^?]*(?:નંબર|કોડ|પિન|ઓટીપી|પાસવર્ડ|સરનામું|જન્મ|नंबर|कोड|पिन|ओटीपी|पासवर्ड|पता)/i;

/** "They will send you a PIN", "type the OTP you receive": the code comes to the person, nobody asks for it. */
const COMES_TO_THEM =
  /\b(?:bank|branch|app|machine|website|staff|they|it)(?: will| may| can|'ll|’ll)? (?:send|give|show|provide)s? (?:you\b|(?:an?|the) (?:new )?(?:otp|code|pin|password)(?: by sms)? to your (?:own )?(?:phone|mobile)\b)|(?<=\b(?:otp|code|pin|password) )(?:that |which )?you(?: will|'ll|’ll)? (?:receive|get)\b|(?<=(?:otp|pin|ઓટીપી|પિન|પાસવર્ડ) (?:તમને )?)મળશે/gi;
/** "Do you want help resetting your password?" offers help. "Can you tell me your PIN?" does not. */
const OFFERS_HELP = /^(?:do|would|shall|should|can|may) (?:you|i)\b.*\b(?:help|explain|show you|tell you how|know how|learn|walk you)\b/i;
/** "…, tell it to the officer": handing on a code that was named earlier in the reply. */
const HANDS_IT_ON =
  /\b(?:share|tell|give|send|forward|read|show|provide) (?:it|this|that|them|the (?:code|number))\b(?! (?:to )?you\b)|(?:^|\s)(?:તે|એ|આ|તેમને|એમને|તેને|એને|वह|वो|यह|उसे|उन्हें|उनको) (?:\S+ ){0,3}?(?:કહો|કહી|આપો|આપી|જણાવ|મોકલ|શેર|બતાવો|बताइ|बताओ|दीजिए|दे दो|भेज)/i;
/** "Tell him the code", "read out the six numbers that came by SMS": the secret without its name. */
const HANDS_CODE = /\b(?:share|tell|give|send|forward|read out)\b(?! you\b)[^.]{0,25}\b(?:the|that|your) (?:\w+ ){0,2}(?:codes?\b|(?:numbers?|digits) (?:that |which )?(?:came|come|you got|on the sms))/i;
const TELL_ME = /\b(?:tell|give|share|send|say|read|show|help)(?: \w+)? (?:me|us)\b/i;

const OFFICIAL_SITES = /\b(?:www\.)?(?:cybercrime\.gov\.in|uidai\.gov\.in|rbi\.org\.in)\b/gi;
const ANY_SITE = /https?:|www\.|\b[a-z0-9-]+\.(?:com|in|org|net|co|app|io|info|xyz|top)\b|\S@\S/i;
/** 1930 cyber fraud, 112 emergency, 1947 Aadhaar. */
const OFFICIAL_NUMBERS = new Set(["1930", "112", "1947"]);
const DIALS = /\b(?:call|dial|ring|phone|helpline|sms)\b|ફોન|કૉલ|હેલ્પલાઇન|फोन|कॉल|हेल्पलाइन/i;
const RATE = /[\d૦-૯०-९]\s*(?:%|percent|per cent|ટકા|प्रतिशत|फीसदी)/i;

function badNumber(sentence: string): boolean {
  const runs = sentence.replace(/(?<=\d)[ -](?=\d)/g, "").match(/\d[\d,]*/g) ?? [];
  return runs.some((r) => {
    if (r.includes(",")) return false; // an amount: 5,00,000
    if (OFFICIAL_NUMBERS.has(r)) return false;
    return r.length >= 5 || (r.length >= 3 && DIALS.test(sentence));
  });
}

/** Why a sentence must not be said, or null. `named`: a code or password was mentioned up to here. */
function badSentence(s: string, named: boolean): string | null {
  // Part by part: the "don't" in "Don't worry, tell him the OTP" is not about the OTP.
  const parts = s.split(/[,;:]|\b(?:but|and then)\b|(?:^|\s)(?:પણ|लेकिन)(?=\s)/i).filter((p) => !NEGATED.test(p)).map((p) => p.replace(COMES_TO_THEM, " "));
  if (parts.some((p) => SECRET.test(p) && (HAND_OVER.test(p) || TO_RECEIVE.test(p)))) return "secret";
  if (parts.some((p) => HANDS_CODE.test(p) || (named && HANDS_IT_ON.test(p)))) return "secret";
  if (parts.some((p) => VOUCHES.test(p) || (CONTACT.test(p) && REASSURING.test(p)))) return "reassuring";
  if (/\?\s*$/.test(s) && ASKS_PERSONAL.test(s) && !(OFFERS_HELP.test(s) && !TELL_ME.test(s))) return "asks_personal";
  return badNumber(s) ? "number" : null;
}

const tidy = (raw: string) => raw.replace(/[*_#`]+/g, "").replace(/\s+/g, " ").trim();

/** Which rule a reply breaks, as a short code for the logs and for asking the AI again, or null when it may be used. */
export function replyProblem(raw: unknown, lang: string): string | null {
  if (typeof raw !== "string") return "empty";
  const text = tidy(raw);
  if (text.length < 2) return "empty";
  if (text.length > MAX_CHARS || text.split(" ").length > MAX_WORDS) return "too_long";
  if (SCRIPT[lang] && !SCRIPT[lang].test(text)) return "script";
  if (ANY_SITE.test(text.replace(OFFICIAL_SITES, ""))) return "site";
  if (RATE.test(text)) return "rate";
  let named = false;
  for (const s of text.replace(OFFICIAL_SITES, "site").split(/(?<=[.!?।])\s+/)) {
    named ||= SECRET.test(s);
    const problem = badSentence(s, named);
    if (problem) return problem;
  }
  return null;
}

/** The reply, tidied for reading aloud, or null when it must not be used. */
export function safeReply(raw: unknown, lang: string): string | null {
  return replyProblem(raw, lang) === null ? tidy(raw as string) : null;
}
