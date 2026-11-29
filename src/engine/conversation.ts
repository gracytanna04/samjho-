// Deterministic multi-turn conversation engine for "Talk to Samjho".
// Pure logic: no React, no network, no randomness. Given the current context
// and what the user said, it returns the next context, what Samjho should say
// (turns) and what the app should record (effects).
// Safety and evaluation decisions come from the fixed rules in
// src/engine/safety.ts and src/engine/evaluate.ts, never from an AI model.

import type { ConceptId } from "@/content/concepts";
import type { ConceptPack } from "@/content/schema";
import { getPack } from "@/content/packs";
import { CONVERSATION_STRINGS, type ConvLang } from "@/i18n/conversation";
import { SAFETY_STRINGS } from "@/i18n/safety";
import { detectConcept } from "@/lib/intent";
import type { ExplanationStyle, Verdict } from "@/lib/progress";
import { redactSecrets } from "@/lib/redact";
import { evaluateAnswer, normaliseText, type Evaluation } from "./evaluate";
import { analyseSituation, type SafetyAssessment } from "./safety";
import { COMMAND_PHRASE, type UnderstandingHint } from "./hint";

export type ConvMode = "idle" | "learning" | "revision" | "safety";
export type LearnStep = "simple" | "analogy" | "story" | "teachback" | "done";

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
};

