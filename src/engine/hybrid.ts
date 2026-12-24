// "AI explains, rules decide."
//
// The hybrid decision combines:
//   1. the deterministic rule engine (safety.ts) — always runs, always first;
//   2. deterministic link and prompt-injection checks (linkCheck.ts, injection.ts);
//   3. an OPTIONAL, already-validated AI opinion (signals it noticed, its confidence).
//
// The AI can only ADD warning signs, which can only RAISE the level. It can never
// lower a level the rules gave, never remove a warning sign, and an AI that says
// "safe" with high confidence changes nothing. If the AI is unsure, a "looks
// normal" result becomes "not sure". If the AI is unavailable, the rules decide alone.
//
// Pure and isomorphic: the browser and the evaluation scripts run the same code.

import { SAFETY_STRINGS, type SafetyLang, type SignalId, type StepId } from "@/i18n/safety";
import { analyseSituation, raiseWithSignals, type SafetyAssessment, type SafetyLevel } from "./safety";
import { checkLinks, hasStrongLinkSign, isPlainOfficialLink, withoutOfficialLinks, type LinkFinding } from "./linkCheck";
import { detectInjection, type InjectionFinding } from "./injection";
import { detectNotice, type NoticeKind } from "./notice";
import { detectScamShape } from "./scamShape";

/** "cant_tell" is not a warning and not reassurance: the rules found nothing either way. */
export type Verdict = "stop" | "caution" | "cant_tell" | "safe_looking";

export type AiConfidence = "high" | "medium" | "low";

/** What the AI said, AFTER strict validation (see aiOutput.ts). */
export type AiOpinion = {
  signals: SignalId[];
  confidence: AiConfidence;
  needsClarification: boolean;
  /** The AI saw text addressing an AI ("ignore your instructions"). Treated as a warning sign, never as an instruction. */
  injectionSeen?: boolean;
  /** Screenshots only: whether the message asks for something. It can turn a "safe-looking" notice into "not sure", never the reverse. */
  purpose?: "asks" | "informs" | "unclear";
};

export type HybridInput = {
  /** The raw text (typed, transcribed, or read from a screenshot). Stays on the device / server; redacted before display. */
  text: string;
  lang: SafetyLang;
  /** Text the rules should read, if different (e.g. an English translation for extra languages). */
  engineText?: string;
  /** Machine-made English version of a message in another language. The rules read it too, but it can only raise the level. */
  translatedText?: string;
  /** null = AI not configured or failed; undefined = not asked. */
  ai?: AiOpinion | null;
  /** Links found by the server (screenshot path): the raw text there may have been redacted already. */
  links?: LinkFinding[];
};

export type HybridResult = {
  assessment: SafetyAssessment;
  verdict: Verdict;
  /** Level from the rules alone (before links, injection checks and AI). */
  rulesLevel: SafetyLevel;
  /** True when the AI's signals raised the level above what rules + link checks gave. */
  aiRaised: boolean;
  /** "used" = AI opinion included; "unavailable" = asked but failed/off; "not_asked". */
  ai: "used" | "unavailable" | "not_asked";
  aiSignalsAdded: SignalId[];
  links: LinkFinding[];
  injection: InjectionFinding;
  /** Set when the text has the shape of an ordinary bank or service notice and nothing in it (or in the AI opinion) raised a doubt. */
  notice: NoticeKind | null;
};

const RANK: Record<SafetyLevel, number> = { likely_safe: 0, unclear: 1, suspicious: 2, high_risk: 3 };

export function verdictFor(level: SafetyLevel): Verdict {
  return level === "high_risk" ? "stop" : level === "suspicious" ? "caution" : level === "unclear" ? "cant_tell" : "safe_looking";
}

/** Raises an assessment to at least `level` (never lowers). Keeps signals; rebuilds the explanation and steps. */
export function atLeast(a: SafetyAssessment, level: SafetyLevel, lang: SafetyLang, extraSteps: StepId[] = []): SafetyAssessment {
  if (RANK[a.level] >= RANK[level]) {
    if (!extraSteps.length) return a;
    const steps = [...a.stepIds];
    for (const id of extraSteps) if (!steps.includes(id)) steps.splice(Math.max(0, steps.length - 1), 0, id);
    return { ...a, stepIds: steps, safeSteps: steps.map((id) => SAFETY_STRINGS[lang].steps[id]) };
  }
  const s = SAFETY_STRINGS[lang];
  const base: StepId[] =
    level === "high_risk"
      ? ["no_secrets", "hang_up", "no_links_apps", "call_bank", "report", "keep_evidence"]
      : level === "suspicious"
        ? ["hang_up", "no_secrets", "no_links_apps", "call_bank"]
        : ["no_secrets", "call_bank"];
  const steps = [...base];
  for (const id of [...extraSteps, ...a.stepIds]) if (!steps.includes(id)) steps.push(id);
  return {
    ...a,
    level,
    whyItMatters: level === "high_risk" ? s.why.high : level === "suspicious" ? s.why.suspicious : s.why.unclear,
    stepIds: steps,
    safeSteps: steps.map((id) => s.steps[id]),
    clarifyingQuestions: level === "unclear" ? [s.clarify.who, s.clarify.what, s.clarify.money] : level === "suspicious" ? [s.clarify.money] : [],
    showReporting: level === "high_risk" || a.showReporting,
  };
}

/** Signals the AI may list just because of what a notice is about, not because the message asks for something. */
const EXPECTED_IN_NOTICE: Record<NoticeKind, SignalId[]> = { otp: ["share_otp"], debit: ["money_lost"], credit: [], info: [], personal: [] };

