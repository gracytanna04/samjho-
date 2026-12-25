// Deterministic multi-turn conversation engine for "Talk to Samjho".
// Pure logic: no React, no network, no randomness. Given the current context
// and what the user said, it returns the next context, what Samjho should say
// (turns) and what the app should record (effects).
// Safety and evaluation decisions come from the fixed rules in
// src/engine/safety.ts and src/engine/evaluate.ts, never from an AI model.

import type { ConceptId } from "@/content/concepts";
import type { ConceptPack } from "@/content/schema";
import { getPack, PACKS } from "@/content/packs";
import { CONVERSATION_STRINGS, type ConvLang } from "@/i18n/conversation";
import { SAFETY_STRINGS } from "@/i18n/safety";
import { detectConcept } from "@/lib/intent";
import { recallPassed, type ExplanationStyle, type Verdict } from "@/lib/progress";
import { redactSecrets } from "@/lib/redact";
import { normaliseText, type Evaluation } from "./evaluate";
import { creditedByModel, gradeAnswer, gradeFollowUpReply, type LlmPointGrade } from "./grader";
import { FOLLOWUP_STRINGS } from "@/i18n/followups";
import { ELDER_STRINGS } from "@/i18n/elder";
import { analyseSituation, raiseWithSignals, type SafetyAssessment } from "./safety";
import type { SignalId, StepId } from "@/i18n/safety";
import { isPlainBankingQuestion, readIntent, type Intent } from "./intent";
import { moneyProblem } from "./moneyProblem";
import { SOURCES, type Source } from "@/content/sources";
import { getScanStrings } from "@/i18n/scan";
import type { Verdict as CheckVerdict } from "./hybrid";
import { withName } from "@/lib/withName";
import { asksToBlockCard, asksWhereToReport } from "./sideQuestion";
import { COMMAND_PHRASE, type UnderstandingHint } from "./hint";
import { askedConcept, asksHowTo, asksWordMeaning, isOnlyTheWord, isWiderQuestion, sameQuestion, topicKey, wantsToUnderstand, type Topic } from "./learner";
import { explainLesson, explainWord, MAX_LESSON_WORDS, wordCount, type Known } from "./explain";

export { MAX_LESSON_WORDS };

export type ConvMode = "idle" | "learning" | "revision" | "safety";
export type LearnStep = "simple" | "analogy" | "story" | "offer_example" | "offer_question" | "teachback" | "done";

export type ConvContext = {
  mode: ConvMode;
  lang: ConvLang;
  conceptId?: ConceptId;
  step?: LearnStep;
  /** How often each topic was explained in this conversation (kept across lessons, in memory only). */
  explained?: Record<string, number>;
  /** The last thing the person asked about, to notice when they ask it again (redacted text). */
  lastAsked?: { topic: string; text: string };
  /** "Say that again" twice in a row: hearing it was not the problem. */
  repeats?: number;
  /** Teach-back attempts in this lesson. */
  attempt: number;
  /** Ideas they have already explained in this lesson: never asked for again. */
  got?: string[];
  /** The question we are waiting for an answer to. */
  question?: { text: string; pointIds?: string[] };
  revisionQueue: ConceptId[];
  /** The current revision concept already failed once (a practice question was asked). */
  revisionFailedOnce?: boolean;
  /** Accumulated (redacted) description in safety mode. */
  safetyText?: string;
  safetyClarifyCount: number;
  /** Everything Samjho said last time, for "repeat". */
  lastSpoken?: string;
  /** What a yes/no answer would confirm. */
  pendingConfirm?: string;
  /** How many times the safety facts were read back in this check. */
  readbackCount?: number;
  /** The explanation style used most recently in this lesson. */
  lastStyle?: ExplanationStyle;
  /** Samjho was unsure and asked one yes/no follow-up; this is what the first answer already covered. */
  /** A message the person just checked and now asks about (redacted text). */
  checked?: CheckedMessage;
  /** The last reply was the AI's own: "yes" or "tell me more" now belongs to that, not to a lesson. */
  chatting?: boolean;
  /** The lesson they left to talk about something else, for "ask me a question". */
  paused?: ConceptId;
  followUp?: { pointId: string; priorCovered: string[]; scope?: string[] };
};

export type CheckedMessage = { text: string; verdict: CheckVerdict };
/** Sentences from the lessons (src/content/facts.ts), or with `ai` a short answer the AI wrote, already checked (aiReply.ts). */
export type FoundAnswer = { text: string; sources: Source[]; ai?: true };

export type Turn = {
  role: "samjho";
  text: string;
  kind: "explanation" | "question" | "feedback" | "safety" | "help" | "confirm";
  level?: LearnStep | "alternative";
  evaluation?: Evaluation;
  safety?: SafetyAssessment;
  /** Where the facts in this turn come from. */
  sources?: Source[];
  /** A safety read-back ("You told me that … Is that right?"): the UI offers Yes / Fix. */
  readback?: boolean;
  /** Written by the AI, not by the lessons: the screen says so. */
  aiWritten?: true;
};

export type Effect =
  | { type: "levelSeen"; conceptId: ConceptId; style: ExplanationStyle }
  | {
      type: "teachBack";
      conceptId: ConceptId;
      verdict: Verdict;
      missingPointIds: string[];
      misconceptionIds: string[];
      lastStyle?: ExplanationStyle;
    }
  | { type: "recall"; conceptId: ConceptId; passed: boolean }
  | { type: "showRuko" }
  /** Signals for on-device learning metrics / study mode (no text is recorded). */
  | { type: "signal"; signal: "dont_understand" | "retry" }
  /** A comfort setting changed by voice ("speak slowly", "bigger text"). */
  | { type: "setting"; change: ComfortChange };

export type ComfortChange = "slower" | "normal_speed" | "bigger" | "smaller" | "bright";

export type Result = { ctx: ConvContext; turns: Turn[]; effects: Effect[];
  /**
   * The person asked or told us something and the fixed rules had no exact answer. When the AI is on, the caller may look
   * for one and call the same function again with `answer`. Without it, the turns here already stand on their own.
   */
  openQuestion?: boolean;
  /** The rules know exactly what was asked and have the answer: there is nothing to ask the AI, so do not wait for it. */
  settled?: boolean;
  /**
   * The rules graded this as an answer and found nothing unsafe. When the AI is on, the caller may ask it what the person
   * meant and call again with `llmGrade` and `reaction`. Without it, the turns here stand.
   */
  gradable?: boolean;
};
export type ConvInput = {
  text: string;
  lowConfidence?: boolean;
  /** Optional language-model hint, used only when the keyword rules find nothing. */
  hint?: UnderstandingHint | null;
  /** Optional language-model opinion on a teach-back answer. It can credit an idea said in other words or raise doubt, never pass an unsafe answer. */
  llmGrade?: LlmPointGrade[] | null;
  /** One warm sentence the AI wrote about what they just said, already checked (aiReply.ts). */
  reaction?: string | null;
  /** An answer found for an open question. */
  answer?: FoundAnswer | null;
};
export type ConvDeps = {
  dueIds: ConceptId[];
  /** What the person has learnt, from the progress saved on this phone. */
  known?: Partial<Record<ConceptId, Known>>;
};

// ---------- Command detection ----------

export type Command =
  | "stop"
  | "dont_understand"
  | "repeat"
  | "example"
  | "story"
  | "ask_question"
  | "revise"
  | "help"
  | "yes"
  | "no";

// Order matters: more specific commands are checked first
// ("samjayu nahi" is "don't understand", not "no").
const COMMANDS: { id: Command; phrases: string[] }[] = [
  { id: "stop", phrases: ["રુકો", "રોકો", "ruko", "stop", "રુકો બટન"] },
  {
    id: "dont_understand",
    phrases: [
      "સમજાયું નહીં", "સમજાયું નહિ", "નથી સમજાયું", "સમજાતું નથી", "ના સમજાયું", "samjayu nahi", "samjayu nai",
      "samjatu nathi", "nathi samjayu", "samajh nahi", "samjha nahi", "don't understand", "do not understand",
      "didn't understand", "didn't get", "not clear", "simpler", "more simply", "સરળ", "saral", "સહેલું",
    ],
  },
  {
    id: "repeat",
    phrases: ["ફરી", "ફરીથી", "fari", "farithi", "pharithi", "phari", "again", "repeat", "say that again", "explain again", "દોહરાવો", "dobara"],
  },
  { id: "example", phrases: ["ઉદાહરણ", "દાખલો", "udaharan", "dakhlo", "example", "for instance"] },
  { id: "story", phrases: ["વાર્તા", "varta", "kahani", "story"] },
  {
    id: "ask_question",
    phrases: [
      "પ્રશ્ન પૂછો", "સવાલ પૂછો", "પ્રશ્ન પૂછ", "સવાલ પૂછ", "પ્રશ્ન કરો", "ask me", "quiz me", "question pucho",
      "prashna pucho", "prashn pucho", "sawal pucho", "saval pucho", "test me",
    ],
  },
  { id: "revise", phrases: ["યાદ કર", "યાદ કરાવો", "revise", "revision", "રિવિઝન", "રીવીઝન", "yaad kar", "yad kar", "review"] },
  { id: "help", phrases: ["શું કરી શકો", "help", "મદદ", "madad", "what can you do", "શું પૂછી શકું"] },
  { id: "yes", phrases: ["હા", "હાં", "ha", "haan", "haa", "yes", "yeah", "ok", "okay", "ચાલો", "chalo", "sure", "બરાબર"] },
  { id: "no", phrases: ["ના", "નહીં", "નહિ", "nahi", "nai", "na", "no", "not now", "પછી"] },
];