export type Turn = {
  role: "samjho";
  text: string;
  kind: "explanation" | "question" | "feedback" | "safety" | "help" | "confirm";
  level?: LearnStep | "alternative";
  evaluation?: Evaluation;
  safety?: SafetyAssessment;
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
  | { type: "signal"; signal: "dont_understand" | "retry" };

export type Result = { ctx: ConvContext; turns: Turn[]; effects: Effect[] };
export type ConvInput = {
  text: string;
  lowConfidence?: boolean;
  /** Optional language-model hint, used only when the keyword rules find nothing. */
  hint?: UnderstandingHint | null;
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

// ---------- Learning ----------

export function startLesson(ctx: ConvContext, conceptId: ConceptId): Result {
  const s = STR(ctx);
  const pack = getPack(conceptId, ctx.lang);
  const question = { text: pack.teachBack.question };
  const next: ConvContext = {
    ...idleCtx(ctx),
    mode: "learning",
    conceptId,
    step: "teachback",
    question,
    lastStyle: "analogy",
  };
  return finish(
    next,
    [
      { role: "samjho", text: pack.simple, kind: "explanation", level: "simple" },
      { role: "samjho", text: `${s.analogyIntro} ${pack.analogy}`, kind: "explanation", level: "analogy" },
      { role: "samjho", text: `${s.teachBackIntro} ${question.text}`, kind: "question", level: "teachback" },
    ],
    [
      { type: "levelSeen", conceptId, style: "simple" },
      { type: "levelSeen", conceptId, style: "analogy" },
    ],
  );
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
      return finish(
        next,
        [
          { role: "samjho", text: `${s.storyIntro} ${pack.story}`, kind: "explanation", level: "story" },
          questionTurn(next, s.questionAgain),
        ],
        [{ type: "levelSeen", conceptId, style: "story" }],
      );
    }
    case "example": {
      const alt = nextAlternative(pack, ctx);
      const next = { ...ctx, altIndex: alt.altIndex, lastStyle: "alternative" as const };
      return finish(
        next,
        [
          { role: "samjho", text: `${s.exampleIntro} ${alt.text}`, kind: "explanation", level: "alternative" },
          questionTurn(next, s.questionAgain),
        ],
        [{ type: "levelSeen", conceptId, style: "alternative" }],
      );
    }
    case "dont_understand": {
      const alt = nextAlternative(pack, ctx);
      const next = { ...ctx, altIndex: alt.altIndex, lastStyle: "alternative" as const };
      return finish(
        next,
        [
          { role: "samjho", text: `${s.simplerIntro} ${alt.text}`, kind: "explanation", level: "alternative" },
          { role: "samjho", text: pack.definition, kind: "explanation", level: "simple" },
          questionTurn(next, s.questionAgain),
        ],
        [{ type: "levelSeen", conceptId, style: "alternative" }, { type: "signal", signal: "dont_understand" }],
      );
    }
    case "repeat":
      return finish(ctx, [{ role: "samjho", text: ctx.lastSpoken ?? questionTurn(ctx).text, kind: "explanation" }]);
    case "ask_question":
      return finish(ctx, [questionTurn(ctx, s.questionAgain)]);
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

function answerLesson(ctx: ConvContext, answer: string, evaluation: Evaluation): Result {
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
    const text = `${pick(s.praise, attempt)} ${s.coveredIntro} ${covered}. ${s.lessonDone(pack.title)}`;
    return finish({ ...idleCtx(ctx), step: undefined }, [{ role: "samjho", text, kind: "feedback", evaluation }], [effect]);
  }

  const feedback: Turn = { role: "samjho", text: feedbackText(ctx, evaluation, attempt), kind: "feedback", evaluation };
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
 * For the on-screen (typed) lesson: everything typed in the answer box is an
 * answer — no command or topic detection — but scoring, feedback, the next
 * question, giving up and progress effects are exactly the voice lesson's.
 */
export function answerTeachBack(ctx: ConvContext, answer: string, lastStyle?: ExplanationStyle): Result {
  if (ctx.mode !== "learning" || !ctx.conceptId) return { ctx, turns: [], effects: [] };
  const { text } = redactSecrets(answer);
  const withStyle: ConvContext = { ...ctx, lastStyle: lastStyle ?? ctx.lastStyle };
  const pack = getPack(ctx.conceptId, ctx.lang);
  const evaluation = evaluateAnswer(text, pack.teachBack.rubric, pack.teachBack.misconceptions, ctx.question?.pointIds);
  return answerLesson(withStyle, text, evaluation);
}

/** A lesson context waiting for the teach-back answer (no turns, no effects). */
export function lessonContext(lang: ConvLang, conceptId: ConceptId): ConvContext {
  return startLesson(initialContext(lang), conceptId).ctx;
}

/** True when the utterance looks like an attempt at an answer rather than a command. */
function looksLikeAnswer(evaluation: Evaluation): boolean {
  return evaluation.covered.length > 0 || evaluation.misconceptions.length > 0;
}

function respondLearning(ctx: ConvContext, text: string, deps: ConvDeps): Result {
  const conceptId = ctx.conceptId!;
  const detected = detectConcept(text).conceptId;
  if (detected && detected !== conceptId && hasLearnVerb(text)) return startLesson(ctx, detected);

  const pack = getPack(conceptId, ctx.lang);
  const evaluation = evaluateAnswer(text, pack.teachBack.rubric, pack.teachBack.misconceptions, ctx.question?.pointIds);
  if (!looksLikeAnswer(evaluation)) {
    const command = detectCommand(text);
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

function respondRevision(ctx: ConvContext, text: string): Result {
  const s = STR(ctx);
  const conceptId = ctx.conceptId!;
  const pack = getPack(conceptId, ctx.lang);
  const evaluation = evaluateAnswer(text, pack.teachBack.rubric, pack.teachBack.misconceptions, ctx.question?.pointIds);

  if (!looksLikeAnswer(evaluation)) {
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

  const passed = evaluation.verdict === "understood";

  if (ctx.revisionFailedOnce) {
    // Practice question after a failed recall: feedback only, no second recall record.
    const fb = passed ? s.practiceFeedbackGood : `${feedbackText(ctx, evaluation, 1)} ${s.practiceFeedbackKeepGoing}`;
    return advanceRevision(ctx, [{ role: "samjho", text: fb, kind: "feedback", evaluation }], []);
  }

  if (passed) {
    const turn: Turn = { role: "samjho", text: pick(s.recallPassed, ctx.revisionQueue.length), kind: "feedback", evaluation };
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
      { role: "samjho", text: [s.recallFailed, corrections, pack.simple, missingText].filter(Boolean).join(" "), kind: "feedback", evaluation },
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

function safetyGuidance(ctx: ConvContext, a: SafetyAssessment, redacted: boolean): Result {
  const s = STR(ctx);
  const parts: string[] = [`${s.safetyIntro} ${levelWording(ctx, a)}.`];
  if (redacted) parts.push(s.redactedNote);
  if (a.warningSigns.length) parts.push(`${s.safetyWarningsIntro} ${a.warningSigns.slice(0, 2).join(", ")}.`);
  if (a.safeSteps.length) {
    const steps = a.safeSteps.map((step, i) => `${pick(s.ordinals, i)}, ${step}`);
    parts.push(`${s.safetyStepsIntro} ${steps.join(" ")}`);
  }
  if (a.showReporting) parts.push(s.reporting);
  parts.push(s.uncertaintyShort);
  return finish(idleCtx(ctx), [
    { role: "samjho", text: parts.join(" "), kind: "safety", safety: a },
    { role: "samjho", text: s.anythingElse, kind: "help" },
  ]);
}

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

function respondSafety(ctx: ConvContext, text: string, redacted: boolean): Result {
  const s = STR(ctx);
  const command = detectCommand(text);
  if (command === "stop") return finish(ctx, [{ role: "samjho", text: s.stopping, kind: "help" }], [{ type: "showRuko" }]);

  if (ctx.pendingConfirm === "safety") {
    if (command === "yes") {
      const confirmed = analyseSituation(ctx.safetyText ?? "", ctx.lang);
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
  const a = analyseSituation(accumulated, ctx.lang);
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

export function greet(ctx: ConvContext, opts: { dueIds: ConceptId[] }): Result {
  const s = STR(ctx);
  if (opts.dueIds.length > 0) {
    const pack = getPack(opts.dueIds[0], ctx.lang);
    return finish({ ...idleCtx(ctx), pendingConfirm: "revision" }, [
      { role: "samjho", text: s.greetingRevision(pack.title), kind: "confirm" },
    ]);
  }
  return finish(idleCtx(ctx), [{ role: "samjho", text: s.greeting, kind: "help" }, helpTurn(ctx)]);
}

function respondIdle(ctx: ConvContext, text: string, redacted: boolean, deps: ConvDeps): Result {
  const s = STR(ctx);
  const command = detectCommand(text);
  const concept = detectConcept(text).conceptId;

  if (ctx.pendingConfirm === "revision") {
    if (command === "yes" || command === "revise") return startRevision(ctx, deps.dueIds);
    if (command === "no") return finish(idleCtx(ctx), [{ role: "samjho", text: s.noAnswer, kind: "help" }]);
  }

  if (command === "stop") return finish(idleCtx(ctx), [{ role: "samjho", text: s.stopping, kind: "help" }], [{ type: "showRuko" }]);
  if (concept && hasLearnVerb(text)) return startLesson(ctx, concept);
  if (command === "revise") return startRevision(ctx, deps.dueIds);

  const a = analyseSituation(text, ctx.lang);
  // Urgency words alone ("today", "આજે") are too common in small talk to start the safety flow.
  const realSignals = a.detected.filter((d) => d !== "urgency_pressure");
  if ((a.level !== "unclear" && realSignals.length > 0) || hasScamWords(text)) {
    return respondSafety({ ...idleCtx(ctx), mode: "safety", safetyText: "", safetyClarifyCount: 0 }, text, redacted);
  }
  if (concept) return startLesson(ctx, concept);
  if (command === "repeat" && ctx.lastSpoken) {
    return finish(idleCtx(ctx), [{ role: "samjho", text: ctx.lastSpoken, kind: "explanation" }]);
  }
  return finish(idleCtx(ctx), [helpTurn(ctx)]);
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
  if (ctx.mode !== "idle" || ctx.pendingConfirm) return null;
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
  const hinted = applyHint(ctx, text, input.hint, deps);
  if (hinted) return hinted;
  switch (ctx.mode) {
    case "learning":
      return respondLearning(ctx, text, deps);
    case "revision":
      return respondRevision(ctx, text);
    case "safety":
      return respondSafety(ctx, text, redacted);
    default:
      return respondIdle(ctx, text, redacted, deps);
  }
}
