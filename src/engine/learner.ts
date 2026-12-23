// People who want to understand something, in their own words, often with noise around them.
//
// Two jobs, both fixed rules on the phone (no AI, no waiting):
//   1. Is this somebody asking what a bank word means, or somebody in trouble? "Why does the bank send the
//      OTP?" is a lesson. "A man wants my OTP" is not, and it must keep reaching the safety check: whenever
//      another person, a message or a demand is in the sentence, the answer here is no.
//   2. Are they asking the same thing again? Then the last answer did not help, and the next one must be simpler.

import type { ConceptId } from "@/content/concepts";
import type { BankWord } from "@/i18n/basics";
import type { SafetyLang, SignalId } from "@/i18n/safety";
import { detectConcept } from "@/lib/intent";
import { normaliseText } from "./evaluate";
import { analyseSituation } from "./safety";

export type Topic = { kind: "lesson"; id: ConceptId } | { kind: "word"; id: BankWord };
export const topicKey = (t: Topic) => `${t.kind}:${t.id}`;

/** The four lessons that explain one word. People name two of them in one breath. */
const CORE: { id: ConceptId; words: RegExp }[] = [
  { id: "otp", words: /\botp\b|one time password|ઓટીપી|ઓ\.ટી\.પી/g },
  { id: "upi-pin", words: /(?:\bupi\b|યુપીઆઈ|યૂપીઆઈ)(?:\s+(?:pin\b|પિન))?|\bpin\b|પિન/g },
  { id: "cvv", words: /\bcvv\b|સીવીવી|સી\.વી\.વી/g },
  { id: "kyc", words: /\bkyc\b|કેવાયસી|કે\.વાય\.સી/g },
];

/** Short names of the scam lessons, to hear "QR?" as asking about the QR lesson again. */
const SCAM_NAMES: Partial<Record<ConceptId, RegExp>> = {
  "qr-scam": /\bqr\b|\bscanner\b|ક્યુઆર|ક્યૂઆર|કયુઆર|સ્કેનર/,
  "sim-swap": /\b(?:sim swap|sim card|sim|esim|e-sim)\b|સિમ(?: (?:સ્વેપ|કાર્ડ))?/,
  "fake-loan-app": /\bloan(?: app)?\b|લોન(?: ઍપ)?/,
  "upi-collect": /\b(?:upi )?collect(?: request)?\b|(?:યુપીઆઈ )?કલેક્ટ(?: રિક્વેસ્ટ)?/,
  "screen-share": /\bscreen[ -]?shar(?:e|ing)\b|\bany ?desk\b|સ્ક્રીન શેર(?:િંગ)?/,
  "digital-arrest": /\bdigital arrest\b|ડિજિટલ (?:અરેસ્ટ|ધરપકડ)/,
  "fake-customer-care": /\bcustomer care\b|કસ્ટમર કેર/,
};

const WORDS: { id: BankWord; words: RegExp }[] = [
  { id: "ifsc", words: /\bifsc\b|આઈએફએસસી|આઇએફએસસી/ },
  { id: "nominee", words: /\bnomin(?:ee|i)\b|નોમિની/ },
  { id: "passbook", words: /\bpass ?book\b|પાસબુક/ },
  { id: "debit-card", words: /\bdebit card\b|ડેબિટ કાર્ડ/ },
  { id: "credit-card", words: /\bcredit card\b|ક્રેડિટ કાર્ડ/ },
  { id: "netbanking", words: /\b(?:net|internet) ?banking\b|નેટ ?બેંકિંગ/ },
  { id: "fd", words: /\bfd\b|\bfixed deposit\b|એફડી|ફિક્સ ડિપોઝિટ/ },
  { id: "emi", words: /\bemi\b|ઈએમઆઈ|ઇએમઆઇ/ },
  { id: "cheque", words: /\bcheque(?: ?book)?\b|ચેકબુક|ચેક(?!\s*કર)/ },
  { id: "atm", words: /\batm\b|એટીએમ/ },
  { id: "interest", words: /\binterest\b|\bvyaj\b|વ્યાજ/ },
  { id: "balance", words: /\bbalance\b|બેલેન્સ/ },
];

/**
 * Ordinary words that also name a scam lesson: "what is a loan?" is not a question about fake loan apps.
 * The lesson stays the answer when there is no AI, but the AI may have a better one.
 */
const WIDER: Partial<Record<ConceptId, RegExp>> = {
  "fake-loan-app": /\bapps?\b|instant|fake|fraud|scam|ઍપ|એપ|નકલી|ખોટી|છેતર/,
  "sim-swap": /swap|e-?sim|upgrade|fraud|scam|સ્વેપ|સ્વૅપ|અપગ્રેડ|છેતર/,
};
export const isWiderQuestion = (text: string, id: ConceptId): boolean => {
  const own = WIDER[id];
  return own !== undefined && !own.test(normaliseText(text));
};

