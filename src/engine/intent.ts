// What did the person just do: answer the lesson question, or tell / ask us something of their own?
//
// One layer for every place where words come in: Talk (free talk, lessons, revision), the typed
// answer box on the lesson page, and the Check page. It runs BEFORE quiz grading and before topic
// matching, in this order:
//   money_problem  an ordinary slip or failure with their own money, and no sign of a cheat
//   emergency    it already happened ("I shared my OTP"), or it is happening now
//   being_asked  somebody wants a secret or money ("someone is asking for my UPI PIN")
//   block_card   a lost or stuck card, or a card they want stopped
//   sim_dead     their own SIM or network suddenly stopped
//   question     anything else they want to know
//   none         an answer, a command, or a description for the safety check
// Fixed rules, no AI: these replies must work offline and at once.

import { detectConcept } from "@/lib/intent";
import { NOTHING_COVERED, normaliseText, type Evaluation } from "./evaluate";
import { moneyProblem } from "./moneyProblem";
import { analyseSituation } from "./safety";
import { asksToBlockCard, isBeingAsked, isOwnQuestion, needsSafetyNow, simIsDead } from "./sideQuestion";
import { wantsToUnderstand } from "./learner";
import type { SafetyLang, SignalId } from "@/i18n/safety";

export type Intent = "money_problem" | "emergency" | "being_asked" | "block_card" | "sim_dead" | "question" | "none";

/** `evaluation` is what the text would score as an answer to the waiting question (nothing, when no question is waiting). */
export function readIntent(text: string, lang: SafetyLang, evaluation: Evaluation = NOTHING_COVERED): Intent {
  // "If the payment fails I ask my bank" may be a lesson answer; "my payment failed" never is.
  const imagined = evaluation !== NOTHING_COVERED && /\b(?:if|when|would|agar)\b|(?:^|\s)(?:જો|જ્યારે)(?=\s)/.test(normaliseText(text));
  if (!imagined && moneyProblem(text, lang)) return "money_problem";
  if (needsSafetyNow(text, lang, evaluation)) return "emergency";
  if (asksToBlockCard(text)) return "block_card";
  if (simIsDead(text)) return "sim_dead";
  // "Why does the bank send the OTP?" has the word a thief wants, but nobody is asking for it.
  const answering = evaluation !== NOTHING_COVERED;
  const wrongAnswer = evaluation.misconceptions.length > 0 && !/\?\s*$/.test(text.trim());
  if (evaluation.covered.length === 0 && !wrongAnswer && wantsToUnderstand(text, lang, answering)) return "question";
  if (isBeingAsked(text, lang, evaluation)) return "being_asked";
  return isOwnQuestion(text, evaluation) ? "question" : "none";
}

const SECRET_TOPIC: SignalId[] = ["share_otp", "share_pin", "share_cvv_card", "share_password"];
const PLAIN_OPENING =
  /^(?:how (?:long|many|much|do|does|can|to|is)|what (?:is|are|does|happens)|what's|why|which|where|when|is it (?:safe|ok|okay|true)|can (?:i|the bank|my bank|a bank)|do (?:i|banks)|does (?:the|my|a) bank|should i|kya|kaise|kevi rite|shu)\b/;
const PLAIN_GU = /(?:^|\s)(?:શું|કેવી રીતે|કઈ રીતે|કેમ|શા માટે|ક્યાં|ક્યારે|કેટલા|કેટલી|kevi rite|kaise|kya|ketla)(?=[\s?,.]|$)/;
const BANK_WORD = /\b(?:bank|banks|card|atm|account|passbook|cheque|balance|net ?banking)\b|બેંક|કાર્ડ|ખાતું|ખાતા|પાસબુક|ચેક/;
/** Someone else is in the story, or the text wants something: that is a situation or a message, not a plain question. */
const SOMEONE_OR_OFFER =
  /\b(?:someone|somebody|he|she|they|them|caller|called|calling|says|said|told|asked|asking|message|msg|sms|whatsapp|link|click|join|earn|reply|apply|offer|prize|refund|fee|share|give|tell|send|pay)\b|કોઈ|મેસેજ|લિંક|કહે|આપવ|મોકલ|\b(?:koi|kahe|bole|aap(?:u|vo)|mokl\w*)\b/;

/**
 * A plain question about banking with nobody asking for anything: "How long is an OTP valid?".
 * Stricter than readIntent, for places where a pasted message or a description is just as likely.
 */
export function isPlainBankingQuestion(text: string, lang: SafetyLang): boolean {
  const t = normaliseText(text);
  if (t.length > 160 || SOMEONE_OR_OFFER.test(t)) return false;
  if (!PLAIN_OPENING.test(t) && !PLAIN_GU.test(t)) return false;
  if (!detectConcept(text).conceptId && !BANK_WORD.test(t)) return false;
  const a = analyseSituation(text, lang);
  return !a.postIncident && a.detected.every((d) => SECRET_TOPIC.includes(d));
}
