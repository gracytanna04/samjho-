// While a lesson question is waiting, not everything the person says is an answer.
// Two things must never be graded:
//   - an emergency ("I gave my OTP to a man just now"): safety comes first;
//   - a question of their own ("how do I block my card?"): answer it, then come back.
// Fixed rules, checked before grading. An answer that merely sounds like a question
// ("never share it, right?") is still graded, because the caller passes what it covered.

import { normaliseText, type Evaluation } from "./evaluate";
import { analyseSituation } from "./safety";
import type { SafetyLang } from "@/i18n/safety";

const FILLER = /^(?:(?:ok|okay|but|and|so|sorry|wait|one minute|please|tell me|please tell me|i want to know|પણ|અને|મને કહો)[\s,]+)+/;
/** Openings that ask something. "When someone calls, I cut the call" and "will cut the call" are answers, so those need more words. */
const ASKS = new RegExp(
  "^(?:how (?:do|does|can|could|should|to|much|many|long|will)|what (?:is|are|if|does|do|should|happens|will|about)|what's|" +
    "can (?:i|we|they|he|she|it|the|my|someone|anyone)|could (?:i|they|it)|is (?:it|this|that|there|the|my|otp|upi|pin)|are (?:they|there|you|we|these|all)|" +
    "do (?:i|we|they|banks?)|does|should (?:i|we)|why|where (?:is|do|can|should|will)|when (?:is|do|does|should|will|can) (?:i|we|it|the|my|they)|" +
    "which|who (?:is|do|can|should)|will (?:i|it|they|the|my)|kya|kaise|kyu|kyon|kevi rite|shu)\\b",
);
/** Gujarati and romanised question words, anywhere. "કેમ કે" is "because" and "ક્યારેય" is "never". */
const ASKS_GU = /(?:^|\s)(?:કેવી રીતે|કઈ રીતે|શા માટે|શું(?! ફરક)|કેમ(?! કે)|ક્યાં|ક્યારે|કેટલા|કેટલી|કયો|કઈ|kevi rite|kai rite|kaise|kyu|kyon|kya)(?=[\s?,.]|$)/;

export function isOwnQuestion(text: string, evaluation: Evaluation): boolean {
  const t = normaliseText(text).replace(FILLER, "");
  const marked = /\?\s*$/.test(text.trim());
  const starts = ASKS.test(t);
  const opens = starts || ASKS_GU.test(t);
  if (evaluation.covered.length > 0) return opens && marked; // it already says part of the lesson
  // Speech has no question mark, so a clear opening is enough. A wrong statement with a question word inside is still an answer.
  if (evaluation.misconceptions.length > 0) return starts || (opens && marked);
  return opens || marked;
}

/** "How do I block my card?", "my card is lost": the one side question where minutes matter. */
export function asksToBlockCard(text: string): boolean {
  const t = normaliseText(text);
  return /\b(?:card|atm)\b|કાર્ડ/.test(t) && /\b(?:block|lost|stolen|missing|band|bandh)\b|બ્લોક|બંધ|ખોવાઈ|ચોરાઈ/.test(t);
}

const HAPPENED =
  /\bi (?:have |just |already |also |had |think i )*(?:shared|gave|told|sent|paid|clicked|installed|lost|entered|transferred)\b|\bi've (?:just |already )?(?:shared|given|told|sent|paid|clicked|installed|lost)\b|\bmy (?:money|balance|savings|pension)\b.*\b(?:gone|lost|taken|stolen|cut|debited|deducted)\b|\bfrom my (?:bank )?account\b|(?:આપી|કહી|મોકલી|બતાવી|શેર કરી) દીધ|મારા (?:ખાતામાંથી|પૈસા)|(?:aapi|kahi|mokli) didh|(?:de|bata|bhej) di(?:ya|ye)\b/;
const HAPPENING = /\b(?:right now|just now|is on the (?:phone|line)|is calling|is asking me|are calling|are asking me)\b|હમણાં|અત્યારે|abhi/;
const IMAGINED = /\b(?:if|would|will|never|not|don't|didn't|won't|suppose|imagine|example|story|means)\b|(?:^|\s)(?:જો|નહીં|નહિ|ન|ઉદાહરણ)(?=\s|$)|\bagar\b/;

/** The person is telling us about themselves, now: not an answer about what one should do. */
export function needsSafetyNow(text: string, lang: SafetyLang, evaluation: Evaluation): boolean {
  // Judge each part on its own: "What should I do? I gave him the OTP" is real even next to an "if".
  const parts = normaliseText(text).split(/[,.;!?।]+|\b(?:and|but)\b/).filter((p) => !IMAGINED.test(p));
  if (parts.some((p) => HAPPENED.test(p)) && analyseSituation(text, lang).postIncident) return true;
  if (evaluation.covered.length + evaluation.misconceptions.length > 0) return false;
  return parts.some((p) => HAPPENING.test(p)) && ["high_risk", "suspicious"].includes(analyseSituation(text, lang).level);
}