/** Core lessons named in the text, the most often named first, then the first one said. */
export function coreTopics(text: string): ConceptId[] {
  const t = normaliseText(text);
  return CORE.map(({ id, words }) => ({ id, at: t.search(new RegExp(words.source)), n: t.match(words)?.length ?? 0 }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n || a.at - b.at)
    .map((x) => x.id);
}

/** The lesson the person is asking about. Scam lessons are more specific, so they win. */
export function askedConcept(text: string): ConceptId | null {
  const found = detectConcept(text).conceptId;
  if (!found || !CORE.some((c) => c.id === found)) return found;
  return coreTopics(text)[0] ?? found;
}

/** An everyday bank word with no lesson of its own. */
export function askedWord(text: string): BankWord | null {
  const t = normaliseText(text);
  return WORDS.find((w) => w.words.test(t))?.id ?? null;
}

export function askedTopic(text: string): Topic | null {
  const lesson = askedConcept(text);
  if (lesson) return { kind: "lesson", id: lesson };
  const word = askedWord(text);
  return word && { kind: "word", id: word };
}

// ---------- 1. Asking to understand ----------

/** A question, anywhere in the sentence: noise and other voices often come first. */
const QUESTION =
  "\\?\\s*$|\\b(?:what|why|how|which|who|explain)\\b|\\b(?:is|are|do|does|can) (?:the|it|this|that|i|my|a|an|otp|kyc|cvv|upi|ifsc)\\b|" +
  "\\b(?:shu|su|kem|kyare|kone|kon|kya|kyu|kaise|kevi rite|sha mate|shena mate)\\b|" +
  "શું|શુ(?=\\s|$)|કેમ(?! કે)|ક્યારે(?!ય)|કોણ|કેવી રીતે|કઈ રીતે|શા માટે|શેના માટે|શા(?=\\s)";
/**
 * Softer signs: "KYC means…", "so I enter the PIN to receive money", "…, right?". While a lesson question
 * waits, people answer with these same words, so there only the clear signs count.
 */
const SOFT =
  "\\b(?:when|if|meaning|means?|etle|atle|chh?e ne)\\b|\\b[a-z]+va(?:no|ni|nu)\\s*$|\\bne\\s*$|એટલે|છે ને|ને(?=[\\s,]*$)|વાન(?:ો|ી|ું)(?=\\s*$)";
const CLEARLY_ASKING = new RegExp(QUESTION);
const ASKING = new RegExp(`${QUESTION}|${SOFT}`);
/** Looking for words is not a story about somebody: "what do you call it", "શું કહેવાય". */
const HESITATION = /\b(?:what do you call it|what is it called|how do i say(?: it)?|listen|shu kahevay|sambhlo(?: ne)?)\b|શું કહેવાય|સાંભળો(?: ને)?/g;
/** "Everyone says UPI PIN": nobody in particular, so nobody is asking for it. */
const EVERYONE = /(?:\b(?:everyone|everybody|people|all) says?\b|\bbadha\b[^,.?]*?\bkahe chh?e\b|(?:બધા|લોકો)[^,.?]*?કહે છે)/g;
/** Another person, a message, a demand or a promise is in the story: that is for the safety check. */
const SOMEONE_ELSE =
  /\b(?:someone|somebody|some (?:man|person|guy|one)|a man|a woman|person|stranger|caller|call(?:s|ed|ing)?|he|she|him|her|says?|saying|said|told|manager|officer|police|agent|customer care|message|msg|sms|whatsapp|email|link|click|press|prize|lottery|refund|offer|reward|cashback|gift|job|urgent(?:ly)?|immediately|block(?:ed)?|expire[sd]?|suspend(?:ed)?|install|download|anydesk|buyer|seller)\b|કોઈ(?!ને)|માણસ|ભાઈ|સાહેબ|મેનેજર|અધિકારી|પોલીસ|કહે(?!વાય)|કહ્યું|બોલે|ફોન (?:આવ્યો|પર|કર)|કૉલ|કોલ|મેસેજ|લિંક|ક્લિક|દબાવ|ઇનામ|ઈનામ|લોટરી|રિફંડ|ઑફર|ઓફર|નોકરી|તરત|જલદી|બ્લોક|બ્લૉક|બંધ|ડાઉનલોડ|\b(?:koi|manas|bhai|saheb|kahe|kahyu|bole|kidhu|phone (?:aa?vyo|par|kar\w*)|call|inaam|inam|lottery|tarat|jaldi|bandh?|dabav\w*)\b/;
/** Somebody wants something. Harmless for an IFSC, never for a secret. */
const DEMAND = /\b(?:ask(?:s|ed|ing)?|wants?|needs? my|demand\w*|share|give|tell|send me|read)\b|માંગ|માગ|પૂછે|આપવો|આપવાનો|આપું|આપી|કહું|કહેવો|કહી|શેર|\b(?:ma+n?g\w*|puchh?e|aapv\w*|aapu|aapi|kahu|kahevo|kahi|share)\b/;
const SECRET = /\b(?:otp|pin|cvv|password|passcode)\b|ઓટીપી|પિન|સીવીવી|પાસવર્ડ/;
/** What the safety rules may see in a plain question about a word ("is KYC a yearly fee?"). Anything else is a situation. */
const ONLY_THE_WORD: SignalId[] = ["share_otp", "share_pin", "share_cvv_card", "share_password", "kyc_update", "send_money", "qr_receive", "id_document", "urgency_pressure"];

/** `clearly`: a lesson question is waiting, so a sentence that could be the answer is not taken for a question. */
export function wantsToUnderstand(text: string, lang: SafetyLang, clearly = false): boolean {
  if (text.length > 200) return false;
  const t = normaliseText(text).replace(EVERYONE, " ").replace(HESITATION, " ");
  if (!(clearly ? CLEARLY_ASKING : ASKING).test(t) || SOMEONE_ELSE.test(t) || !askedTopic(text)) return false;
  if (SECRET.test(t) && DEMAND.test(t)) return false;
  const a = analyseSituation(text, lang);
  return !a.postIncident && a.detected.every((d) => ONLY_THE_WORD.includes(d));
}

const HOW_TO =
  /^(?:(?:please |tell me |can you tell me |i want to know )*)(?:how (?:do|can|should|could) (?:i|we)|how to|where (?:do|can) (?:i|we)|can (?:i|we))\b|\b(?:kevi rite|kai rite|kaise)\b|કેવી રીતે|કઈ રીતે/;
/** Paying to get something, or for a stranger's reason, is a situation even when it is asked as "how do I…". */
const PAY_FOR = /\b(?:fees?|charges?|penalty|fine|tax|release|unlock|claim|task|deposit|invest\w*|double|link|request)\b|ફી|દંડ|ટેક્સ|રિક્વેસ્ટ|રોકાણ/;

/** "How do I send money to my son?": they want to do it themselves, and nobody else is in the story. */
export function asksHowTo(text: string, lang: SafetyLang): boolean {
  const t = normaliseText(text);
  if (text.length > 160 || !HOW_TO.test(t) || SOMEONE_ELSE.test(t) || PAY_FOR.test(t) || (SECRET.test(t) && DEMAND.test(t))) return false;
  const a = analyseSituation(text, lang);
  return !a.postIncident && a.detected.every((d) => ONLY_THE_WORD.includes(d));
}

/** Prices, limits and steps are not the meaning of a word, and Samjho must not guess them. */
const NOT_THE_MEANING = /\b(?:rate|rates|limit|charge|charges|how (?:much|many|long|do|to|can)|best|which bank|kevi rite|ketl\w+|kaise)\b|કેટલ|દર(?=\s|$)|કેવી રીતે|કઈ રીતે|લિમિટ|ચાર્જ/;
/** What an everyday bank word means, asked with nobody demanding anything. */
export function asksWordMeaning(text: string, lang: SafetyLang): BankWord | null {
  const word = askedWord(text);
  if (!word || askedConcept(text) || NOT_THE_MEANING.test(normaliseText(text))) return null;
  return isOnlyTheWord(text) || wantsToUnderstand(text, lang, tokens(text).length > 12) ? word : null;
}

/** "I don't know anything about it", "I never heard it". */
export function knowsNothing(text: string): boolean {
  return /\b(?:don't know|do not know|no idea|never heard|khabar nathi|sambhalyu nathi|pata nahi)\b|ખબર નથી|સાંભળ્યું નથી/.test(normaliseText(text)) && !/\bpan\b|પણ/.test(normaliseText(text));
}

/** The two words they think are one: "OTP and UPI PIN are the same thing". */
export function mixesUp(text: string): [ConceptId, ConceptId] | null {
  const both = coreTopics(text);
  return both.length === 2 && /\bsame\b|\bek j\b|\bj chh?e\b|એક જ|સરખ/.test(normaliseText(text)) ? [both[0], both[1]] : null;
}

// ---------- 2. Asking again ----------

const FILLER = new Set(
  ("the a an is it this that what whats what's means mean meaning explain tell me about please again so ok and code number " +
    "aa e etle atle shu su chhe che samjavo samjav vishe ne to pan kaho fari " +
    "આ એ એટલે શું શુ છે સમજાવો વિશે ને તો પણ કહો ફરી ફરીથી મને કોડ નંબર").split(" "),
);
const tokens = (text: string) => normaliseText(text).split(/[\s,.!?।;:"()\-–—…]+/u).filter(Boolean);

/** Just the word, or "OTP means what": nothing else in it to answer. */
export function isOnlyTheWord(text: string): boolean {
  const topic = askedTopic(text);
  if (!topic || tokens(text).length > 7) return false;
  const words = topic.kind === "word" ? WORDS.find((w) => w.id === topic.id)!.words : CORE.find((c) => c.id === topic.id)?.words ?? SCAM_NAMES[topic.id];
  if (!words) return false;
  return tokens(normaliseText(text).replace(new RegExp(words.source, "g"), " ")).every((x) => FILLER.has(x));
}

/** The same question, give or take what the noise changed. */
export function sameQuestion(a: string, b: string): boolean {
  const [x, y] = [new Set(tokens(a)), new Set(tokens(b))];
  const both = [...x].filter((w) => y.has(w)).length;
  return both > 0 && both / Math.min(x.size, y.size) >= 0.7 && both >= 2;
}
