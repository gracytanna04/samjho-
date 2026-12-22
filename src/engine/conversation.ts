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
import { gradeAnswer, gradeFollowUpReply, type LlmPointGrade } from "./grader";
import { FOLLOWUP_STRINGS } from "@/i18n/followups";
import { ELDER_STRINGS } from "@/i18n/elder";
import { analyseSituation, raiseWithSignals, type SafetyAssessment } from "./safety";
import type { SignalId, StepId } from "@/i18n/safety";
import { isPlainBankingQuestion, readIntent, type Intent } from "./intent";
import { SOURCES, type Source } from "@/content/sources";
import { getScanStrings } from "@/i18n/scan";
import type { Verdict as CheckVerdict } from "./hybrid";
import { asksToBlockCard, asksWhereToReport } from "./sideQuestion";
import { COMMAND_PHRASE, type UnderstandingHint } from "./hint";

export type ConvMode = "idle" | "learning" | "revision" | "safety";
export type LearnStep = "simple" | "analogy" | "story" | "offer_example" | "offer_question" | "teachback" | "done";

export type ConvContext = {
  mode: ConvMode;
  lang: ConvLang;
  conceptId?: ConceptId;
  step?: LearnStep;
  /** Which alternative explanation to use next. */
  altIndex: number;
  /** Teach-back attempts in this lesson. */
  attempt: number;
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
  followUp?: { pointId: string; priorCovered: string[]; scope?: string[] };
};

export type CheckedMessage = { text: string; verdict: CheckVerdict };
/** Sentences from the lessons that answer a question (src/content/facts.ts), chosen by the AI when it is on. */
export type FoundAnswer = { text: string; sources: Source[] };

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
   * The person asked something and the fixed rules had no exact answer. When the AI is on, the caller may look
   * for one and call the same function again with `answer`. Without it, the turns here already stand on their own.
   */
  openQuestion?: boolean;
};
export type ConvInput = {
  text: string;
  lowConfidence?: boolean;
  /** Optional language-model hint, used only when the keyword rules find nothing. */
  hint?: UnderstandingHint | null;
  /** Optional language-model opinion on a teach-back answer. It can only make Samjho ask a follow-up. */
  llmGrade?: LlmPointGrade[] | null;
  /** An answer found for an open question. */
  answer?: FoundAnswer | null;
};
export type ConvDeps = { dueIds: ConceptId[] };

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
  const t = tokens(text);
  for (const { id, phrases } of COMMANDS) {
    if (phrases.some((p) => containsPhrase(t, p))) return id;
  }
  return null;
}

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
  return { mode: "idle", lang, altIndex: 0, attempt: 0, revisionQueue: [], safetyClarifyCount: 0 };
}

function idleCtx(ctx: ConvContext): ConvContext {
  return { ...initialContext(ctx.lang), lastSpoken: ctx.lastSpoken };
}