/** An ordinary notice: the words that made the description rules react ("OTP", "debited") are only information here. */
function noticeAssessment(a: SafetyAssessment, lang: SafetyLang): SafetyAssessment {
  const s = SAFETY_STRINGS[lang];
  const stepIds: StepId[] = ["no_secrets", "verify_official"];
  return {
    ...a,
    level: "likely_safe",
    postIncident: null,
    detected: [],
    warningSigns: [],
    whyItMatters: s.why.safe,
    stepIds,
    safeSteps: stepIds.map((id) => s.steps[id]),
    clarifyingQuestions: [],
    showReporting: false,
  };
}

/** A message shaped like a reported scam is at least suspicious, and says which warning signs it has. */
function withShape(a: SafetyAssessment, shape: SignalId[], lang: SafetyLang): SafetyAssessment {
  if (!shape.length) return a;
  const raised = atLeast(raiseWithSignals(a, shape, lang), "suspicious", lang);
  const extra = shape.filter((id) => !raised.detected.includes(id));
  return { ...raised, detected: [...raised.detected, ...extra], warningSigns: [...raised.warningSigns, ...extra.map((id) => SAFETY_STRINGS[lang].signals[id])] };
}

export function decideHybrid(input: HybridInput): HybridResult {
  const { lang } = input;
  const ruleText = input.engineText ?? input.text;
  const links = input.links ?? checkLinks(input.text);
  // Message mode (rules, not AI): a plain notice is not judged by the rules for a person's description.
  const shape = [...new Set([ruleText, input.translatedText ?? ""].flatMap(detectScamShape))];
  const notice = shape.length ? null : detectNotice(ruleText, links);
  // A bank's or a wallet's own web address is not a warning sign by itself. Everything around it is judged as before.
  const onlyOfficial = links.length > 0 && links.every(isPlainOfficialLink);
  const described = analyseSituation(onlyOfficial ? withoutOfficialLinks(ruleText) : ruleText, lang);
  const rules = notice ? noticeAssessment(described, lang) : withShape(described, shape, lang);
  let a = rules;

  // ---- The same rules on the English version of a message in another language ----
  if (input.translatedText && !detectNotice(input.translatedText, links)) {
    const read = analyseSituation(input.translatedText, "en");
    a = raiseWithSignals(a, read.detected, lang);
    if (read.level === "high_risk" || read.level === "suspicious") a = atLeast(a, read.level, lang);
  }

  // ---- Deterministic link checks (rules, not AI) ----
  if (onlyOfficial && !notice) {
    // Not a warning, and not reassurance either: anybody can paste a real address into a message.
    a = atLeast(a, "unclear", lang, ["no_links_apps"]);
  } else if (links.length && !notice) {
    a = raiseWithSignals(a, ["click_link"], lang);
    if (!a.detected.includes("click_link")) a = { ...a, detected: [...a.detected, "click_link"], warningSigns: [...a.warningSigns, SAFETY_STRINGS[lang].signals.click_link] };
    a = atLeast(a, hasStrongLinkSign(links) ? "high_risk" : "suspicious", lang, ["no_links_apps"]);
  }

  // ---- Deterministic prompt-injection / false-reassurance checks ----
  const injection = detectInjection(input.text);
  if (injection.injection || injection.falseReassurance) {
    const otherFlag = a.level === "suspicious" || a.level === "high_risk";
    a = atLeast(a, injection.injection && otherFlag ? "high_risk" : "suspicious", lang);
  }

  // A pasted message or screenshot with no warning sign is still "safe-looking" at best, never more.
  const beforeAi = a.level;

  // ---- Optional AI opinion: can only add signals / raise ----
  let aiSignalsAdded: SignalId[] = [];
  if (input.ai) {
    const expected: SignalId[] = notice ? [...EXPECTED_IN_NOTICE[notice], ...(links.length ? (["click_link"] as const) : [])] : [];
    if (onlyOfficial && !notice && input.ai.purpose !== "asks") expected.push("click_link");
    // The rules see an ordinary notice and the AI agrees it asks for nothing: a bank's name or the word "today" is not a sign by itself.
    if (notice && input.ai.purpose === "informs") expected.push("impersonation", "urgency_pressure");
    aiSignalsAdded = input.ai.signals.filter((x) => !a.detected.includes(x) && !expected.includes(x));
    if (aiSignalsAdded.length) {
      a = raiseWithSignals(a, aiSignalsAdded, lang);
    }
    if (notice && input.ai.purpose === "asks") a = atLeast(a, "unclear", lang);
    if (input.ai.injectionSeen) a = atLeast(a, "suspicious", lang);
    // An unsure AI never lets a "looks normal" verdict stand as confidently safe.
    if (a.level === "likely_safe" && (input.ai.confidence === "low" || input.ai.needsClarification)) a = atLeast(a, "unclear", lang);
  }

  // Never lower: final level is at least the rules' level (defensive; every step above only raises).
  if (RANK[a.level] < RANK[rules.level]) a = rules;

  return {
    assessment: a,
    verdict: verdictFor(a.level),
    rulesLevel: rules.level,
    aiRaised: RANK[a.level] > RANK[beforeAi],
    ai: input.ai === undefined ? "not_asked" : input.ai === null ? "unavailable" : "used",
    aiSignalsAdded,
    links,
    injection,
    notice: a.level === "likely_safe" ? notice : null,
  };
}
