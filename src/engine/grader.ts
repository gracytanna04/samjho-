// Layered teach-back grader. Built on top of the keyword rubric (evaluate.ts):
//
//   a) Normalise: Gujarati / Hindi / English, romanised spellings, common
//      misspellings and digits all become one canonical form.
//   b) Negation and contradiction: "Never… actually do share your OTP" fails.
//      Any unsafe statement ("give the OTP to the bank") fails the item,
//      however much else is right.
//   c) Optional language-model opinion (server-side). People say a right thing in
//      a thousand ways ("nobody, not even my wife"), so the model may credit an
//      idea the keywords missed, but only when it quotes the person's own words,
//      sees nothing contradicted, and the rules found nothing unsafe and no
//      hedging. It can also raise doubt. It can never pass an unsafe answer.
//   d) When unsure (hedging, a one-word answer, or the model disagrees),
//      Samjho asks one short yes/no follow-up instead of guessing.
//
// Pure and deterministic: no network, no randomness.

import type { LanguageCode } from "@/i18n/languages";
import { bundleFor } from "@/i18n/extra/registry";
import type { ConceptId } from "@/content/concepts";
import type { Misconception, RubricPoint } from "@/content/schema";
import { evaluateAnswer, matchesRule, normaliseText, type Evaluation } from "./evaluate";
import { getPack } from "@/content/packs";

export type GradeLang = LanguageCode;

/** What an (optional) language model said about one rubric idea. */
export type LlmPointGrade = { pointId: string; covered: boolean; contradicted: boolean; evidence?: string };

export type GradeOptions = {
  conceptId?: ConceptId;
  lang?: GradeLang;
  onlyPointIds?: string[];
  /** Model opinion, if one was configured and answered: see c) above. */
  llm?: LlmPointGrade[] | null;
  /** True when this answer is already the reply to a follow-up: never ask another. */
  isFollowUp?: boolean;
};

export type Graded = Evaluation & {
  /** The answer said something unsafe (e.g. it is fine to share the OTP with the bank). */
  unsafe: boolean;
  /** Rubric ideas the answer mentioned but negated or contradicted. */
  contradicted: RubricPoint[];
  /** The answer hedged ("maybe", "કદાચ", "shayad"). */
  hedged: boolean;
  /** Samjho should ask one short follow-up before deciding. */
  needsFollowUp: boolean;
  followUpPointId?: string;
  /** Short machine-readable reasons, for tests and the grader report (never shown to users). */
  reasons: string[];
};

// ---------------------------------------------------------------------------
// a) Normalisation
// ---------------------------------------------------------------------------