function helpTurn(ctx: ConvContext): Turn {
  return { role: "samjho", text: STR(ctx).help, kind: "help" };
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
function resolveFollowUp(ctx: ConvContext, text: string): { evaluation: Evaluation; lead: string; restored: ConvContext } {
  const fu = ctx.followUp!;
  const f = FOLLOWUP_STRINGS[ctx.lang];
  const pack = getPack(ctx.conceptId!, ctx.lang);
  const reply = gradeFollowUpReply(text, ctx.conceptId);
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

/** "About 50 words": the most Samjho says in one go in a lesson. Stories are up to 52 words, so the hard cap is 60. */
export const MAX_LESSON_WORDS = 60;
const wordCount = (t: string) => t.split(/\s+/).filter(Boolean).length;

/** A lesson context waiting for the teach-back answer. */
function teachbackCtx(ctx: ConvContext, conceptId: ConceptId, lastStyle: ExplanationStyle): ConvContext {
  const pack = getPack(conceptId, ctx.lang);
  return { ...idleCtx(ctx), mode: "learning", conceptId, step: "teachback", question: { text: pack.teachBack.question }, lastStyle };
}

/**
 * One idea per turn: the simple explanation, then "Want an example?".
 * The example and the check question come only when the listener asks.
 */
export function startLesson(ctx: ConvContext, conceptId: ConceptId): Result {
  const s = STR(ctx);
  const pack = getPack(conceptId, ctx.lang);
  const next: ConvContext = { ...teachbackCtx(ctx, conceptId, "simple"), step: "offer_example" };
  return finish(
    next,
    [
      { role: "samjho", text: pack.simple, kind: "explanation", level: "simple" },
      { role: "samjho", text: s.wantExample, kind: "confirm" },
    ],
    [{ type: "levelSeen", conceptId, style: "simple" }],
  );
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

/** Reply to "Want an example?" or "Shall I ask you a question?". Returns null when the reply is an answer. */
function lessonOffer(ctx: ConvContext, command: Command | null): Result | null {
  const s = STR(ctx);
  const pack = getPack(ctx.conceptId!, ctx.lang);
  if (ctx.step === "offer_example" && command === "yes") {
    const next = { ...ctx, lastStyle: "analogy" as const };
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

function nextAlternative(pack: ConceptPack, ctx: ConvContext): { text: string; altIndex: number } {
  if (pack.alternatives.length === 0) return { text: pack.analogy, altIndex: ctx.altIndex };
  return { text: pick(pack.alternatives, ctx.altIndex), altIndex: ctx.altIndex + 1 };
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
    case "example": {
      const alt = nextAlternative(pack, ctx);
      const next = { ...ctx, altIndex: alt.altIndex, lastStyle: "alternative" as const };
      return explainThen(
        next,
        { role: "samjho", text: alt.text, kind: "explanation", level: "alternative" },
        [{ type: "levelSeen", conceptId, style: "alternative" }],
        s.questionAgain,
        s.exampleIntro,
      );
    }
    case "dont_understand": {
      const alt = nextAlternative(pack, ctx);
      const next = { ...ctx, altIndex: alt.altIndex, lastStyle: "alternative" as const };
      return explainThen(
        next,
        { role: "samjho", text: alt.text, kind: "explanation", level: "alternative" },
        [{ type: "levelSeen", conceptId, style: "alternative" }, { type: "signal", signal: "dont_understand" }],
        s.questionAgain,
        s.simplerIntro,
      );
    }
    case "repeat":
      return finish(ctx, [{ role: "samjho", text: ctx.lastSpoken ?? questionTurn(ctx).text, kind: "explanation" }]);
    case "ask_question":
      return finish({ ...ctx, step: "teachback" }, [questionTurn(ctx, s.questionAgain)]);
    case "help":
      return finish(ctx, [helpTurn(ctx), questionTurn(ctx, s.askAgainPrompt)]);
    default:
      return null;
  }
}

function feedbackText(ctx: ConvContext, evaluation: Evaluation, attempt: number): string {
  const s = STR(ctx);
  const parts: string[] = [];
  parts.push(evaluation.verdict === "partial" ? pick(s.partialOpeners, attempt) : pick(s.notYetOpeners, attempt));
  if (evaluation.covered.length) parts.push(`${s.rightPart} ${evaluation.covered.map((p) => p.label).join(", ")}.`);
  for (const m of evaluation.misconceptions) parts.push(m.correction);
  const missing = evaluation.missing.find((p) => p.required) ?? evaluation.missing[0];
  if (missing) parts.push(missing.explainIfMissing);
  return parts.join(" ");
}

const MAX_LESSON_ATTEMPTS = 4;

function answerLesson(ctx: ConvContext, answer: string, evaluation: Evaluation, lead = ""): Result {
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

  if (evaluation.verdict === "understood") {
    const covered = evaluation.covered.map((p) => p.label).join(", ");
    const text = `${lead ? `${lead} ` : ""}${pick(s.praise, attempt)} ${s.coveredIntro} ${covered}. ${s.lessonDone(pack.title)}`;
    return finish({ ...idleCtx(ctx), step: undefined }, [{ role: "samjho", text, kind: "feedback", evaluation }], [effect]);
  }

  const feedback: Turn = { role: "samjho", text: `${lead ? `${lead} ` : ""}${feedbackText(ctx, evaluation, attempt)}`, kind: "feedback", evaluation };
  if (attempt + 1 >= MAX_LESSON_ATTEMPTS || pack.recall.length === 0) {
    return finish(
      idleCtx(ctx),
      [feedback, { role: "samjho", text: s.giveUpForNow(pack.title), kind: "feedback" }],
      [effect],
    );
  }
  const recall = pack.recall[attempt % pack.recall.length];
  const next: ConvContext = { ...ctx, attempt: attempt + 1, question: { text: recall.question, pointIds: recall.rubricPointIds } };
  return finish(next, [feedback, questionTurn(next, s.differentQuestion)], [effect]);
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
): Result & { aside?: Turn } {
  if (ctx.mode !== "learning" || !ctx.conceptId) return { ctx, turns: [], effects: [] };
  const { text, redacted } = redactSecrets(answer);
  const evaluation = grade({ ...ctx, followUp: undefined }, text);
  const reply = directReply(ctx, text, redacted, readIntent(text, ctx.lang, evaluation), evaluation, found);
  if (reply) return { ctx, turns: [reply.turn], effects: [], aside: reply.turn, openQuestion: reply.openQuestion };
  const withStyle: ConvContext = { ...ctx, lastStyle: lastStyle ?? ctx.lastStyle };
  if (withStyle.followUp) {
    const r = resolveFollowUp(withStyle, text);
    return answerLesson(r.restored, text, r.evaluation, r.lead);
  }
  return answerLesson(withStyle, text, grade(withStyle, text));
}

/**
 * For the typed box on the Check page: a request to block a card or a plain banking question gets its
 * answer there. Null means it is a message or a situation, and the safety check should judge it.
 */
export function answerInsteadOfCheck(text: string, lang: ConvLang, found?: FoundAnswer | null): { turn: Turn; openQuestion: boolean } | null {
  const { text: clean, redacted } = redactSecrets(text);
  const intent = readIntent(clean, lang);
  if (intent !== "block_card" && !(intent === "question" && isPlainBankingQuestion(clean, lang))) return null;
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
): { turn: Turn; openQuestion: boolean } | null {
  const s = STR(ctx);
  if (intent === "emergency" || intent === "being_asked") {
    const turn = guidanceTurn(ctx, analyseSituation(text, ctx.lang), redacted);
    return { turn: intent === "being_asked" ? { ...turn, text: `${s.neverTell} ${turn.text}` } : turn, openQuestion: false };
  }
  if (intent === "block_card") {
    return { turn: { role: "samjho", text: s.blockCard, kind: "explanation", sources: [SOURCES.rbi, SOURCES.helpline_1930] }, openQuestion: false };
  }
  if (intent !== "question") return null;
  // They believe something wrong: the lesson's correction is the best answer.
  if (evaluation?.misconceptions.length) return { turn: { role: "samjho", text: evaluation.misconceptions[0].correction, kind: "explanation" }, openQuestion: false };
  if (asksWhereToReport(text)) {
    const steps = SAFETY_STRINGS[ctx.lang].steps;
    const said = `${steps.lost_1930} ${steps.lost_portal} ${steps.call_bank} ${steps.keep_evidence}`;
    return { turn: { role: "samjho", text: said, kind: "explanation", sources: [SOURCES.helpline_1930, SOURCES.cybercrime] }, openQuestion: false };
  }
  if (found) return { turn: { role: "samjho", text: found.text, kind: "explanation", sources: found.sources }, openQuestion: false };
  const about = detectConcept(text).conceptId;
  if (!about) return { turn: { role: "samjho", text: s.sideUnknown, kind: "explanation" }, openQuestion: true };
  const pack = getPack(about, ctx.lang);
  return { turn: { role: "samjho", text: `${s.sideKnown(pack.title)} ${pack.simple}`, kind: "explanation" }, openQuestion: true };
}

/**
 * Runs before any grading in a lesson or in revision. An emergency leaves the lesson for the
 * safety steps; the person's own question is answered and the waiting question is asked
 * again. Neither records progress or uses up a try. Returns null when it is an answer or a command.
 */
function beforeGrading(ctx: ConvContext, text: string, redacted: boolean, found?: FoundAnswer | null): Result | null {
  const evaluation = grade({ ...ctx, followUp: undefined }, text);
  const intent = readIntent(text, ctx.lang, evaluation);
  if (intent === "emergency" || intent === "being_asked") {
    return respondSafety({ ...idleCtx(ctx), mode: "safety", safetyText: "", safetyClarifyCount: 0 }, text, redacted);
  }
  if (intent !== "block_card" && !WEAK_COMMANDS.includes(detectCommand(text))) return null;
  const reply = directReply(ctx, text, redacted, intent, evaluation, found);
  if (!reply) return null;

  const s = STR(ctx);
  const { turn: said, openQuestion } = reply;
  if (ctx.mode === "learning" && !ctx.followUp) {
    if (ctx.step === "offer_example") {
      return { ...finish(ctx, [said, { role: "samjho", text: `${s.backToLesson} ${s.wantExample}`, kind: "confirm" }]), openQuestion };
    }
    return { ...explainThen(ctx, said, [], s.backToLesson), openQuestion };
  }
  return { ...finish(ctx, [said, { role: "samjho", text: `${s.backToLesson} ${ctx.question?.text ?? ""}`, kind: "question" }]), openQuestion };
}

function respondLearning(ctx: ConvContext, text: string, deps: ConvDeps, llm?: LlmPointGrade[] | null): Result {
  const conceptId = ctx.conceptId!;
  const detected = detectConcept(text).conceptId;
  if (detected && detected !== conceptId && hasLearnVerb(text)) return startLesson(ctx, detected);

  if (ctx.followUp) {
    // "No" here is the answer, not a command. Only stop / repeat / don't understand are commands.
    const command = detectCommand(text);
    if (command === "stop" || command === "repeat" || command === "dont_understand") {
      const r = learningCommand({ ...ctx }, command === "dont_understand" ? "repeat" : command);
      if (r) return r;
    }
    const r = resolveFollowUp(ctx, text);
    return answerLesson(r.restored, text, r.evaluation, r.lead);
  }
  const evaluation = grade(ctx, text, llm);
  if (!looksLikeAnswer(evaluation)) {
    const command = detectCommand(text);
    const offered = lessonOffer(ctx, command);
    if (offered) return offered;
    if (command === "revise") return startRevision(ctx, deps.dueIds);
    if (command) {
      const r = learningCommand(ctx, command);
      if (r) return r;
    }
  }
  return answerLesson(ctx, text, evaluation);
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

function respondRevision(ctx: ConvContext, text: string, llm?: LlmPointGrade[] | null): Result {
  const s = STR(ctx);
  const conceptId = ctx.conceptId!;
  const pack = getPack(conceptId, ctx.lang);
  let lead = "";
  let evaluation: Evaluation;
  if (ctx.followUp) {
    const command = detectCommand(text);
    if (command === "stop") return finish(ctx, [{ role: "samjho", text: s.stopping, kind: "help" }], [{ type: "showRuko" }]);
    if (command === "repeat") return finish(ctx, [{ role: "samjho", text: ctx.question?.text ?? "", kind: "question" }]);
    const r = resolveFollowUp(ctx, text);
    lead = r.lead;
    evaluation = r.evaluation;
    ctx = { ...r.restored, question: { text: pack.recall[0].question, pointIds: r.restored.question?.pointIds } };
  } else {
    const g = grade(ctx, text, llm);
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
      const body = command === "story" ? pack.story : command === "example" ? pack.analogy : pack.simple;
      return finish(
        ctx,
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

  if (ctx.revisionFailedOnce) {
    // Practice question after a failed recall: feedback only, no second recall record.
    const fb = `${lead ? `${lead} ` : ""}${passed ? s.practiceFeedbackGood : `${feedbackText(ctx, evaluation, 1)} ${s.practiceFeedbackKeepGoing}`}`;
    return advanceRevision(ctx, [{ role: "samjho", text: fb, kind: "feedback", evaluation }], []);
  }

  if (passed) {
    const turn: Turn = { role: "samjho", text: `${lead ? `${lead} ` : ""}${pick(s.recallPassed, ctx.revisionQueue.length)}`, kind: "feedback", evaluation };
    return advanceRevision(ctx, [turn], [{ type: "recall", conceptId, passed: true }]);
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
  if (command === "stop") return finish(ctx, [{ role: "samjho", text: s.stopping, kind: "help" }], [{ type: "showRuko" }]);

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

// ---------- Entry points ----------

/** "Hello! I'm Samjho…" → "Hello, Asha! I'm Samjho…" (any language: name goes before the first ! or ।). */
export function withName(line: string, name?: string): string {
  const n = name?.trim().replace(/[0-9૦-૯]/g, "").slice(0, 30).trim();
  if (!n) return line;
  const m = line.match(/^([^!।.?,]{1,40})([!।])/);
  return m ? `${m[1]}, ${n}${m[2]}${line.slice(m[0].length)}` : `${n}, ${line}`;
}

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
      { role: "samjho", text: found.text, kind: "explanation", sources: found.sources },
      { role: "samjho", text: `${STR(ctx).stillChecked} ${line}`, kind: "help" },
    ]);
  }
  return { ...finish(next, [{ role: "samjho", text: `${STR(ctx).stillChecked} ${line} ${steps}`, kind: "explanation" }]), openQuestion: true };
}

function respondIdle(ctx: ConvContext, text: string, redacted: boolean, deps: ConvDeps, found?: FoundAnswer | null): Result {
  const s = STR(ctx);
  const command = detectCommand(text);
  const concept = detectConcept(text).conceptId;

  if (ctx.pendingConfirm === "revision") {
    if (command === "yes" || command === "revise") return startRevision(ctx, deps.dueIds);
    if (command === "no") return finish(idleCtx(ctx), [{ role: "samjho", text: s.noAnswer, kind: "help" }]);
  }

  if (command === "stop" && !asksToBlockCard(text)) return finish(idleCtx(ctx), [{ role: "samjho", text: s.stopping, kind: "help" }], [{ type: "showRuko" }]);
  // Money already lost or a secret already shared: recovery steps first, before any other rule.
  const a = analyseSituation(text, ctx.lang);
  if (a.postIncident) return safetyGuidance({ ...idleCtx(ctx), mode: "safety" }, a, redacted || a.redacted);
  const intent = readIntent(text, ctx.lang);
  if (intent === "block_card" || (intent === "question" && asksWhereToReport(text))) {
    return finish(idleCtx(ctx), [directReply(ctx, text, redacted, intent)!.turn, { role: "samjho", text: s.anythingElse, kind: "help" }]);
  }
  const plain = isPlainBankingQuestion(text, ctx.lang);
  if (found && !ctx.checked) {
    return finish(idleCtx(ctx), [
      { role: "samjho", text: found.text, kind: "explanation", sources: found.sources },
      { role: "samjho", text: s.anythingElse, kind: "help" },
    ]);
  }
  if (concept && hasLearnVerb(text)) return startLesson(ctx, concept);
  if (command === "revise") return startRevision(ctx, deps.dueIds);

  // Urgency words alone ("today", "આજે") are too common in small talk to start the safety flow.
  const realSignals = a.detected.filter((d) => d !== "urgency_pressure");
  // More about a message that already had warning signs: judge both together.
  const before = ctx.checked && (ctx.checked.verdict === "stop" || ctx.checked.verdict === "caution") ? ctx.checked.text : "";
  if (!plain && ((a.level !== "unclear" && realSignals.length > 0) || (hasScamWords(text) && !ctx.checked))) {
    return respondSafety({ ...idleCtx(ctx), mode: "safety", safetyText: before, safetyClarifyCount: 0 }, text, redacted);
  }
  if (ctx.checked && command !== "repeat") return respondAboutChecked(ctx, ctx.checked, found);
  if (concept) return { ...startLesson(ctx, concept), openQuestion: plain && !/^what(?:'s| is| are)\b/i.test(text.trim()) };
  if (command === "repeat" && ctx.lastSpoken) {
    return finish(idleCtx(ctx), [{ role: "samjho", text: ctx.lastSpoken, kind: "explanation" }]);
  }
  if (command) return finish(idleCtx(ctx), [helpTurn(ctx)]);
  return { ...finish(idleCtx(ctx), [outOfScopeTurn(ctx)]), openQuestion: true };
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
  if (readIntent(text, ctx.lang) === "block_card") return null;
  if (detectConcept(text).conceptId) return null; // keywords already know the topic
  if (hint.intent === "learn" && hint.conceptId) return startLesson(ctx, hint.conceptId);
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
  const comfort = detectComfortChange(text);
  if (comfort) {
    const e = ELDER_STRINGS[ctx.lang];
    const said = { slower: e.saidSlower, normal_speed: e.saidNormal, bigger: e.saidBigger, smaller: e.saidSmaller, bright: e.saidBright }[comfort];
    const turns: Turn[] = [{ role: "samjho", text: said, kind: "help" }];
    // Nothing else changes: if a question was waiting, ask it again.
    if (ctx.question && ctx.mode !== "idle") turns.push({ role: "samjho", text: ctx.question.text, kind: "question" });
    return finish(ctx, turns, [{ type: "setting", change: comfort }]);
  }
  const hinted = applyHint(ctx, text, input.hint, deps);
  if (hinted) return hinted;
  switch (ctx.mode) {
    case "learning":
      return beforeGrading(ctx, text, redacted, input.answer) ?? respondLearning(ctx, text, deps, input.llmGrade);
    case "revision":
      return beforeGrading(ctx, text, redacted, input.answer) ?? respondRevision(ctx, text, input.llmGrade);
    case "safety":
      return respondSafety(ctx, text, redacted, input.hint?.safetySignals ?? []);
    default:
      return respondIdle(ctx, text, redacted, deps, input.answer);
  }
}