const SPLIT = /[\s,.!?।;:"'()[\]{}\-–—…]+/u;

function tokens(text: string): string[] {
  return normaliseText(text).split(SPLIT).filter(Boolean);
}

/** A phrase token matches a user token exactly, or as a prefix when long enough (Gujarati suffixes). */
function tokenMatches(user: string, phrase: string): boolean {
  if (user === phrase) return true;
  return [...phrase].length >= 4 && user.startsWith(phrase);
}

function containsPhrase(userTokens: string[], phrase: string): boolean {
  const p = tokens(phrase);
  if (p.length === 0) return false;
  for (let i = 0; i + p.length <= userTokens.length; i++) {
    if (p.every((pt, j) => tokenMatches(userTokens[i + j], pt))) return true;
  }
  return false;
}

/** Finds the first (most specific) voice command in an utterance, matching whole words only. */
export function detectCommand(text: string): Command | null {
  // "My phone stopped working" tells us something; it is not "stop!".
  const t = tokens(text).filter((w) => !/^stop(?:ped|s|ping)$/.test(w));
  for (const { id, phrases } of COMMANDS) {
    if (phrases.some((p) => containsPhrase(t, p))) return id;
  }
  return null;
}

/** "Stop!" is a command. "He needs my OTP to stop a fraud" is somebody in danger, and must get the warning. */
function saysStop(text: string, lang: ConvLang): boolean {
  if (detectCommand(text) !== "stop" || asksHowTo(text, lang)) return false;
  return tokens(text).length <= 5 || analyseSituation(text, lang).detected.length === 0;
}

/** A command is short. "My bank has no branch near me" has the word "no", but it is talk. */
const COMMAND_WORDS = 5;
const isTalk = (text: string) => tokens(text).length > COMMAND_WORDS;

const LEARN_VERBS = [
  "samjav", "સમજાવ", "explain", "teach", "શીખ", "shikh", "vishe", "વિશે", "એટલે શું", "atle shu", "etle shu",
  "what is", "what's", "શું છે", "shu che", "shu chhe", "kya hai", "batao", "બતાવો",
];

function hasLearnVerb(text: string): boolean {
  const t = normaliseText(text);
  return LEARN_VERBS.some((v) => t.includes(v));
}

const SCAM_WORDS = [
  "fraud", "ફ્રોડ", "ફ્રૉડ", "છેતરપિંડી", "chetarpindi", "શંકા", "શંકાસ્પદ", "shanka", "suspicious", "scam", "સ્કેમ",
  "call aavyo", "call avyo", "ફોન આવ્યો", "કૉલ આવ્યો", "કોલ આવ્યો", "phone aavyo", "someone called", "got a call",
  "message aavyo", "મેસેજ આવ્યો", "got a message",
];

function hasScamWords(text: string): boolean {
  const t = normaliseText(text);
  return SCAM_WORDS.some((w) => t.includes(normaliseText(w)));
}

// ---------- Comfort settings by voice ----------

const COMFORT: { id: ComfortChange; phrases: string[] }[] = [
  { id: "slower", phrases: ["speak slowly", "speak slower", "slow down", "more slowly", "ધીમે બોલો", "ધીમેથી બોલો", "ધીરે બોલો", "dhime bolo", "dhimethi bolo", "bolo dhire", "dhire bolo", "dheere bolo", "bolo dheere", "धीरे बोलो", "आराम से बोलो"] },
  { id: "normal_speed", phrases: ["speak faster", "speak normally", "normal speed", "faster please", "ઝડપથી બોલો", "જલદી બોલો", "સામાન્ય ઝડપ", "jhadap thi bolo", "fast bolo", "तेज़ बोलो", "तेज बोलो"] },
  { id: "bigger", phrases: ["bigger text", "big text", "bigger letters", "big letters", "larger text", "મોટા અક્ષર", "અક્ષર મોટા", "mota akshar", "akshar mota", "bade akshar", "बड़े अक्षर", "अक्षर बड़े"] },
  { id: "smaller", phrases: ["smaller text", "small text", "smaller letters", "નાના અક્ષર", "અક્ષર નાના", "nana akshar", "akshar nana", "छोटे अक्षर"] },
  { id: "bright", phrases: ["bright mode", "bright light", "brighter screen", "તડકા મોડ", "તેજ પ્રકાશ", "tadka mode", "tej prakash"] },
];

export function detectComfortChange(text: string): ComfortChange | null {
  const t = normaliseText(text);
  for (const { id, phrases } of COMFORT) if (phrases.some((p) => t.includes(normaliseText(p)))) return id;
  return null;
}

// ---------- Helpers ----------

const STR = (ctx: ConvContext) => CONVERSATION_STRINGS[ctx.lang];
const pick = <T,>(arr: T[], i: number): T => arr[((i % arr.length) + arr.length) % arr.length];

function finish(ctx: ConvContext, turns: Turn[], effects: Effect[] = []): Result {
  const spoken = turns.map((t) => t.text).join(" ");
  return { ctx: { ...ctx, lastSpoken: spoken || ctx.lastSpoken }, turns, effects };
}

function nonSpaceLength(text: string): number {
  return text.replace(/\s/g, "").length;
}

export function initialContext(lang: ConvLang): ConvContext {
  return { mode: "idle", lang, attempt: 0, revisionQueue: [], safetyClarifyCount: 0 };
}

function idleCtx(ctx: ConvContext): ConvContext {
  return { ...initialContext(ctx.lang), lastSpoken: ctx.lastSpoken, explained: ctx.explained, lastAsked: ctx.lastAsked };
}

const timesExplained = (ctx: ConvContext, topic: Topic) => ctx.explained?.[topicKey(topic)] ?? 0;

/** Remembers that a topic was explained once more, and what was asked. */
function countExplained(ctx: ConvContext, topic: Topic, text?: string): ConvContext {
  const key = topicKey(topic);
  return {
    ...ctx,
    explained: { ...ctx.explained, [key]: timesExplained(ctx, topic) + 1 },
    lastAsked: text ? { topic: key, text } : ctx.lastAsked,
  };
}

/** They asked this before: the same question, or now only the word. */
function asksAgain(ctx: ConvContext, topic: Topic, text: string): boolean {
  if (timesExplained(ctx, topic) === 0) return false;
  return isOnlyTheWord(text) || (ctx.lastAsked?.topic === topicKey(topic) && sameQuestion(ctx.lastAsked.text, text));
}

function helpTurn(ctx: ConvContext): Turn {
  return { role: "samjho", text: STR(ctx).help, kind: "help" };
}

/** What was found for a question. The AI's own words are marked, so the screen can say so. */
function foundTurn(found: FoundAnswer): Turn {
  return { role: "samjho", text: found.text, kind: "explanation", ...(found.ai ? { aiWritten: true } : { sources: found.sources }) };
}

/** The AI's own reply ends the turn: it may have asked something, so nothing is added after it. */
function chat(ctx: ConvContext, found: FoundAnswer): Result {
  return finish({ ...idleCtx(ctx), chatting: true, paused: ctx.paused }, [foundTurn(found)]);
}

/** Input that matches no topic, command or warning sign: say what Samjho knows and point to the bank. */
function outOfScopeTurn(ctx: ConvContext): Turn {
  const topics = (Object.keys(PACKS) as ConceptId[]).map((id) => getPack(id, ctx.lang, { request: false }).title).join(", ");
  return { role: "samjho", text: STR(ctx).outOfScope(topics), kind: "help" };
}

// ---------- Grading ----------

function grade(ctx: ConvContext, text: string, llm?: LlmPointGrade[] | null) {
  const pack = getPack(ctx.conceptId!, ctx.lang);
  return gradeAnswer(text, pack.teachBack.rubric, pack.teachBack.misconceptions, {
    conceptId: ctx.conceptId,
    lang: ctx.lang,
    onlyPointIds: ctx.question?.pointIds,
    llm,
    isFollowUp: Boolean(ctx.followUp),
  });
}

/** Ask the one yes/no follow-up (no progress is recorded yet). */
function askFollowUp(ctx: ConvContext, evaluation: ReturnType<typeof gradeAnswer>): Result {
  const f = FOLLOWUP_STRINGS[ctx.lang];
  const question = f.questions[ctx.conceptId!];
  const next: ConvContext = {
    ...ctx,
    followUp: { pointId: evaluation.followUpPointId!, priorCovered: evaluation.covered.map((p) => p.id), scope: ctx.question?.pointIds },
    question: { text: question, pointIds: [evaluation.followUpPointId!] },
  };
  return finish(next, [{ role: "samjho", text: `${f.intro} ${question}`, kind: "question", level: "teachback" }]);
}

/**
 * The reply to a follow-up. "No" (the safe answer) confirms the idea; "yes" or an
 * unsafe statement fails it; anything unclear does not pass. Returns the merged
 * evaluation of the original answer plus this reply, and a short spoken lead-in.
 */
function resolveFollowUp(ctx: ConvContext, text: string, llm?: LlmPointGrade[] | null): { evaluation: Evaluation; lead: string; restored: ConvContext } {
  const fu = ctx.followUp!;
  const f = FOLLOWUP_STRINGS[ctx.lang];
  const pack = getPack(ctx.conceptId!, ctx.lang);
  const reply = gradeFollowUpReply(text, ctx.conceptId, creditedByModel(text, llm).has(fu.pointId));
  const scope = fu.scope ? pack.teachBack.rubric.filter((p) => fu.scope!.includes(p.id)) : pack.teachBack.rubric;
  const coveredIds = new Set(fu.priorCovered.filter((id) => id !== fu.pointId));
  if (reply === "safe") coveredIds.add(fu.pointId);
  const covered = scope.filter((p) => coveredIds.has(p.id));
  const missing = scope.filter((p) => !coveredIds.has(p.id));
  const required = scope.filter((p) => p.required);
  const allRequired = required.every((p) => coveredIds.has(p.id));
  const misconceptions = reply === "unsafe" ? [{ id: "unsafe-statement", patterns: [], correction: pack.teachBack.rubric.find((p) => p.id === fu.pointId)?.explainIfMissing ?? "" }] : [];
  const verdict: Evaluation["verdict"] = reply === "unsafe" ? "not_yet" : allRequired && covered.length ? "understood" : covered.length ? "partial" : "not_yet";
  const coverage = required.length ? required.filter((p) => coveredIds.has(p.id)).length / required.length : 1;
  const restored: ConvContext = { ...ctx, followUp: undefined, question: { text: pack.teachBack.question, pointIds: fu.scope } };
  return {
    evaluation: { verdict, covered, missing, misconceptions, coverage },
    lead: reply === "safe" ? f.safeReply : reply === "unsure" ? f.unsureReply : "",
    restored,
  };
}

// ---------- Learning ----------

/** A lesson context waiting for the teach-back answer. */
function teachbackCtx(ctx: ConvContext, conceptId: ConceptId, lastStyle: ExplanationStyle): ConvContext {
  const pack = getPack(conceptId, ctx.lang);
  return { ...idleCtx(ctx), mode: "learning", conceptId, step: "teachback", question: { text: pack.teachBack.question }, lastStyle };
}

/**
 * The explanation, then "Want an example?". The check question comes only when the listener asks.
 * Asked again, the explanation gets simpler each time (src/engine/explain.ts), and after the
 * everyday example there is nothing more to offer than the question.
 */
export function startLesson(ctx: ConvContext, conceptId: ConceptId, text?: string, deps?: ConvDeps): Result {
  const s = STR(ctx);
  const topic: Topic = { kind: "lesson", id: conceptId };
  const times = timesExplained(ctx, topic);
  const offerExample = times < 2;
  const offer = offerExample ? s.wantExample : s.readyForQuestion;
  const said = explainLesson({ lang: ctx.lang, id: conceptId, times, text, known: deps?.known?.[conceptId], room: MAX_LESSON_WORDS - wordCount(offer) });
  const next: ConvContext = { ...countExplained(teachbackCtx(ctx, conceptId, said.style), topic, text), step: offerExample ? "offer_example" : "offer_question" };
  return finish(
    next,
    [
      { role: "samjho", text: said.text, kind: "explanation", level: said.style },
      { role: "samjho", text: offer, kind: "confirm" },
    ],
    [{ type: "levelSeen", conceptId, style: said.style }],
  );
}

/** An everyday bank word: no lesson and no quiz, just what it means. */
function sayWord(ctx: ConvContext, text: string): { turn: Turn; ctx: ConvContext } | null {
  const word = asksWordMeaning(text, ctx.lang);
  if (!word) return null;
  const topic: Topic = { kind: "word", id: word };
  const said = explainWord(ctx.lang, word, timesExplained(ctx, topic));
  return said ? { turn: { role: "samjho", text: said, kind: "explanation" }, ctx: countExplained(ctx, topic, text) } : null;
}

/**
 * Says one explanation, then the check question if both fit in about 50 words;
 * otherwise offers the question so the listener isn't given two ideas at once.
 */
function explainThen(ctx: ConvContext, explanation: Turn, effects: Effect[], prefix?: string, intro?: string): Result {
  const s = STR(ctx);
  const ask = questionTurn(ctx, prefix);
  const withIntro: Turn = intro ? { ...explanation, text: `${intro} ${explanation.text}` } : explanation;
  if (wordCount(withIntro.text) + wordCount(ask.text) <= MAX_LESSON_WORDS) {
    return finish({ ...ctx, step: "teachback" }, [withIntro, ask], effects);
  }
  const offer: Turn = { role: "samjho", text: s.readyForQuestion, kind: "confirm" };
  // Drop the short intro ("Listen to a short story.") rather than go over the limit.
  const said = wordCount(withIntro.text) + wordCount(offer.text) <= MAX_LESSON_WORDS ? withIntro : explanation;
  return finish({ ...ctx, step: "offer_question" }, [said, offer], effects);
}

const GO_ON = /^(?:(?:please|then|so|and) )?(?:go (?:on|ahead)|carry on|continue|please|tell me(?: more)?|why not|do tell)(?: (?:then|please|about it|more|it))*$|^(?:તો )?(?:બોલો|કહો|આગળ|ચલાવો|સંભળાવો|જરૂર)(?: (?:ને|બોલો|કહો|વધો))*$|^(?:bolo|kaho|aagal|jarur|zaroor|sambhlavo)(?: (?:ne|na|bolo|kaho|vadho))*$/i;
const KNOW_IT = /\bi (?:already )?(?:know|knew) (?:this|that|it|all)\b|\bi already know\b|(?:મને |તો )(?:બધી |બધું )?(?:ખબર|આવડે) છે|\bmane khabar (?:che|chhe)\b/i;

/** Other ways to say yes or no to an offer: "go on then", "I already know this". */
function offerReply(text: string): Command | null {
  const t = tokens(text).join(" ");
  if (GO_ON.test(t)) return "yes";
  return KNOW_IT.test(t) && !isTalk(text.replace(/\balready\b/i, "")) ? "no" : null;
}

/** Reply to "Want an example?" or "Shall I ask you a question?". Returns null when the reply is an answer. */
function lessonOffer(ctx: ConvContext, said: Command | null, text: string): Result | null {
  const s = STR(ctx);
  const command = said ?? offerReply(text);
  const pack = getPack(ctx.conceptId!, ctx.lang);
  if (ctx.step === "offer_example" && command === "yes") {
    // The example is the second simpler step, so asking once more goes on from there.
    const topic: Topic = { kind: "lesson", id: ctx.conceptId! };
    const next = { ...ctx, lastStyle: "analogy" as const, explained: { ...ctx.explained, [topicKey(topic)]: Math.max(3, timesExplained(ctx, topic)) } };
    return explainThen(
      next,
      { role: "samjho", text: pack.analogy, kind: "explanation", level: "analogy" },
      [{ type: "levelSeen", conceptId: ctx.conceptId!, style: "analogy" }],
      s.teachBackIntro,
      s.analogyIntro,
    );
  }
  if (ctx.step === "offer_example" && command === "no") {
    return finish({ ...ctx, step: "teachback" }, [questionTurn(ctx, s.teachBackIntro)]);
  }
  if (ctx.step === "offer_question" && command === "yes") {
    return finish({ ...ctx, step: "teachback" }, [questionTurn(ctx, s.teachBackIntro)]);
  }
  if (ctx.step === "offer_question" && command === "no") {
    return finish(idleCtx(ctx), [{ role: "samjho", text: s.noAnswer, kind: "help" }]);
  }
  return null;
}

function questionTurn(ctx: ConvContext, prefix?: string): Turn {
  const q = ctx.question?.text ?? "";
  return { role: "samjho", text: prefix ? `${prefix} ${q}` : q, kind: "question", level: "teachback" };
}

/** The next simpler way to say this lesson. `from` is the first step wanted: 1 the plainest words, 2 an everyday example. */
function simplerWay(ctx: ConvContext, conceptId: ConceptId, from: 1 | 2, intro?: string) {
  const topic: Topic = { kind: "lesson", id: conceptId };
  const times = Math.max(from, timesExplained(ctx, topic));
  const said = explainLesson({ lang: ctx.lang, id: conceptId, times, intro });
  return { said, ctx: { ...ctx, explained: { ...ctx.explained, [topicKey(topic)]: times + 1 } } };
}

function learningCommand(ctx: ConvContext, command: Command): Result | null {
  const s = STR(ctx);
  const conceptId = ctx.conceptId!;
  const pack = getPack(conceptId, ctx.lang);
  switch (command) {
    case "stop":
      return finish(ctx, [{ role: "samjho", text: s.stopping, kind: "help" }], [{ type: "showRuko" }]);
    case "story": {
      const next = { ...ctx, lastStyle: "story" as const };
      return explainThen(
        next,
        { role: "samjho", text: pack.story, kind: "explanation", level: "story" },
        [{ type: "levelSeen", conceptId, style: "story" }],
        s.questionAgain,
        s.storyIntro,
      );
    }
    case "example":
    case "dont_understand": {
      const r = command === "example" ? simplerWay(ctx, conceptId, 2, s.exampleIntro) : simplerWay(ctx, conceptId, 1, s.simplerIntro);
      const effects: Effect[] = [{ type: "levelSeen", conceptId, style: r.said.style }];
      if (command === "dont_understand") effects.push({ type: "signal", signal: "dont_understand" });
      return explainThen({ ...r.ctx, lastStyle: r.said.style }, { role: "samjho", text: r.said.text, kind: "explanation", level: r.said.style }, effects, s.questionAgain);
    }
    case "repeat":
      // Once: the same words, they may not have heard. Twice in a row: say it more simply.
      if (ctx.repeats) return learningCommand({ ...ctx, repeats: 0 }, "dont_understand");
      return finish({ ...ctx, repeats: 1 }, [{ role: "samjho", text: ctx.lastSpoken ?? questionTurn(ctx).text, kind: "explanation" }]);
    case "ask_question":
      return finish({ ...ctx, step: "teachback" }, [questionTurn(ctx, ctx.step === "teachback" ? s.questionAgain : s.teachBackIntro)]);
    case "help":
      return finish(ctx, [helpTurn(ctx), questionTurn(ctx, s.askAgainPrompt)]);
    default:
      return null;
  }
}

/** `reacted`: the AI's sentence already said what was good, so only what is missing follows. */
function feedbackText(ctx: ConvContext, evaluation: Evaluation, attempt: number, reacted = false): string {
  const s = STR(ctx);
  const parts: string[] = [];
  if (!reacted) parts.push(evaluation.verdict === "partial" ? pick(s.partialOpeners, attempt) : pick(s.notYetOpeners, attempt));
  if (evaluation.covered.length && !reacted) parts.push(`${s.rightPart} ${evaluation.covered.map((p) => p.label).join(", ")}.`);
  for (const m of evaluation.misconceptions) parts.push(m.correction);
  const missing = evaluation.missing.find((p) => p.required) ?? evaluation.missing[0];
  if (missing) parts.push(missing.explainIfMissing);
  return parts.join(" ");
}

const MAX_LESSON_ATTEMPTS = 4;

/** The AI's sentence about their answer, on its own turn so the screen can say who wrote it. Not used when the rules see it differently. */
function reactionTurn(evaluation: Evaluation, input: Reaction | undefined): Turn | null {
  if (!input?.reaction || evaluation.misconceptions.length > 0) return null;
  const covered = new Set(evaluation.covered.map((p) => p.id));
  const scope = new Set([...evaluation.covered, ...evaluation.missing].map((p) => p.id));
  const agrees = (input.llmGrade ?? []).every((g) => !scope.has(g.pointId) || (g.covered === covered.has(g.pointId) && !g.contradicted));
  return agrees ? { role: "samjho", text: input.reaction, kind: "feedback", aiWritten: true } : null;
}
type Reaction = Pick<ConvInput, "llmGrade" | "reaction">;

/** The next question asks for something they have not said yet. */
function nextRecall(pack: ConceptPack, got: string[], attempt: number) {
  const n = pack.recall.length;
  const inTurn = Array.from({ length: n }, (_, i) => pack.recall[(attempt + i) % n]);
  const needed = pack.teachBack.rubric.filter((p) => p.required && !got.includes(p.id)).map((p) => p.id);
  return inTurn.find((r) => r.rubricPointIds.some((id) => needed.includes(id))) ?? inTurn[0];
}

function answerLesson(ctx: ConvContext, evaluation: Evaluation, lead = "", input?: Reaction): Result {
  if ("needsFollowUp" in evaluation && (evaluation as ReturnType<typeof gradeAnswer>).needsFollowUp && !ctx.followUp) {
    return askFollowUp(ctx, evaluation as ReturnType<typeof gradeAnswer>);
  }
  const s = STR(ctx);
  const conceptId = ctx.conceptId!;
  const pack = getPack(conceptId, ctx.lang);
  const attempt = ctx.attempt;
  const effect: Effect = {
    type: "teachBack",
    conceptId,
    verdict: evaluation.verdict,
    missingPointIds: evaluation.missing.map((p) => p.id),
    misconceptionIds: evaluation.misconceptions.map((m) => m.id),
    lastStyle: ctx.lastStyle,
  };

  const reaction = reactionTurn(evaluation, input);
  const opening = reaction ? [reaction] : [];

  if (evaluation.verdict === "understood") {
    const covered = evaluation.covered.map((p) => p.label).join(", ");
    const praise = reaction ? "" : `${pick(s.praise, attempt)} ${s.coveredIntro} ${covered}. `;
    const text = `${lead ? `${lead} ` : ""}${praise}${s.lessonDone(pack.title)}`;
    return finish({ ...idleCtx(ctx), step: undefined }, [...opening, { role: "samjho", text, kind: "feedback", evaluation }], [effect]);
  }

  const feedback: Turn = { role: "samjho", text: `${lead ? `${lead} ` : ""}${feedbackText(ctx, evaluation, attempt, reaction !== null)}`, kind: "feedback", evaluation };
  if (attempt + 1 >= MAX_LESSON_ATTEMPTS || pack.recall.length === 0) {
    return finish(
      idleCtx(ctx),
      [...opening, feedback, { role: "samjho", text: s.giveUpForNow(pack.title), kind: "feedback" }],
      [effect],
    );
  }
  const got = evaluation.misconceptions.length ? [] : [...new Set([...(ctx.got ?? []), ...evaluation.covered.map((p) => p.id)])];
  const recall = nextRecall(pack, got, attempt);
  const next: ConvContext = { ...ctx, attempt: attempt + 1, got, question: { text: recall.question, pointIds: recall.rubricPointIds } };
  return finish(next, [...opening, feedback, questionTurn(next, s.differentQuestion)], [effect]);
}

/**
 * For the on-screen (typed) lesson: scoring, feedback, the next question, giving up and progress
 * effects are exactly the voice lesson's. No command or topic detection, but the shared intent layer
 * still runs first: an emergency or the person's own question comes back as `aside`, nothing is
 * graded, no try is used up and the same question keeps waiting.
 */
export function answerTeachBack(
  ctx: ConvContext,
  answer: string,
  lastStyle?: ExplanationStyle,
  found?: FoundAnswer | null,
  ai: Reaction = {},
): Result & { aside?: Turn } {
  if (ctx.mode !== "learning" || !ctx.conceptId) return { ctx, turns: [], effects: [] };
  const { text, redacted } = redactSecrets(answer);
  const evaluation = grade({ ...ctx, followUp: undefined }, text);
  const reply = directReply(ctx, text, redacted, readIntent(text, ctx.lang, evaluation), evaluation, found);
  if (reply) return { ctx, turns: [reply.turn], effects: [], aside: reply.turn, openQuestion: reply.openQuestion };
  const withStyle: ConvContext = { ...ctx, lastStyle: lastStyle ?? ctx.lastStyle };
  if (withStyle.followUp) {
    const r = resolveFollowUp(withStyle, text, ai.llmGrade);
    return answerLesson(r.restored, r.evaluation, r.lead, ai);
  }
  return { ...answerLesson(withStyle, grade(withStyle, text, ai.llmGrade), "", ai), ...(evaluation.misconceptions.length ? {} : { gradable: true }) };
}

/**
 * For the typed box on the Check page: a request to block a card or a plain banking question gets its
 * answer there. Null means it is a message or a situation, and the safety check should judge it.
 */
export function answerInsteadOfCheck(text: string, lang: ConvLang, found?: FoundAnswer | null): { turn: Turn; openQuestion: boolean } | null {
  const { text: clean, redacted } = redactSecrets(text);
  const intent = readIntent(clean, lang);
  if (intent !== "block_card" && intent !== "money_problem" && !(intent === "question" && isPlainBankingQuestion(clean, lang))) return null;
  return directReply(initialContext(lang), clean, redacted, intent, undefined, found);
}

/** A lesson context waiting for the teach-back answer (no turns, no effects). */
export function lessonContext(lang: ConvLang, conceptId: ConceptId): ConvContext {
  return teachbackCtx(initialContext(lang), conceptId, "analogy");
}

/** True when the utterance looks like an attempt at an answer rather than a command. */
function looksLikeAnswer(evaluation: Evaluation): boolean {
  return evaluation.covered.length > 0 || evaluation.misconceptions.length > 0;
}

/** Commands that a question can contain by accident ("is there NO limit?", "is it OK to…"). */
const WEAK_COMMANDS: (Command | null)[] = [null, "yes", "no"];

type DirectReply = { turn: Turn; openQuestion: boolean; settled?: boolean; /** The context with the explanation counted. */ ctx?: ConvContext };

/**
 * The one reply to each intent, the same words wherever it was said or typed.
 * Null for "none": the caller grades it, runs the command or checks the situation.
 */
function directReply(
  ctx: ConvContext,
  text: string,
  redacted: boolean,
  intent: Intent,
  evaluation?: Evaluation,
  found?: FoundAnswer | null,
  deps?: ConvDeps,
): DirectReply | null {
  const s = STR(ctx);
  if (intent === "emergency" || intent === "being_asked") {
    const turn = guidanceTurn(ctx, analyseSituation(text, ctx.lang), redacted);
    return { turn: intent === "being_asked" ? { ...turn, text: `${s.neverTell} ${turn.text}` } : turn, openQuestion: false };
  }
  if (intent === "block_card") {
    return { turn: { role: "samjho", text: s.blockCard, kind: "explanation", sources: [SOURCES.rbi, SOURCES.helpline_1930] }, openQuestion: false, settled: true };
  }
  if (intent === "money_problem") {
    const said = { wrong_transfer: s.wrongTransfer, no_cash: s.noCash, failed_payment: s.failedPayment }[moneyProblem(text, ctx.lang)!];
    return { turn: { role: "samjho", text: `${said} ${s.moneyIfCheated}`, kind: "explanation", sources: [SOURCES.rbi, SOURCES.helpline_1930] }, openQuestion: false, settled: true };
  }
  if (intent === "sim_dead") {
    const { steps } = SAFETY_STRINGS[ctx.lang];
    const sim = getPack("sim-swap", ctx.lang);
    return { turn: { role: "samjho", text: `${steps.call_operator} ${sim.facts[2]} ${sim.facts[0]} ${sim.safetyNotes[2]}`, kind: "explanation", sources: [SOURCES.helpline_1930] }, openQuestion: false };
  }
  if (intent !== "question") return null;
  // They believe something wrong: the lesson's correction is the best answer.
  // (Not the general "never do that" line for somebody who only asks why the bank sends an OTP.)
  const wrong = evaluation?.misconceptions.find((m) => m.id !== "unsafe-statement" || !wantsToUnderstand(text, ctx.lang, true));
  if (wrong) return { turn: { role: "samjho", text: wrong.correction, kind: "explanation" }, openQuestion: false };
  if (asksWhereToReport(text)) {
    const steps = SAFETY_STRINGS[ctx.lang].steps;
    const said = `${steps.lost_1930} ${steps.lost_portal} ${steps.call_bank} ${steps.keep_evidence}`;
    return { turn: { role: "samjho", text: said, kind: "explanation", sources: [SOURCES.helpline_1930, SOURCES.cybercrime] }, openQuestion: false };
  }
  const about = askedConcept(text);
  const topic: Topic | null = about && { kind: "lesson", id: about };
  if (found) {
    return { turn: foundTurn(found), openQuestion: false, ctx: topic ? countExplained(ctx, topic, text) : ctx };
  }
  const word = sayWord(ctx, text);
  if (word) return { ...word, openQuestion: false, settled: true };
  if (!about || !topic) return { turn: { role: "samjho", text: s.sideUnknown, kind: "explanation" }, openQuestion: true };
  const again = asksAgain(ctx, topic, text);
  const times = timesExplained(ctx, topic);
  // A new question about the same topic gets the next explanation too, but not "let me say it more simply".
  const intro = s.sideKnown(getPack(about, ctx.lang).title);
  const said = explainLesson({ lang: ctx.lang, id: about, times, text, known: deps?.known?.[about], intro: again ? undefined : intro, room: MAX_LESSON_WORDS - wordCount(intro) });
  return {
    turn: { role: "samjho", text: times === 0 ? `${intro} ${said.text}` : said.text, kind: "explanation", level: said.style },
    openQuestion: !again,
    settled: again,
    ctx: countExplained(ctx, topic, text),
  };
}

/** A sentence that covers nothing of the lesson question may not be an answer at all. The rules grade it; the AI may know better. */
function mayBeTalk(ctx: ConvContext, text: string, evaluation: Evaluation): boolean {
  return !ctx.followUp && !looksLikeAnswer(evaluation) && detectCommand(text) === null && tokens(text).length >= 2;
}

/**
 * Runs before any grading in a lesson or in revision. An emergency leaves the lesson for the
 * safety steps; the person's own question is answered and the waiting question is asked
 * again. Neither records progress or uses up a try. Returns null when it is an answer or a command.
 */
function beforeGrading(ctx: ConvContext, text: string, redacted: boolean, deps: ConvDeps, found?: FoundAnswer | null): Result | null {
  const evaluation = grade({ ...ctx, followUp: undefined }, text);
  const intent = readIntent(text, ctx.lang, evaluation);
  if (intent === "emergency" || intent === "being_asked") {
    return respondSafety({ ...idleCtx(ctx), mode: "safety", safetyText: "", safetyClarifyCount: 0 }, text, redacted);
  }
  // Their SIM just died, or their money went astray: the steps, at once, and no quiz after them.
  if (ctx.mode === "learning" && (intent === "sim_dead" || intent === "money_problem")) {
    const r = respondIdle(idleCtx(ctx), text, redacted, deps);
    return { ...r, ctx: { ...r.ctx, paused: ctx.conceptId } };
  }
  // The word of this lesson again, or the question they asked a moment ago: not an answer to ours.
  const topic: Topic = { kind: "lesson", id: ctx.conceptId! };
  const again = !ctx.followUp && askedConcept(text) === ctx.conceptId && asksAgain(ctx, topic, text) &&
    (evaluation.covered.length === 0 || !isOnlyTheWord(text));
  if (again && ctx.mode === "learning") return { ...startLesson(ctx, ctx.conceptId!, text, deps), settled: true };
  if (!again && !["block_card", "sim_dead", "money_problem"].includes(intent) && !WEAK_COMMANDS.includes(detectCommand(text))) return null;
  // They left the lesson for something else ("I am scared of the ATM"): go with them, do not pull them back to the quiz.
  if (found?.ai && ctx.mode === "learning" && askedConcept(text) !== ctx.conceptId) return chat({ ...ctx, paused: ctx.conceptId }, found);
  const own = again || (found && mayBeTalk(ctx, text, evaluation));
  const reply = directReply(ctx, text, redacted, own ? "question" : intent, again ? undefined : evaluation, found, deps);
  if (!reply) return null;

  const s = STR(ctx);
  const { turn: said, openQuestion, settled } = reply;
  ctx = reply.ctx ?? ctx;
  if (ctx.mode === "learning" && !ctx.followUp) {
    if (ctx.step === "offer_example") {
      return { ...finish(ctx, [said, { role: "samjho", text: `${s.backToLesson} ${s.wantExample}`, kind: "confirm" }]), openQuestion, settled };
    }
    return { ...explainThen(ctx, said, [], s.backToLesson), openQuestion, settled };
  }
  return { ...finish(ctx, [said, { role: "samjho", text: `${s.backToLesson} ${ctx.question?.text ?? ""}`, kind: "question" }]), openQuestion, settled };
}

function respondLearning(ctx: ConvContext, text: string, deps: ConvDeps, input: Reaction): Result {
  const conceptId = ctx.conceptId!;
  const detected = askedConcept(text);
  if (detected && detected !== conceptId && hasLearnVerb(text)) return startLesson(ctx, detected, text, deps);

  if (ctx.followUp) {
    // "No" here is the answer, not a command. Only stop / repeat / don't understand are commands.
    const command = detectCommand(text);
    if (command === "stop" || command === "repeat" || command === "dont_understand") {
      const r = learningCommand({ ...ctx }, command === "dont_understand" ? "repeat" : command);
      if (r) return r;
    }
    const r = resolveFollowUp(ctx, text, input.llmGrade);
    return answerLesson(r.restored, r.evaluation, r.lead, input);
  }
  const offering = ctx.step === "offer_example" || ctx.step === "offer_question";
  const evaluation = grade(ctx, text, input.llmGrade);
  if (!looksLikeAnswer(evaluation) || (offering && evaluation.covered.length === 0 && offerReply(text))) {
    const command = detectCommand(text);
    const offered = lessonOffer(ctx, command, text);
    if (offered) return offered;
    if (command === "revise") return startRevision(ctx, deps.dueIds);
    if (command) {
      const r = learningCommand(ctx, command);
      if (r) return r;
    }
    // No question was asked yet, so there is nothing to mark: they are just talking.
    if (offering) {
      const s = STR(ctx);
      const offer = ctx.step === "offer_example" ? s.wantExample : s.readyForQuestion;
      return { ...finish(ctx, [{ role: "samjho", text: `${s.okay} ${offer}`, kind: "confirm" }]), openQuestion: true };
    }
  }
  return answerLesson(ctx, evaluation, "", input);
}

// ---------- Revision ----------

function askRevision(ctx: ConvContext, intro?: string): Result {
  const s = STR(ctx);
  const conceptId = ctx.revisionQueue[0];
  const pack = getPack(conceptId, ctx.lang);
  const recall = pack.recall[0];
  const next: ConvContext = {
    ...ctx,
    mode: "revision",
    conceptId,
    revisionFailedOnce: false,
    question: { text: recall.question, pointIds: recall.rubricPointIds },
  };
  const turns: Turn[] = [];
  if (intro) turns.push({ role: "samjho", text: intro, kind: "help" });
  turns.push({ role: "samjho", text: s.revisionQuestion(pack.title, recall.question), kind: "question" });
  return finish(next, turns);
}

export function startRevision(ctx: ConvContext, dueIds: ConceptId[]): Result {
  const s = STR(ctx);
  if (dueIds.length === 0) return finish(idleCtx(ctx), [{ role: "samjho", text: s.nothingDue, kind: "help" }]);
  const base: ConvContext = { ...idleCtx(ctx), mode: "revision", revisionQueue: [...dueIds] };
  return askRevision(base, s.revisionIntro(dueIds.length));
}

function advanceRevision(ctx: ConvContext, turns: Turn[], effects: Effect[]): Result {
  const s = STR(ctx);
  const rest = ctx.revisionQueue.slice(1);
  if (rest.length === 0) {
    return finish(idleCtx(ctx), [...turns, { role: "samjho", text: s.revisionDone, kind: "feedback" }], effects);
  }
  const r = askRevision({ ...ctx, revisionQueue: rest });
  return { ...r, turns: [...turns, ...r.turns], effects, ctx: { ...r.ctx, lastSpoken: [...turns, ...r.turns].map((t) => t.text).join(" ") } };
}

function respondRevision(ctx: ConvContext, text: string, input: Reaction): Result {
  const s = STR(ctx);
  const conceptId = ctx.conceptId!;
  const pack = getPack(conceptId, ctx.lang);
  let lead = "";
  let evaluation: Evaluation;
  if (ctx.followUp) {
    const command = detectCommand(text);
    if (command === "stop") return finish(ctx, [{ role: "samjho", text: s.stopping, kind: "help" }], [{ type: "showRuko" }]);
    if (command === "repeat") return finish(ctx, [{ role: "samjho", text: ctx.question?.text ?? "", kind: "question" }]);
    const r = resolveFollowUp(ctx, text, input.llmGrade);
    lead = r.lead;
    evaluation = r.evaluation;
    ctx = { ...r.restored, question: { text: pack.recall[0].question, pointIds: r.restored.question?.pointIds } };
  } else {
    const g = grade(ctx, text, input.llmGrade);
    if (g.needsFollowUp) return askFollowUp(ctx, g);
    evaluation = g;
  }

  if (!lead && !looksLikeAnswer(evaluation)) {
    const command = detectCommand(text);
    if (command === "stop") return finish(ctx, [{ role: "samjho", text: s.stopping, kind: "help" }], [{ type: "showRuko" }]);
    if (command === "repeat" || command === "ask_question") {
      return finish(ctx, [{ role: "samjho", text: ctx.question?.text ?? "", kind: "question" }]);
    }
    if (command === "dont_understand" || command === "example" || command === "story") {
      const simpler = simplerWay(ctx, conceptId, 1);
      const body = command === "story" ? pack.story : command === "example" ? pack.analogy : simpler.said.text;
      return finish(
        command === "dont_understand" ? simpler.ctx : ctx,
        [
          { role: "samjho", text: body, kind: "explanation" },
          { role: "samjho", text: `${s.questionAgain} ${ctx.question?.text ?? ""}`, kind: "question" },
        ],
        command === "dont_understand" ? [{ type: "signal", signal: "dont_understand" }] : [],
      );
    }
  }

  // Only a clean "understood" (no unsafe statement, no misconception) advances the review interval.
  const passed = recallPassed(evaluation as Evaluation & { unsafe?: boolean });
  const reaction = reactionTurn(evaluation, input);
  const opening = reaction ? [reaction] : [];

  if (ctx.revisionFailedOnce) {
    // Practice question after a failed recall: feedback only, no second recall record.
    const fb = `${lead ? `${lead} ` : ""}${passed ? s.practiceFeedbackGood : `${feedbackText(ctx, evaluation, 1)} ${s.practiceFeedbackKeepGoing}`}`;
    return advanceRevision(ctx, [...opening, { role: "samjho", text: fb, kind: "feedback", evaluation }], []);
  }

  if (passed) {
    const turn: Turn = { role: "samjho", text: `${lead ? `${lead} ` : ""}${pick(s.recallPassed, ctx.revisionQueue.length)}`, kind: "feedback", evaluation };
    return advanceRevision(ctx, [...opening, turn], [{ type: "recall", conceptId, passed: true }]);
  }

  const missingText = evaluation.missing.map((p) => p.explainIfMissing).join(" ");
  const practice = pack.recall.length > 1 ? pack.recall[1] : pack.recall[0];
  const next: ConvContext = {
    ...ctx,
    revisionFailedOnce: true,
    question: { text: practice.question, pointIds: practice.rubricPointIds },
  };
  const corrections = evaluation.misconceptions.map((m) => m.correction).join(" ");
  return finish(
    next,
    [
      ...opening,
      { role: "samjho", text: [lead, s.recallFailed, corrections, pack.simple, missingText].filter(Boolean).join(" "), kind: "feedback", evaluation },
      { role: "samjho", text: `${s.practiceQuestion} ${practice.question}`, kind: "question" },
    ],
    [{ type: "recall", conceptId, passed: false }],
  );
}

// ---------- Safety ----------

export function startSafety(ctx: ConvContext): Result {
  const s = SAFETY_STRINGS[ctx.lang];
  const next: ConvContext = { ...idleCtx(ctx), mode: "safety", safetyText: "", safetyClarifyCount: 0 };
  return finish(next, [{ role: "samjho", text: s.clarify.what, kind: "question" }]);
}

function levelWording(ctx: ConvContext, a: SafetyAssessment): string {
  const s = SAFETY_STRINGS[ctx.lang];
  switch (a.level) {
    case "high_risk":
      return s.levelHigh;
    case "suspicious":
      return s.levelSuspicious;
    case "likely_safe":
      return s.levelSafe;
    default:
      return s.levelUnclear;
  }
}

function guidanceTurn(ctx: ConvContext, a: SafetyAssessment, redacted: boolean): Turn {
  const s = STR(ctx);
  // It already happened: comfort and the steps, not a list of what was wrong.
  const parts: string[] = [a.postIncident ? a.whyItMatters : `${s.safetyIntro} ${levelWording(ctx, a)}.`];
  if (redacted) parts.push(s.redactedNote);
  if (a.warningSigns.length && !a.postIncident) parts.push(`${s.safetyWarningsIntro} ${a.warningSigns.slice(0, 2).join(", ")}.`);
  if (a.safeSteps.length) {
    const steps = a.safeSteps.map((step, i) => `${pick(s.ordinals, i)}, ${step}`);
    parts.push(`${s.safetyStepsIntro} ${steps.join(" ")}`);
  }
  const ss = SAFETY_STRINGS[ctx.lang];
  parts.push(`${ss.goldenTitle}: ${a.goldenRules.join(" ")}`);
  parts.push(a.showReporting ? s.reporting : ss.spokenReporting);
  parts.push(s.uncertaintyShort);
  return { role: "samjho", text: parts.join(" "), kind: "safety", safety: a };
}

function safetyGuidance(ctx: ConvContext, a: SafetyAssessment, redacted: boolean): Result {
  return finish(idleCtx(ctx), [guidanceTurn(ctx, a, redacted), { role: "samjho", text: STR(ctx).anythingElse, kind: "help" }]);
}

/** Signals that mean somebody wants a secret: the warning must not wait for "Is that right?". */
const WANTS_SECRET: SignalId[] = ["share_otp", "share_pin", "share_cvv_card", "share_password"];

/**
 * Never guess when money is at stake: before giving guidance, read back the
 * facts Samjho understood and wait for "yes" or a correction. Only facts the
 * fixed rules detected are read back (never the user's raw words or numbers).
 */
function readback(ctx: ConvContext, a: SafetyAssessment, redacted: boolean): Result | null {
  const phrases = SAFETY_STRINGS[ctx.lang].signalReadback ?? {};
  const facts = a.detected.map((id) => phrases[id]).filter((x): x is string => Boolean(x));
  if (facts.length === 0 || (ctx.readbackCount ?? 0) >= 2) return null;
  const s = STR(ctx);
  const unique = Array.from(new Set(facts)).slice(0, 3);
  const next: ConvContext = {
    ...ctx,
    mode: "safety",
    safetyText: a.redactedText,
    pendingConfirm: "safety",
    readbackCount: (ctx.readbackCount ?? 0) + 1,
  };
  const turns: Turn[] = [];
  if (redacted) turns.push({ role: "samjho", text: s.redactedNote, kind: "help" });
  if (!ctx.readbackCount && a.detected.some((d) => WANTS_SECRET.includes(d))) turns.push({ role: "samjho", text: s.neverTell, kind: "help" });
  turns.push({ role: "samjho", text: `${s.readbackIntro} ${unique.join(s.readbackJoin)}. ${s.readbackQuestion}`, kind: "confirm", readback: true });
  return finish(next, turns);
}

/** Replaces the safety description (the "Fix" button) and reads it back again. */
export function correctSafety(ctx: ConvContext, text: string): Result {
  const { text: clean, redacted } = redactSecrets(text.trim());
  const base: ConvContext = { ...ctx, mode: "safety", safetyText: "", pendingConfirm: undefined, readbackCount: 0, safetyClarifyCount: 0 };
  if (nonSpaceLength(clean) < 2) return finish(base, [{ role: "samjho", text: STR(ctx).readbackRetry, kind: "question" }]);
  return respondSafety(base, clean, redacted);
}

function respondSafety(ctx: ConvContext, text: string, redacted: boolean, hinted: SignalId[] = []): Result {
  const s = STR(ctx);
  const command = detectCommand(text);
  if (saysStop(text, ctx.lang)) return finish(ctx, [{ role: "samjho", text: s.stopping, kind: "help" }], [{ type: "showRuko" }]);

  if (ctx.pendingConfirm === "safety") {
    if (command === "yes") {
      const confirmed = raiseWithSignals(analyseSituation(ctx.safetyText ?? "", ctx.lang), hinted, ctx.lang);
      return safetyGuidance({ ...ctx, pendingConfirm: undefined }, confirmed, false);
    }
    if (command === "no") {
      return finish({ ...ctx, safetyText: "", pendingConfirm: undefined, safetyClarifyCount: 0 }, [
        { role: "samjho", text: s.readbackRetry, kind: "question" },
      ]);
    }
    // Anything else is a correction or more detail: add it and read back again.
    ctx = { ...ctx, pendingConfirm: undefined };
  }

  const accumulated = [ctx.safetyText, text].filter(Boolean).join(" ");
  // An optional model hint can only raise the level, never lower it.
  const a = raiseWithSignals(analyseSituation(accumulated, ctx.lang), hinted, ctx.lang);
  // Money already lost or a secret already shared: no read-back, no questions. Recovery steps now.
  if (a.postIncident) return safetyGuidance(ctx, a, redacted || a.redacted);
  if (a.level === "unclear" && ctx.safetyClarifyCount < 2) {
    const q = a.clarifyingQuestions[ctx.safetyClarifyCount] ?? a.clarifyingQuestions[0] ?? "";
    const next: ConvContext = {
      ...ctx,
      mode: "safety",
      safetyText: a.redactedText,
      safetyClarifyCount: ctx.safetyClarifyCount + 1,
    };
    const turns: Turn[] = [];
    if (redacted) turns.push({ role: "samjho", text: s.redactedNote, kind: "help" });
    turns.push({ role: "samjho", text: `${s.safetyClarifyIntro} ${q}`, kind: "question" });
    return finish(next, turns);
  }
  return readback(ctx, a, redacted || a.redacted) ?? safetyGuidance(ctx, a, redacted || a.redacted);
}

/**
 * While Samjho checks a situation they may ask something else ("what is insurance?"). Answer it, then come back to
 * the check exactly where it was. A lost card or a dead SIM cannot wait. Null: it belongs to the check.
 */
function asideInSafety(ctx: ConvContext, text: string, redacted: boolean, deps: ConvDeps, input: ConvInput): Result | null {
  const intent = readIntent(text, ctx.lang);
  const a = analyseSituation(text, ctx.lang);
  if (a.postIncident) return null;
  if (intent === "block_card" || intent === "sim_dead" || asksHowTo(text, ctx.lang)) return respondIdle(idleCtx(ctx), text, redacted, deps, input.answer);
  const warned = (input.hint?.safetySignals.length ?? 0) > 0;
  if (intent !== "question" || a.detected.length > 0 || warned) return null;
  if (!input.answer) return { ...respondSafety(ctx, text, redacted), openQuestion: true };
  return { ctx, turns: [foundTurn(input.answer), { role: "samjho", text: ctx.lastSpoken ?? SAFETY_STRINGS[ctx.lang].clarify.what, kind: "confirm", readback: ctx.pendingConfirm === "safety" }], effects: [] };
}

// ---------- Entry points ----------

export function greet(ctx: ConvContext, opts: { dueIds: ConceptId[]; name?: string }): Result {
  const s = STR(ctx);
  if (opts.dueIds.length > 0) {
    const pack = getPack(opts.dueIds[0], ctx.lang);
    return finish({ ...idleCtx(ctx), pendingConfirm: "revision" }, [
      { role: "samjho", text: withName(s.greetingRevision(pack.title), opts.name), kind: "confirm" },
    ]);
  }
  return finish(idleCtx(ctx), [{ role: "samjho", text: withName(s.greeting, opts.name), kind: "help" }, helpTurn(ctx)]);
}

/** Talk opened from a check: the person wants to ask about the message they just checked. */
export function startFromCheck(ctx: ConvContext, checked: CheckedMessage): Result {
  const next: ConvContext = { ...idleCtx(ctx), checked };
  return finish(next, [{ role: "samjho", text: STR(ctx).aboutChecked(getScanStrings(ctx.lang).verdict[checked.verdict]), kind: "help" }]);
}

const CHECKED_STEPS: Record<CheckVerdict, StepId[]> = {
  stop: ["hang_up", "no_secrets", "call_bank", "report"],
  caution: ["no_secrets", "no_links_apps", "call_bank"],
  cant_tell: ["no_secrets", "call_bank"],
  safe_looking: ["no_secrets", "verify_official"],
};

/** A follow-up about the checked message: the verdict stays what the check said, whatever is asked. */
function respondAboutChecked(ctx: ConvContext, checked: CheckedMessage, found?: FoundAnswer | null): Result {
  const line = getScanStrings(ctx.lang).verdictLine[checked.verdict];
  const steps = CHECKED_STEPS[checked.verdict].map((id) => SAFETY_STRINGS[ctx.lang].steps[id]).join(" ");
  const next: ConvContext = { ...idleCtx(ctx), checked };
  if (found) {
    return finish(next, [
      foundTurn(found),
      { role: "samjho", text: `${STR(ctx).stillChecked} ${line}`, kind: "help" },
    ]);
  }
  return { ...finish(next, [{ role: "samjho", text: `${STR(ctx).stillChecked} ${line} ${steps}`, kind: "explanation" }]), openQuestion: true };
}

function respondIdle(ctx: ConvContext, text: string, redacted: boolean, deps: ConvDeps, found?: FoundAnswer | null): Result {
  const s = STR(ctx);
  const command = detectCommand(text);
  const concept = askedConcept(text);

  if (ctx.pendingConfirm === "revision") {
    if (command === "yes" || command === "revise") return startRevision(ctx, deps.dueIds);
    if (command === "no") return finish(idleCtx(ctx), [{ role: "samjho", text: s.noAnswer, kind: "help" }]);
  }

  if (saysStop(text, ctx.lang) && !asksToBlockCard(text)) return finish(idleCtx(ctx), [{ role: "samjho", text: s.stopping, kind: "help" }], [{ type: "showRuko" }]);
  const intent = readIntent(text, ctx.lang);
  // Money already lost or a secret already shared: recovery steps first, before any other rule. Not for an
  // ordinary slip or a failed payment, unless they came from a message that was just checked.
  const ordinary = intent === "money_problem" && !ctx.checked;
  const a = analyseSituation(text, ctx.lang);
  if (a.postIncident && !ordinary) return safetyGuidance({ ...idleCtx(ctx), mode: "safety" }, a, redacted || a.redacted);
  if (ordinary || intent === "block_card" || intent === "sim_dead" || (intent === "question" && asksWhereToReport(text))) {
    return { ...finish(idleCtx(ctx), [directReply(ctx, text, redacted, intent)!.turn, { role: "samjho", text: s.anythingElse, kind: "help" }]), settled: true };
  }
  const learner = wantsToUnderstand(text, ctx.lang);
  const plain = learner || isPlainBankingQuestion(text, ctx.lang) || asksHowTo(text, ctx.lang);
  const wider = concept !== null && isWiderQuestion(text, concept);
  if (found?.ai && !ctx.checked && wider && plain) return chat(ctx, found);
  if (found && !found.ai && !ctx.checked) {
    return finish(concept ? countExplained(idleCtx(ctx), { kind: "lesson", id: concept }, text) : idleCtx(ctx), [
      foundTurn(found),
      { role: "samjho", text: s.anythingElse, kind: "help" },
    ]);
  }
  const again = concept !== null && asksAgain(ctx, { kind: "lesson", id: concept }, text);
  if (concept && !ctx.checked && again) return { ...startLesson(ctx, concept, text, deps), settled: true };
  const word = ctx.checked ? null : sayWord(ctx, text);
  if (word) return { ...finish(idleCtx(word.ctx), [word.turn, { role: "samjho", text: s.anythingElse, kind: "help" }]), settled: true };
  if (concept && hasLearnVerb(text)) return { ...startLesson(ctx, concept, text, deps), ...(wider && plain ? { openQuestion: true } : { settled: true }) };
  if (command === "revise") return startRevision(ctx, deps.dueIds);

  // Urgency words alone ("today", "આજે") are too common in small talk to start the safety flow.
  const realSignals = a.detected.filter((d) => d !== "urgency_pressure");
  // More about a message that already had warning signs: judge both together.
  const before = ctx.checked && (ctx.checked.verdict === "stop" || ctx.checked.verdict === "caution") ? ctx.checked.text : "";
  if (!plain && ((a.level !== "unclear" && realSignals.length > 0) || (hasScamWords(text) && !ctx.checked))) {
    return respondSafety({ ...idleCtx(ctx), mode: "safety", safetyText: before, safetyClarifyCount: 0 }, text, redacted);
  }
  if (ctx.checked && command !== "repeat") return respondAboutChecked(ctx, ctx.checked, found);
  if (command === "ask_question" && ctx.paused) {
    const back = teachbackCtx(ctx, ctx.paused, "simple");
    return finish(back, [questionTurn(back, s.backToLesson)]);
  }
  if (found?.ai && command !== "repeat") return chat(ctx, found);
  // Only the name of a topic asks for its lesson. In a longer sentence it may be about something else.
  if (concept) return { ...startLesson(ctx, concept, text, deps), openQuestion: !isOnlyTheWord(text) && !/^what(?:'s| is| are)\b/i.test(text.trim()) };
  if (command === "repeat" && ctx.lastSpoken) {
    return finish({ ...idleCtx(ctx), chatting: ctx.chatting, paused: ctx.paused }, [{ role: "samjho", text: ctx.lastSpoken, kind: "explanation" }]);
  }
  if (command && !isTalk(text)) return { ...finish(idleCtx(ctx), [helpTurn(ctx)]), openQuestion: ctx.chatting };
  // Say plainly who can answer. A second time in a row, also say what Samjho does know.
  const turn: Turn = ctx.lastSpoken === s.sideUnknown ? outOfScopeTurn(ctx) : { role: "samjho", text: s.sideUnknown, kind: "help" };
  return { ...finish(idleCtx(ctx), [turn]), openQuestion: true };
}

/**
 * Uses a model hint only where the fixed rules are silent:
 * - a command the keywords missed (only when the model says it IS a command,
 *   so a quiz answer is never swallowed),
 * - in idle mode, a topic to learn or a scam description to check.
 * The safety level always comes from analyseSituation.
 */
function applyHint(ctx: ConvContext, text: string, hint: UnderstandingHint | null | undefined, deps: ConvDeps): Result | null {
  if (!hint || detectCommand(text)) return null;
  if (hint.intent === "command" && hint.command) {
    return respond(ctx, { text: COMMAND_PHRASE[hint.command] }, deps);
  }
  if (ctx.mode !== "idle" || ctx.pendingConfirm || ctx.checked) return null;
  if (["block_card", "sim_dead", "money_problem"].includes(readIntent(text, ctx.lang)) || asksHowTo(text, ctx.lang)) return null;
  if (detectConcept(text).conceptId) return null; // keywords already know the topic
  if (hint.intent === "learn" && hint.conceptId) return startLesson(ctx, hint.conceptId, text, deps);
  if (hint.intent === "revise") return startRevision(ctx, deps.dueIds);
  if (hint.intent === "safety") {
    return respondSafety({ ...idleCtx(ctx), mode: "safety", safetyText: "", safetyClarifyCount: 0 }, text, false);
  }
  return null;
}

/** The main step: what Samjho says and does after the user speaks (or types). */
export function respond(ctx: ConvContext, input: ConvInput, deps: ConvDeps): Result {
  const { text, redacted } = redactSecrets(input.text ?? "");
  if (input.lowConfidence || nonSpaceLength(text) < 2) {
    // Never guess: ask again and keep the context exactly as it was.
    return { ctx, turns: [{ role: "samjho", text: STR(ctx).lowConfidence, kind: "help" }], effects: [{ type: "signal", signal: "retry" }] };
  }
  if (ctx.repeats && detectCommand(text) !== "repeat") ctx = { ...ctx, repeats: undefined };
  const comfort = detectComfortChange(text);
  if (comfort) {
    const e = ELDER_STRINGS[ctx.lang];
    const said = { slower: e.saidSlower, normal_speed: e.saidNormal, bigger: e.saidBigger, smaller: e.saidSmaller, bright: e.saidBright }[comfort];
    const turns: Turn[] = [{ role: "samjho", text: said, kind: "help" }];
    // Nothing else changes: if a question was waiting, ask it again.
    if (ctx.question && ctx.mode !== "idle") turns.push({ role: "samjho", text: ctx.question.text, kind: "question" });
    return finish(ctx, turns, [{ type: "setting", change: comfort }]);
  }
  // A warning sign the AI noticed always comes first. Otherwise its own answer to these words beats its guess at a topic.
  const warned = input.hint?.intent === "safety" && input.hint.safetySignals.length > 0;
  const hinted = input.answer?.ai && ctx.mode === "idle" && !warned ? null : applyHint(ctx, text, input.hint, deps);
  if (hinted) return hinted;
  switch (ctx.mode) {
    case "learning":
    case "revision": {
      const before = beforeGrading(ctx, text, redacted, deps, input.answer);
      if (before) return before;
      const graded = ctx.mode === "learning" ? respondLearning(ctx, text, deps, input) : respondRevision(ctx, text, input);
      const evaluation = graded.turns.find((t) => t.evaluation)?.evaluation;
      const asked = graded.ctx.followUp && !ctx.followUp; // Samjho was unsure and asked its yes/no question
      // A clear yes or no to that question needs nobody's opinion.
      const gradable = asked || (evaluation && !evaluation.misconceptions.length && (!ctx.followUp || gradeFollowUpReply(text, ctx.conceptId) === "unsure"));
      return { ...graded, ...(gradable ? { gradable: true } : {}), ...(evaluation && mayBeTalk(ctx, text, evaluation) ? { openQuestion: true } : {}) };
    }
    case "safety":
      return asideInSafety(ctx, text, redacted, deps, input) ?? respondSafety(ctx, text, redacted, input.hint?.safetySignals ?? []);
    default:
      return respondIdle(ctx, text, redacted, deps, input.answer);
  }
}