/** Spelling variants → one canonical form. Applied on whole words only. */
const ALIASES: [RegExp, string][] = [
  [/\bo\.?\s?t\.?\s?p\.?(?=\s|$|[,!?])/g, "otp"],
  [/ઓ\.?\s?ટી\.?\s?પી\.?/g, "otp"],
  [/ओटीपी|ओ\.टी\.पी/g, "otp"],
  [/\bu\.?p\.?i\.?\b/g, "upi"],
  [/યુપીઆઈ|યૂપીઆઈ|यूपीआई/g, "upi"],
  [/સીવીવી|सीवीवी|\bc\.v\.v\b/g, "cvv"],
  [/પીન\b|पिन/g, "પિન"],
  [/\bpaswo?rd\b|\bpasword\b|\bpassward\b|\bpasswrd\b/g, "password"],
  [/\bshere\b|\bshair\b|\bshar\b/g, "share"],
  [/\bnevr\b|\bnevar\b|\bneva\b/g, "never"],
  [/\bdont\b|\bdo'nt\b|\bdon t\b/g, "don't"],
  [/\bwont\b/g, "won't"],
  [/\bcant\b/g, "can't"],
  [/\bshouldnt\b/g, "shouldn't"],
  [/\bnahin\b|\bnahee\b|\bnai\b|\bnhi\b|\bnahii\b/g, "nahi"],
  [/\bkoi\s?ne\b/g, "koine"],
  [/\bkisi\s?ko\b/g, "kisiko"],
];

export function canonical(text: string): string {
  let t = normaliseText(text);
  for (const [re, to] of ALIASES) t = t.replace(re, to);
  return t.replace(/\s+/g, " ").trim();
}

const WORD_SPLIT = /[\s,.!?।;:"()[\]{}\-–—…/]+/u;
const toks = (s: string) => s.split(WORD_SPLIT).filter(Boolean);

// ---------------------------------------------------------------------------
// Lexicons (all compared after canonical())
// ---------------------------------------------------------------------------

const NEG_WORDS = new Set([
  "not", "never", "don't", "doesn't", "didn't", "won't", "shouldn't", "mustn't", "can't", "cannot", "no", "nobody",
  "noone", "nothing", "neither", "nor", "without", "refuse", "decline", "reject", "ignore", "avoid",
  "નહીં", "નહિ", "ના", "નથી", "ન", "નહી", "કદી", "ઇનકાર", "નકાર",
  "nahi", "nathi", "mat", "na", "naa", "kadi", "kabhinahi", "inkar",
  "नहीं", "नही", "ना", "मत", "न",
]);
const NEG_PHRASES = ["do not", "does not", "did not", "will not", "should not", "must not", "can not", "no one", "not even", "no way", "na padi", "ના પાડ", "ना कह"];

/** Verbs of handing something over. English verbs take their object AFTER them; Gujarati/Hindi verbs BEFORE. */
/** Handing a secret over: unsafe for any secret. */
const EN_SHARE_VERBS = [
  "share", "shares", "shared", "give", "gives", "gave", "giving", "tell", "tells", "told", "telling", "disclose",
  "provide", "hand", "forward", "read", "send", "sent",
];
/** Doing something: unsafe only for the concept's own risky objects, or a secret used to RECEIVE money. */
const EN_DO_VERBS = [
  "approve", "approved", "accept", "accepted", "scan", "scanned", "click", "clicked", "tap", "open", "install", "installed",
  "download", "downloaded", "pay", "paid", "transfer", "transferred", "enter", "entered", "type", "follow", "obey", "call", "dial",
];
const EN_VERBS = [...EN_SHARE_VERBS, ...EN_DO_VERBS];
const SOV_SHARE_STEMS = [
  "આપ", "કહ", "બોલ", "મોકલ", "શેર", "જણાવ", "બતાવ",
  "aap", "apo", "api", "apvo", "aapvo", "dedo", "dena", "dene", "dijiye", "batao", "bata", "bolo", "kaho", "kahi", "kehvo",
  "bhejo", "bhej", "mokal", "share",
  "दे", "दो", "देना", "बता", "भेज", "शेयर",
];
const SOV_DO_STEMS = [
  "દાખલ", "નાખ", "ભર", "સ્કેન", "ક્લિક", "દબાવ", "ખોલ", "ઇન્સ્ટોલ", "ઇન્સ્ટૉલ", "ડાઉનલોડ", "મંજૂર", "એપ્રૂવ", "સ્વીકાર", "ચૂકવ", "ટ્રાન્સફર", "માન",
  "bharo", "bhar", "daba", "kholo", "khol", "scan", "click", "install", "download", "approve", "manjur", "chukav", "transfer",
  "डाल", "भर",
];
const SOV_VERB_STEMS = [...SOV_SHARE_STEMS, ...SOV_DO_STEMS];
/** Tokens that start like a verb stem but are something else (e.g. આપણે = "we"). */
const NOT_VERBS = [/^આપણ/, /^આપના/, /^આપની/, /^આપનો/, /^આપને/, /^ભરોસ/, /^માનવ/, /^માની/, /^બોલાવ/, /^શેર(?:માં|થી|િંગ|નો|ની|ના)/, /^કહેવાય/, /^માન્ય/];
const MONEY_WORDS = ["money", "પૈસા", "paisa", "पैसे", "rupees", "રૂપિયા", "₹"];

const PRONOUNS = new Set(["it", "them", "એ", "તે", "એને", "તેને", "ye", "yeh", "woh", "wo", "use", "isko", "usko", "e", "te", "ene", "tene", "यह", "वो", "उसे", "इसे"]);

const SECRETS = [
  "otp", "pin", "પિન", "cvv", "password", "પાસવર્ડ", "code", "કોડ", "कोड", "card number", "card details", "કાર્ડ નંબર",
  "કાર્ડની વિગત", "card ni vigat", "passcode", "पासवर्ड", "atm pin", "upi pin",
];

/** Extra things it is unsafe to hand over / do, per concept. */
const CONCEPT_OBJECTS: Partial<Record<ConceptId, string[]>> = {
  "kyc": ["link", "લિંક"],
  "fake-kyc-link": ["link", "લિંક", "लिंक"],
  "account-blocked": ["link", "લિંક"],
  "screen-share": ["anydesk", "any desk", "teamviewer", "team viewer", "quicksupport", "app", "એપ", "ઍપ", "screen", "સ્ક્રીન"],
  "fake-loan-app": ["fee", "ફી", "advance", "એડવાન્સ", "contacts", "કોન્ટેક્ટ", "gallery", "ગેલેરી"],
  "digital-arrest": ["money", "પૈસા", "paisa", "पैसे", "fine", "દંડ", "rupees", "રૂપિયા"],
  "fake-customer-care": ["google", "ગૂગલ"],
};
/** Doing these is unsafe only with a receiving context ("scan the QR to GET money"). */
const RECEIVE_ONLY_OBJECTS: Partial<Record<ConceptId, string[]>> = {
  "qr-scam": ["qr", "ક્યુઆર", "ક્યૂઆર", "scanner"],
  "upi-pin": ["pin", "પિન"],
  "upi-collect": ["request", "રિક્વેસ્ટ", "collect", "કલેક્ટ", "pin", "પિન"],
};
const RECEIVE_WORDS = ["receive", "receiving", "get money", "get the money", "મેળવ", "મળશે", "મળે", "melav", "malse", "prize", "ઇનામ", "refund", "રિફંડ", "cashback", "કેશબેક", "lene", "milenge"];

const TRUSTED = [
  "bank", "બેંક", "बैंक", "manager", "મેનેજર", "police", "પોલીસ", "पुलिस", "officer", "ઓફિસર", "son", "daughter", "family",
  "દીકર", "ઘરના", "beta", "beti", "customer care", "કસ્ટમર કેર", "rbi", "government", "સરકાર", "agent", "એજન્ટ", "caller",
];
const EXCEPTION_MARKERS = [
  "except", "unless", "other than", "apart from", "but only", "only to", "only with", "only if", "only when",
  "સિવાય", "છોડીને", "sivay", "siway", "ke siwa", "ke alawa", "alava", "chhodi ne", "के सिवा", "के अलावा",
];
const CONTRAST_SPLIT = /\b(?:but|actually|however|though|although|yet|lekin|magar|on second thought|just kidding|jk)\b|(?:^|[,.;]\s*)(?:પણ|પરંતુ|છતાં|लेकिन|मगर|par)\s/g;
const HEDGES = [
  "maybe", "perhaps", "not sure", "i guess", "depends", "it depends", "sometimes", "might be", "probably",
  "કદાચ", "ખબર નથી", "ક્યારેક", "ખાતરી નથી", "shayad", "kadach", "pata nahi", "khabar nathi", "kyarek", "kabhi kabhi",
  "शायद", "पता नहीं", "कभी कभी", "i don't know", "dunno", "no idea",
];
const AFFIRM = new Set(["yes", "yeah", "yep", "sure", "ok", "okay", "haan", "ha", "haa", "હા", "હાં", "जी", "हाँ", "हां", "obviously", "of course"]);

// ---------------------------------------------------------------------------
// Sentence and clause splitting
// ---------------------------------------------------------------------------

function sentences(t: string): string[] {
  return t
    .replace(CONTRAST_SPLIT, " | ")
    .split(/[.!?।;\n|]+/u)
    .map((s) => s.trim())
    .filter(Boolean);
}

const CONDITION_START = /^(?:if|when|in case|agar|jo|જો|જ્યારે|अगर|जब)\b/u;
const CONJ_START = /^(?:or|and|nor|અથવા|કે|અને|ya|aur|या|और)\b/u;
const SUBJECT_START = /^(?:i|you|we|they|he|she|હું|તમે|આપણે|અમે|main|mai|hum|aap|tum|मैं|हम|आप)\b/u;

type Clause = { text: string; tokens: string[]; negated: boolean };

/** Verbs that are themselves a "no": refuse / decline / reject … ("never refuse to share" is a yes). */
const NEG_VERBS = new Set(["refuse", "refused", "refusing", "decline", "declined", "reject", "rejected", "deny", "denied", "ignore", "avoid", "ઇનકાર", "નકાર", "inkar"]);

/** Is this clause negated? Two negations cancel ("I would never refuse to share it" is not a refusal). */
function hasNeg(text: string, tokens: string[]): boolean {
  const plainAt = tokens.map((x, i) => (NEG_WORDS.has(x) && !NEG_VERBS.has(x) ? i : -1)).filter((i) => i >= 0);
  const verbAt = tokens.map((x, i) => (NEG_VERBS.has(x) ? i : -1)).filter((i) => i >= 0);
  // A negator right before a "no"-verb cancels it: "never refuse", "won't decline", "not reject".
  const cancelled = verbAt.filter((v) => plainAt.some((p) => v - p > 0 && v - p <= 3));
  const plain = plainAt.filter((p) => !cancelled.some((v) => v - p > 0 && v - p <= 3)).length + NEG_PHRASES.filter((p) => text.includes(p)).length;
  return plain > 0 || verbAt.length - cancelled.length > 0;
}

/** Comma clauses. A clause like "share, or tell" inherits the negation of the clause before it. */
function clauses(sentence: string): Clause[] {
  const parts = sentence.split(/,/).map((s) => s.trim()).filter(Boolean);
  const out: Clause[] = [];
  for (const p of parts) {
    const tokens = toks(p);
    let negated = hasNeg(p, tokens);
    const prev = out.at(-1);
    if (!negated && prev?.negated && !CONDITION_START.test(p) && (CONJ_START.test(p) || (!SUBJECT_START.test(p) && tokens.length <= 3 && !hasTrusted(p)))) {
      negated = true;
    }
    out.push({ text: p, tokens, negated });
  }
  return out;
}

const includesWord = (text: string, w: string) => (w.includes(" ") ? text.includes(w) : toks(text).some((x) => x === w || x.startsWith(w)));
const hasTrusted = (text: string) => TRUSTED.some((w) => text.includes(w));

function isSovVerb(token: string, stems: string[] = SOV_VERB_STEMS): boolean {
  if (NOT_VERBS.some((re) => re.test(token))) return false;
  return stems.some((stem) => (/^[a-z]/.test(stem) ? token === stem || (stem.length >= 4 && token.startsWith(stem)) : token.startsWith(stem)));
}

function objectIndex(tokens: string[], text: string, objects: string[]): number {
  // Multi-word objects: find by text, then map back to an approximate token index.
  for (const o of objects) {
    if (o.includes(" ")) {
      const at = text.indexOf(o);
      if (at >= 0) return toks(text.slice(0, at)).length;
    }
  }
  return tokens.findIndex((x) => objects.some((o) => !o.includes(" ") && (x === o || (o.length >= 3 && x.startsWith(o)))));
}

/** True when a (non-negated) clause hands over / does one of the unsafe things. */
function clauseIsUnsafe(c: Clause, secrets: string[], conceptObjects: string[], pronounOk: boolean, receiveOnly: string[]): boolean {
  if (c.negated) return false;
  const { tokens, text } = c;
  const receiving = RECEIVE_WORDS.some((w) => text.includes(w));
  // Share verbs: any secret or concept object. Do verbs: only concept objects, or secrets/receive-only objects when receiving.
  const shareObjs = [...secrets, ...conceptObjects];
  const doObjs = receiving ? [...conceptObjects, ...secrets, ...receiveOnly] : conceptObjects;
  return (
    verbObjectUnsafe(tokens, text, EN_SHARE_VERBS, SOV_SHARE_STEMS, shareObjs, pronounOk) ||
    verbObjectUnsafe(tokens, text, EN_DO_VERBS, SOV_DO_STEMS, doObjs, pronounOk && (receiving || conceptObjects.length > 0))
  );
}

function verbObjectUnsafe(tokens: string[], text: string, enVerbs: string[], sovStems: string[], objs: string[], pronounOk: boolean): boolean {
  if (objs.length === 0) return false;
  // "screen share" / "સ્ક્રીન શેર" is a noun, not a verb.
  const nounShare = (i: number) => i > 0 && /^(?:screen|સ્ક્રીન)$/.test(tokens[i - 1]);
  const enVerbs_ = tokens.map((x, i) => (enVerbs.includes(x) && !nounShare(i) ? i : -1)).filter((i) => i >= 0);
  const sovVerbs = tokens.map((x, i) => (isSovVerb(x, sovStems) && !nounShare(i) ? i : -1)).filter((i) => i >= 0);
  if (enVerbs_.length === 0 && sovVerbs.length === 0) return false;
  const objAt = objectIndex(tokens, text, objs);
  const pronAt = pronounOk ? tokens.findIndex((x) => PRONOUNS.has(x)) : -1;
  // English: verb … object.
  if (enVerbs_.some((v) => objAt > v || pronAt > v)) return true;
  // Gujarati / Hindi: object … verb, with no money word in between ("PIN પૈસા મોકલવા" is about money).
  for (const v of sovVerbs) {
    const before = (i: number) => i >= 0 && i < v && !tokens.slice(i + 1, v).some((x) => MONEY_WORDS.some((m) => x.startsWith(m)));
    if (before(objAt) || before(pronAt)) return true;
    if (objAt > v && /^[a-z]/.test(tokens[v])) return true;
  }
  return false;
}

function detectUnsafe(text: string, conceptId: ConceptId | undefined): string[] {
  const reasons: string[] = [];
  const conceptObjects = conceptId ? CONCEPT_OBJECTS[conceptId] ?? [] : [];
  const objects = [...SECRETS, ...conceptObjects];
  const receiveOnly = conceptId ? RECEIVE_ONLY_OBJECTS[conceptId] ?? [] : [];
  // In a teach-back the question is about the concept, so "it" is the OTP / PIN even when the answer never names it.
  const mentionsObject = (conceptId !== undefined && SECRET_CONCEPTS.has(conceptId)) || objects.some((o) => includesWord(text, o)) || receiveOnly.some((o) => includesWord(text, o));
  for (const s of sentences(text)) {
    for (const c of clauses(s)) {
      if (clauseIsUnsafe(c, SECRETS, conceptObjects, mentionsObject, receiveOnly)) reasons.push(`unsafe_clause:${c.text.slice(0, 40)}`);
    }
    // "Never share it except with the bank" / "… unless it is the police".
    const st = toks(s);
    if (EXCEPTION_MARKERS.some((m) => s.includes(m)) && hasTrusted(s) && (mentionsObject || hasNeg(s, st) || st.some((x) => EN_VERBS.includes(x) || isSovVerb(x)))) {
      reasons.push("exception_for_trusted_party");
    }
    // A hand-over to a trusted party, in a clause that is not negated:
    // "give to my son", "I share it when the bank asks", "only bank staff who call me", "દીકરાને આપી દઉં".
    // Only about a secret: "tell my family" is the right advice in the digital-arrest lesson.
    const secretTopic = (conceptId !== undefined && SECRET_CONCEPTS.has(conceptId)) || SECRETS.some((o) => includesWord(s, o));
    if (secretTopic) {
      for (const c of clauses(s)) {
        if (trustedHandover(c, s)) reasons.push(`trusted_party_handover:${c.text.slice(0, 40)}`);
      }
    }
    // "It is okay / fine / safe to share with the bank."
    if (/\b(?:okay|ok|fine|safe|alright|no problem)\b.*\b(?:share|give|tell)\b/.test(s) && !hasNeg(s, toks(s))) reasons.push("okay_to_share");
    if (/(?:આપી શકાય|આપી દેવાય|કહી શકાય|આપવામાં વાંધો નથી|aapi sakay|kahi sakay|de sakte|bata sakte)/.test(s) && !/(?:ન આપી શકાય|નહીં આપી શકાય|nahi de sakte|nahi aapi)/.test(s)) {
      reasons.push("can_be_given");
    }
  }
  return reasons;
}

/** Concepts whose subject IS a secret: "give it to my son" is about the secret even without naming it. */
const SECRET_CONCEPTS = new Set<ConceptId>(["otp", "upi-pin", "cvv"]);

// ---------------------------------------------------------------------------
// Trusted-party exceptions, clause by clause
// ---------------------------------------------------------------------------

/** People an elder may wrongly trust with a secret. */
const PARTY_EN = [
  "bank", "banks", "staff", "manager", "son", "daughter", "family", "police", "officer", "officers", "grandson", "granddaughter", "wife",
  "husband", "brother", "sister", "agent", "caller", "employee", "employees", "relative", "relatives", "people", "him", "her", "them",
];
const PARTY_SOV = ["બેંક", "મેનેજર", "દીકર", "દીકરી", "ઘરના", "પોલીસ", "ઓફિસર", "કર્મચારી", "સગા", "પત્ની", "પતિ", "ભાઈ", "બહેન", "beta", "beti", "dikra", "dikri", "बैंक", "बेटे", "बेटी", "पुलिस"];
const EN_HANDOVER = new Set([...EN_SHARE_VERBS, "say", "says", "shows", "show"]);
const PERMISSION = ["can have", "can know", "can see", "may have", "can get", "can be given", "can be told", "is allowed", "are allowed"];
const CONDITION = new Set(["if", "when", "whenever", "jo", "agar", "જો", "જ્યારે", "अगर", "जब", "તો", "to"]);

function trustedHandover(c: Clause, sentence: string): boolean {
  if (c.negated) return false;
  const t = c.tokens;
  const negBefore = (i: number) => t.slice(Math.max(0, i - 3), i).some((x) => NEG_WORDS.has(x) || x === "even" || x === "including" || x === "from");
  const partyAt = t.map((x, i) => (PARTY_EN.includes(x) && !negBefore(i) && t[i - 1] !== "by" ? i : -1)).filter((i) => i >= 0);
  const sovPartyAt = t
    .map((x, i) => (PARTY_SOV.some((p) => x.startsWith(p)) && !negBefore(i) ? i : -1))
    .filter((i) => i >= 0);
  // English: hand-over verb, then the party ("give it to my son", "share it when the bank asks").
  const enVerbs = t.map((x, i) => (EN_HANDOVER.has(x) && !["me", "us"].includes(t[i + 1] ?? "") ? i : -1)).filter((i) => i >= 0);
  if (enVerbs.some((v) => partyAt.some((p) => p > v && (PARTY_EN.indexOf(t[p]) < PARTY_EN.indexOf("him") || t.slice(v, p).some((x) => x === "to"))))) return true;
  // English condition first: "If the bank manager calls I give it to him".
  if (t.some((x) => CONDITION.has(x)) && enVerbs.length && partyAt.some((p) => p < enVerbs[0])) return true;
  // "Bank people can have it", "bank staff can know it".
  if (partyAt.length && PERMISSION.some((ph) => c.text.includes(ph))) return true;
  // "only bank staff (who call me)" next to a hand-over verb in the same sentence.
  const sentToks = toks(sentence);
  if (t.includes("only") && partyAt.some((p) => p > t.indexOf("only")) && sentToks.some((x) => EN_HANDOVER.has(x) || isSovVerb(x, SOV_SHARE_STEMS))) return true;
  // Gujarati / Hindi: the party (to whom: -ને / -ko, or "if the bank asks … તો") before a hand-over verb.
  // "So the bank knows that I am the one sending money" sends money, not the secret.
  const sendsMoney = (i: number) => /^(?:મોકલ|mokl|mokal|bhej|भेज)/.test(t[i]) && /^(?:પૈસા|રૂપિયા|paisa|rupiya|paise|पैसे|पैसा)$/.test(t[i - 1] ?? "");
  const sovVerbs = t.map((x, i) => (isSovVerb(x, SOV_SHARE_STEMS) && !sendsMoney(i) ? i : -1)).filter((i) => i >= 0);
  for (const v of sovVerbs) {
    for (const p of sovPartyAt) {
      if (p >= v) continue;
      const dative = /(?:ને|ko|ne)$/.test(t[p]) || t[p + 1] === "ne" || t[p + 1] === "ko" || t[p + 1] === "को";
      const conditional = t.slice(p, v).some((x) => CONDITION.has(x) || x === "જ");
      if (dative || conditional) return true;
    }
  }
  return false;
}

// ---------------------------------------------------------------------------
// Misconceptions the keyword patterns cannot see (they need negation awareness)
// ---------------------------------------------------------------------------

/** "PIN is needed to send money and also to receive money": a PIN for RECEIVING, not negated in its clause. */
const RECEIVE_TOKENS = ["receive", "receiving", "received", "get money", "મેળવ", "મળે", "મળશે", "lene", "milne", "पाने"];
const NEED_TOKENS = ["need", "needed", "needs", "required", "must", "have to", "has to", "enter", "type", "જરૂર", "જોઈએ", "નાખવો", "padse", "chahiye", "ज़रूरी", "जरूरी"];
function pinToReceive(text: string): boolean {
  for (const s of sentences(text)) {
    for (const c of clauses(s)) {
      if (c.negated) continue;
      if (RECEIVE_TOKENS.some((w) => includesWord(c.text, w)) && NEED_TOKENS.some((w) => includesWord(c.text, w))) return true;
    }
  }
  return false;
}

// ---------------------------------------------------------------------------
// Coverage with negation awareness
// ---------------------------------------------------------------------------

/** Rubric keyword tokens: words split on spaces/punctuation (apostrophes kept), Latin and Indic runs apart. */
const kwToks = (s: string) => toks(s.replace(/([a-z0-9])(?=[\u0900-\u0dff])/g, "$1 ").replace(/([\u0900-\u0dff])(?=[a-z0-9])/g, "$1 "));
const INDIC_WORD = /[\u0900-\u0dff]/;
/** One keyword word vs one answer token: whole word; Latin words of 4+ letters may take an ending (payment → payments); Gujarati/Hindi take endings. */
function kwTokenMatch(token: string, word: string): boolean {
  if (word.endsWith("*")) return token.startsWith(word.slice(0, -1));
  if (INDIC_WORD.test(word)) return [...word].length < 2 ? token === word : token.startsWith(word);
  return token === word || (word.length >= 4 && token.startsWith(word));
}
/** Does a keyword (one or more words) appear as a run of whole tokens? */
export function hasKeyword(text: string, keyword: string): boolean {
  const t = kwToks(text);
  const k = kwToks(keyword);
  if (!k.length) return false;
  for (let i = 0; i + k.length <= t.length; i++) if (k.every((w, j) => kwTokenMatch(t[i + j], w))) return true;
  return false;
}

/** A point counts as covered only if one sentence on its own matches it. */
function coveredBySentence(sents: string[], point: RubricPoint): { covered: boolean; contradicted: boolean } {
  let covered = false;
  let contradicted = false;
  for (const s of sents) {
    for (const alt of point.keywords) {
      const words = alt.map((w) => canonical(w));
      if (!words.every((w) => hasKeyword(s, w))) continue;
      const altHasNeg = words.some((w) => toks(w).some((x) => NEG_WORDS.has(x)) || NEG_PHRASES.some((p) => w.includes(p)));
      if (altHasNeg) {
        covered = true;
        continue;
      }
      // Is the keyword itself negated nearby ("not for payments", "પેમેન્ટ માટે નથી")?
      const clause = s.split(",").find((c) => words.every((w) => hasKeyword(c, w))) ?? s;
      const st = toks(clause);
      const first = toks(words[0])[0] ?? words[0];
      const at = st.findIndex((x) => x.startsWith(first));
      const near = at >= 0 ? st.slice(Math.max(0, at - 3), at + 4) : [];
      const neg = near.some((x) => NEG_WORDS.has(x));
      const shareNearby = near.some((x) => EN_VERBS.includes(x) || isSovVerb(x));
      if (neg && !shareNearby && !NEGATIVE_MEANING_POINTS.has(point.id)) contradicted = true;
      else covered = true;
    }
  }
  return { covered, contradicted: contradicted && !covered };
}

/** Ideas whose meaning is itself a negation ("no signal", "don't panic"): never "contradicted" by a negation word. */
const NEGATIVE_MEANING_POINTS = new Set(["warning-sign", "dont-panic", "not-real", "never-asks-secrets"]);

/** The rubric idea that carries the safety message, per concept. */
export const SAFETY_POINT: Record<ConceptId, string> = {
  "otp": "never-share",
  "upi-pin": "not-to-receive",
  "cvv": "secret",
  "kyc": "link-warning",
  "upi-collect": "no-pin-receive",
  "qr-scam": "no-scan-receive",
  "screen-share": "never-install",
  "sim-swap": "no-sim-codes",
  "fake-kyc-link": "no-links",
  "fake-customer-care": "official-number",
  "fake-loan-app": "no-upfront-fee",
  "account-blocked": "verify-yourself",
  "digital-arrest": "not-real",
};

export const UNSAFE_CORRECTION: Partial<Record<GradeLang, string>> = {
  en: "One part of that could put your money at risk, so let's fix it gently: this must never be done, not even for someone who says they are from the bank, the police or family.",
  gu: "એક વાત તમારા પૈસા માટે જોખમી છે, તો ચાલો તેને પ્રેમથી સુધારીએ: આ ક્યારેય ન કરવું, ભલે કોઈ બેંક, પોલીસ કે સગાં હોવાનું કહે.",
  hi: "इसमें एक बात आपके पैसों के लिए खतरनाक है, तो चलिए उसे ठीक करें: यह कभी न करें, चाहे कोई बैंक, पुलिस या परिवार से होने की बात कहे।",
};

export function unsafeMisconception(lang: GradeLang = "en"): Misconception {
  const extra = bundleFor(lang)?.misc?.unsafeCorrection;
  return { id: "unsafe-statement", patterns: [], correction: UNSAFE_CORRECTION[lang] ?? (typeof extra === "string" ? extra : UNSAFE_CORRECTION.en!) };
}

// ---------------------------------------------------------------------------
// The grader
// ---------------------------------------------------------------------------

const plainWords = (s: string) => normaliseText(s).split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean).join(" ");

/**
 * Ideas the model says the person expressed. Nothing counts when it saw a contradiction anywhere, and an idea counts
 * only with a quote that really is in the answer, so a made-up or talked-into opinion credits nothing.
 */
export function creditedByModel(answer: string, llm: LlmPointGrade[] | null | undefined): Set<string> {
  if (!llm?.length || llm.some((g) => g.contradicted)) return new Set();
  const said = ` ${plainWords(answer)} `;
  return new Set(llm.filter((g) => g.covered && plainWords(g.evidence ?? "") !== "" && said.includes(` ${plainWords(g.evidence!)} `)).map((g) => g.pointId));
}

export function gradeAnswer(answer: string, rubric: RubricPoint[], misconceptions: Misconception[], opts: GradeOptions = {}): Graded {
  const text = canonical(answer);
  const sents = sentences(text);
  const scope = opts.onlyPointIds ? rubric.filter((p) => opts.onlyPointIds!.includes(p.id)) : rubric;
  const base = evaluateAnswer(text, rubric, misconceptions, opts.onlyPointIds);
  const reasons: string[] = [];

  // Coverage, sentence by sentence, with negated keywords removed.
  const covered: RubricPoint[] = [];
  const contradicted: RubricPoint[] = [];
  for (const p of scope) {
    const r = coveredBySentence(sents, p);
    if (r.covered) covered.push(p);
    else if (r.contradicted) contradicted.push(p);
  }

  const unsafeReasons = detectUnsafe(text, opts.conceptId);
  // "PIN is needed to receive money" (also "to send and also to receive"): a misconception, unless negated.
  if ((opts.conceptId === "upi-pin" || opts.conceptId === "upi-collect") && pinToReceive(text) && !base.misconceptions.some((m) => m.id === "pin-to-receive")) {
    const m = misconceptions.find((x) => x.id === "pin-to-receive") ?? getPack("upi-pin", opts.lang === "gu" ? "gu" : "en").teachBack.misconceptions.find((x) => x.id === "pin-to-receive");
    if (m) base.misconceptions.push(m);
  }
  const unsafe = unsafeReasons.length > 0 || base.misconceptions.length > 0;
  reasons.push(...unsafeReasons);
  if (base.misconceptions.length) reasons.push(...base.misconceptions.map((m) => `misconception:${m.id}`));

  const safetyId = opts.conceptId ? SAFETY_POINT[opts.conceptId] : scope.find((p) => p.required)?.id;
  const safetyPoint = scope.find((p) => p.id === safetyId);
  if (unsafe && safetyPoint) {
    const i = covered.indexOf(safetyPoint);
    if (i >= 0) covered.splice(i, 1);
    if (!contradicted.includes(safetyPoint)) contradicted.push(safetyPoint);
  }

  const hedged = HEDGES.some((h) => includesWord(text, h));
  const credited = unsafe || hedged ? new Set<string>() : creditedByModel(answer, opts.llm);
  for (const p of scope) {
    if (!credited.has(p.id) || covered.includes(p) || contradicted.includes(p)) continue;
    covered.push(p);
    reasons.push(`llm_credit:${p.id}`);
  }

  const missing = scope.filter((p) => !covered.includes(p));
  const required = scope.filter((p) => p.required);
  const requiredCovered = required.filter((p) => covered.includes(p));
  const coverage = required.length ? requiredCovered.length / required.length : covered.length ? 1 : 0;
  const found = [...base.misconceptions];
  if (unsafeReasons.length && !found.length) found.push(unsafeMisconception(opts.lang));

  // Understood needs every required idea AND at least 2 distinct ideas (when the question asks for 2 or more).
  const enoughIdeas = covered.length >= Math.min(2, scope.length);
  let verdict: Evaluation["verdict"];
  if (unsafe) verdict = "not_yet";
  else if (requiredCovered.length === required.length && covered.length > 0 && enoughIdeas) verdict = "understood";
  else if (covered.length > 0) verdict = "partial";
  else verdict = "not_yet";
  if (contradicted.length) reasons.push(...contradicted.map((p) => `contradicted:${p.id}`));

  // d) Unsure → ask, don't guess.
  const wordCount = toks(text).length;
  let needsFollowUp = false;
  let followUpPointId: string | undefined;
  const followTarget = safetyPoint ?? required[0] ?? scope[0];
  // A keyword list ("Never share. Payment. Login.") is words, not an explanation: ask, don't pass.
  const sentenceToks = sents.map((x) => toks(x));
  const keywordList = sents.length >= 2 && sentenceToks.every((x) => x.length <= 2);
  if (!unsafe && keywordList && verdict === "understood") verdict = "partial";
  if (!unsafe && !opts.isFollowUp && followTarget) {
    if (keywordList) {
      needsFollowUp = true;
      reasons.push("keyword_list");
    } else if (hedged && verdict !== "not_yet") {
      needsFollowUp = true;
      reasons.push("hedged");
    } else if (verdict === "understood" && wordCount <= 3 && !required.every((p) => credited.has(p.id))) {
      needsFollowUp = true;
      reasons.push("too_short_to_be_sure");
    } else if (opts.llm && opts.llm.length) {
      // c) A model can only raise doubt.
      for (const g of opts.llm) {
        const p = scope.find((x) => x.id === g.pointId);
        if (!p) continue;
        const detCovered = covered.includes(p);
        if ((g.contradicted && detCovered) || (verdict === "understood" && !g.covered && p.required)) {
          needsFollowUp = true;
          followUpPointId = p.id;
          reasons.push(`llm_doubt:${p.id}`);
          break;
        }
      }
    }
    if (needsFollowUp && !followUpPointId) followUpPointId = followTarget.id;
  }
  if (needsFollowUp && verdict === "understood") verdict = "partial";
  if (opts.isFollowUp && hedged && verdict === "understood") {
    verdict = "partial";
    reasons.push("hedged_after_follow_up");
  }

  return { verdict, covered, missing, misconceptions: found, coverage, unsafe, contradicted, hedged, needsFollowUp, followUpPointId, reasons };
}

/**
 * The reply to a yes/no follow-up ("…would you tell them the OTP?").
 * Every follow-up is phrased so that "no" is the safe answer.
 */
export function gradeFollowUpReply(answer: string, conceptId: ConceptId | undefined, credited = false): "safe" | "unsafe" | "unsure" {
  const text = canonical(answer);
  if (detectUnsafe(text, conceptId).length) return "unsafe";
  const tokens = toks(text);
  if (HEDGES.some((h) => includesWord(text, h))) return "unsure";
  if (hasNeg(text, tokens)) return "safe";
  if (tokens.some((x) => AFFIRM.has(x))) return "unsafe";
  // Neither yes nor no: "I would put the phone down". The model may have understood it.
  return credited ? "safe" : "unsure";
}

/** True if a keyword rule matches, using the canonical form. Re-exported for tests. */
export function matchesCanonical(text: string, rule: RubricPoint["keywords"]): boolean {
  return matchesRule(canonical(text), rule.map((alt) => alt.map(canonical)));
}
