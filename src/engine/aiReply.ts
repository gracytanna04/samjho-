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
const TO_RECEIVE = /\b(?:receive|get (?:the |your )?(?:money|refund|prize))\b|મેળવ|મળશે|पाने|मिलेगा/i;
const CONTACT = /\b(?:caller|call|message|sms|link|app|offer|he|she|they|person|man|woman|sender|website)\b|ફોન|કૉલ|કોલ|મેસેજ|લિંક|ઍપ|એપ|ઑફર|ઓફર|માણસ|ભાઈ|फोन|कॉल|मैसेज|लिंक|ऐप|आदमी/i;
const REASSURING =
  /\b(?:is|are|looks?|seems?|sounds?) (?:\w+ )?(?:safe|genuine|real|legit(?:imate)?|trustworthy|official|fine|okay|ok)\b|\byou can trust (?:him|her|them|it|this|that)\b|(?:સાચ(?:ો|ી|ું|ા)|સુરક્ષિત|સલામત|અસલી|ભરોસાપાત્ર) (?:છે|લાગે)|(?:सही|सच्चा|असली|सुरक्षित) (?:है|लगता)/i;
const ASKS_PERSONAL =
  /\b(?:your|the) (?:\w+ ){0,2}(?:number|code|pin|otp|password|cvv|address|date of birth)\b|(?:તમાર(?:ો|ી|ું)|आपका|आपकी) [^?]*(?:નંબર|કોડ|પિન|ઓટીપી|પાસવર્ડ|સરનામું|જન્મ|नंबर|कोड|पता)/i;

const OFFICIAL_SITES = /\b(?:www\.)?(?:cybercrime\.gov\.in|uidai\.gov\.in|rbi\.org\.in)\b/gi;
const ANY_SITE = /https?:|www\.|\b[a-z0-9-]+\.(?:com|in|org|net|co|app|io|info|xyz|top)\b|\S@\S/i;
/** 1930 cyber fraud, 112 emergency, 1947 Aadhaar, 14448 the Reserve Bank's helpline about complaints. */
const OFFICIAL_NUMBERS = new Set(["1930", "112", "1947", "14448"]);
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

function badSentence(s: string): boolean {
  // Part by part: the "don't" in "Don't worry, tell him the OTP" is not about the OTP.
  const parts = s.split(/[,;:]|\b(?:but|and then)\b|(?:^|\s)(?:પણ|लेकिन)(?=\s)/i).filter((p) => !NEGATED.test(p));
  if (parts.some((p) => SECRET.test(p) && (HAND_OVER.test(p) || TO_RECEIVE.test(p)))) return true;
  if (parts.some((p) => CONTACT.test(p) && REASSURING.test(p))) return true;
  if (/\?\s*$/.test(s) && ASKS_PERSONAL.test(s)) return true;
  return badNumber(s);
}

/** The reply, tidied for reading aloud, or null when it must not be used. */
export function safeReply(raw: unknown, lang: string): string | null {
  if (typeof raw !== "string") return null;
  const text = raw.replace(/[*_#`]+/g, "").replace(/\s+/g, " ").trim();
  if (text.length < 2 || text.length > MAX_CHARS || text.split(" ").length > MAX_WORDS) return null;
  if (SCRIPT[lang] && !SCRIPT[lang].test(text)) return null;
  if (ANY_SITE.test(text.replace(OFFICIAL_SITES, "")) || RATE.test(text)) return null;
  const sentences = text.replace(OFFICIAL_SITES, "site").split(/(?<=[.!?।])\s+/);
  return sentences.some(badSentence) ? null : text;
}
