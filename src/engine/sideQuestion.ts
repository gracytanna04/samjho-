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

/** "Where do I complain?", "which number do I call if I am cheated?" */
export function asksWhereToReport(text: string): boolean {
  const t = normaliseText(text);
  return /\b(?:cheat\w*|fraud|scam\w*|complain\w*|complaint|report|dhoka|thagai|fariyad|shikayat|1930)\b|છેતર|ફ્રોડ|ફરિયાદ|ઠગ/.test(t) &&
    /\b(?:where|which number|who|whom|how|what number|kahan|kaha|kya|kyan|kone|kisko)\b|ક્યાં|કોને|કયા નંબર|કેવી રીતે/.test(t);
}

const CARD = /\b(?:card|atm|debit|credit)\b|કાર્ડ/;
const CARD_GONE = /\b(?:lost|stolen|missing|misplaced|stuck|swallowed|can't find|cannot find|kho (?:ga|di)\w*|khov\w*|chor(?:i|ai)\w*|gum|fasa(?:i|y)\w*|atva(?:i|y)\w*|phas gaya)\b|ખોવા|ફસાઈ|ફસાઇ|ફસાયું|અટવા|ગળી ગ|ચોરા|ચોરી|નથી મળ|જડતું નથી/;
const BLOCK_WORD = /\bstop (?:my|the) (?:[a-z]+ )?card\b|\b(?:block|freeze|deactivate|cancel|band|bandh)\b|બ્લોક|બ્લૉક|બંધ/;
const WANTS = /\b(?:how|want|need|please|help|can i|should i|where|kevi rite|kaise|kar(?:vu|avvu|avu|na|vana|ana|o|wana)|my card (?:block|freeze))\b|કેવી રીતે|કઈ રીતે|કરાવ|કરવું|કરવો|કરો|^(?:block|freeze)\b/;
/** Somebody else says the card "will be blocked": that is a threat to check, not a request. */
const TOLD = /\b(?:says?|said|told|tells|message|msg|sms|whatsapp|caller|called|calling|link|will be|will get|going to be|has been|kahe|bole|kidhu)\b|કહે|કહ્યું|મેસેજ|થઈ જશે|થશે/;

/** "How do I block my card?", "my card is lost": the one question where minutes matter. */
export function asksToBlockCard(text: string): boolean {
  const t = normaliseText(text);
  if (!CARD.test(t) || TOLD.test(t)) return false;
  return CARD_GONE.test(t) || (BLOCK_WORD.test(t) && WANTS.test(t));
}

const SIM = /\b(?:sim|network|signal)\b|સિમ|નેટવર્ક|સિગ્નલ/;
const DEAD = /\b(?:stopped|not working|isn't working|dead|gone|disappeared|no (?:network|signal)|bandh? (?:thai|padi|ho) ga\w*|jatu rahyu|nathi (?:aa?vtu|chaltu)|chala gaya)\b|બંધ (?:થઈ|પડી) ગ|જતું રહ્યું|ગયું|નથી (?:આવતું|ચાલતું|પકડ)/;
/** Theirs, now: "network" alone could be a lesson answer. */
const MINE = /\b(?:my|maru|mara|maro|mera|mere) (?:\w+ )?(?:sim|network|signal|phone)\b|માર(?:ું|ા|ો|ી) (?:\S+ )?(?:સિમ|નેટવર્ક|સિગ્નલ|ફોન|મોબાઇલ)/;

/** "My SIM stopped working suddenly": it may be a SIM swap, and then every minute counts. */
export function simIsDead(text: string): boolean {
  const t = normaliseText(text);
  return SIM.test(t) && DEAD.test(t) && MINE.test(t) && !TOLD.test(t) && !IMAGINED_NOW.test(t);
}

const HAPPENED =
  /\bi (?:have |just |already |also |had |think i )*(?:shared|gave|told|sent|paid|clicked|installed|lost|entered|filled|submitted|transferred)\b|\bi've (?:just |already )?(?:shared|given|told|sent|paid|clicked|installed|lost)\b|\bmy (?:money|balance|savings|pension)\b.*\b(?:gone|lost|taken|stolen|cut|debited|deducted)\b|\bfrom my (?:bank )?account\b|(?:આપી|કહી|મોકલી|બતાવી|નાખી|ભરી|શેર કરી) દીધ|મારા (?:ખાતામાંથી|પૈસા)|(?:aapi|kahi|mokli|nakhi|bhari) didh|(?:de|bata|bhej) di(?:ya|ye)\b/;
const HAPPENING = /\b(?:right now|just now|is on the (?:phone|line)|is calling|is asking me|are calling|are asking me)\b|હમણાં|અત્યારે|abhi/;
/** Someone thinking aloud about what could happen. "Not" is left out: "not working" is real. */
const IMAGINED_NOW = /\b(?:if|when|would|will|suppose|imagine|agar)\b|(?:^|\s)(?:જો|જ્યારે)(?=\s|$)/;
const IMAGINED = /\b(?:if|would|will|never|not|don't|didn't|won't|suppose|imagine|example|story|means)\b|(?:^|\s)(?:જો|નહીં|નહિ|ન|ઉદાહરણ)(?=\s|$)|\bagar\b/;

const ASKING_NOW =
  /\b(?:is|are|keeps?|kept) (?:asking|demanding|telling|forcing|pushing|pressuring)\b|\b(?:asked|told) me (?:for|to)\b|\bwants? (?:me to|my)\b|(?:માંગે|માગે|પૂછે|માંગી રહ્યા|માંગી રહ્યો|માંગી રહી) છે|\b(?:maa?n?ge|puche|puchhe) chh?e\b|\bmaa?ng rah[aei]\b/;
const A_STRANGER = /\b(?:someone|somebody|man|woman|person|caller|guy|he|she|they|officer|agent|bank ?wal[ae]|koi|ek bhai|bank|police)\b|કોઈ|એક ભાઈ|એક માણસ|બેંક|પોલીસ/;

/** "Someone is asking for my UPI PIN": it is about them, now, even though it did not say "right now". */
export function isBeingAsked(text: string, lang: SafetyLang, evaluation: Evaluation): boolean {
  if (evaluation.covered.length > 0) return false;
  // "The officer is asking me to tell the OTP" reads like a wrong answer, but nobody answers with "asking me".
  if (evaluation.misconceptions.length > 0 && !/\bask(?:ing|s|ed) me\b/.test(normaliseText(text))) return false;
  const parts = normaliseText(text).split(/[.;!?।]+/).filter((p) => !IMAGINED.test(p));
  return parts.some((p) => ASKING_NOW.test(p) && A_STRANGER.test(p)) && ["high_risk", "suspicious"].includes(analyseSituation(text, lang).level);
}

/** The person is telling us about themselves, now: not an answer about what one should do. */
export function needsSafetyNow(text: string, lang: SafetyLang, evaluation: Evaluation): boolean {
  // Judge each part on its own: "What should I do? I gave him the OTP" is real even next to an "if".
  const parts = normaliseText(text).split(/[,.;!?।]+|\b(?:and|but)\b/).filter((p) => !IMAGINED.test(p));
  if (parts.some((p) => HAPPENED.test(p)) && analyseSituation(text, lang).postIncident) return true;
  if (evaluation.covered.length + evaluation.misconceptions.length > 0) return false;
  return parts.some((p) => HAPPENING.test(p)) && ["high_risk", "suspicious"].includes(analyseSituation(text, lang).level);
}
