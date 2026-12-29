// The case agent: what happens between "Check it" and the answer.
//
// Every step below is a real piece of work, and the screen shows a step only when
// that work has started or finished. There is no timer and no made-up delay: the
// rule steps finish in a few milliseconds, the translation and AI steps take as
// long as the network takes. "AI explains, rules decide" holds: the AI step can
// only add warning signs through decideHybrid, never lower what the rules said.
//
// Dependencies are passed in so the runner can be tested without a browser.

import { redactSecrets } from "@/lib/redact";
import { checkLinks, type LinkFinding } from "@/engine/linkCheck";
import { decideHybrid, type AiOpinion, type HybridResult } from "@/engine/hybrid";
import { answerInsteadOfCheck, type Turn } from "@/engine/conversation";
import { getCaseStrings, type CaseStepKind } from "@/i18n/caseStrings";
import type { SafetyLang } from "@/i18n/safety";
import type { UnderstandingHint } from "@/engine/hint";

export type CaseStepState = "running" | "done" | "skipped" | "failed";

export type CaseEvent = {
  kind: CaseStepKind;
  state: CaseStepState;
  /** What the step found, in the person's language. Empty while running. */
  note: string;
  /** When this state began (ms since epoch). */
  at: number;
};

export type CaseDeps = {
  toEngineText: (text: string, lang: string) => Promise<string>;
  llmEnabled: () => Promise<boolean>;
  getHint: (text: string, lang: string) => Promise<UnderstandingHint | null>;
  online: () => boolean;
  now?: () => number;
};

export type CaseOutcome =
  | { type: "answer"; turn: Turn }
  | { type: "verdict"; hybrid: HybridResult; engineText: string; redactedText: string };

/** A screenshot already read on the server: its words, an English version, its links and the AI's validated opinion. */
export type PhotoInput = { englishText: string; links: LinkFinding[]; ai: AiOpinion | null };

export class CaseStopped extends Error {
  constructor() {
    super("stopped");
    this.name = "CaseStopped";
  }
}

export async function runCase(
  text: string,
  lang: SafetyLang,
  deps: CaseDeps,
  emit: (e: CaseEvent) => void,
  signal?: AbortSignal,
  photo?: PhotoInput,
): Promise<CaseOutcome> {
  const n = getCaseStrings(lang).note;
  const now = deps.now ?? Date.now;
  const step = (kind: CaseStepKind, state: CaseStepState, note = "") => emit({ kind, state, note, at: now() });
  const check = () => {
    if (signal?.aborted) throw new CaseStopped();
  };

  // 1. Read (and, for Hindi, translate for the English rules).
  check();
  step("read", "running");
  const engineText = photo ? text : await deps.toEngineText(text, lang);
  check();
  step("read", "done", photo ? n.readPhoto : engineText !== text ? n.readTranslated : n.readSame);

  // A plain banking question ("how do I block my card?") gets an answer, not a verdict.
  const reply = photo ? null : answerInsteadOfCheck(engineText, lang);
  if (reply) {
    step("decide", "done", n.decided);
    return { type: "answer", turn: reply.turn };
  }

  // 2. Hide secrets before anything is shown or sent.
  step("hide", "running");
  const red = redactSecrets(text);
  step("hide", "done", red.redacted ? n.hid : n.hidNone);

  // 3. Links.
  step("links", "running");
  const links = photo ? photo.links : checkLinks(text);
  step("links", "done", links.length ? n.links(links.length, links.map((l) => l.host).slice(0, 3).join(", ")) : n.linksNone);

  // 4. Rules.
  step("rules", "running");
  const extra = photo ? { translatedText: photo.englishText, links: photo.links } : {};
  let hybrid = decideHybrid({ text, engineText, lang, ...extra });
  const signs = hybrid.assessment.detected.length;
  step("rules", "done", hybrid.notice ? n.notice : signs ? n.signs(signs) : n.signsNone);

  // 5. Optional AI second look. It can add warning signs only.
  check();
  if (photo) {
    // The AI already read the picture on the server; its opinion can only add warning signs.
    hybrid = decideHybrid({ text, engineText, lang, ...extra, ai: photo.ai });
    step("ai", photo.ai ? "done" : "failed", photo.ai ? (hybrid.aiSignalsAdded.length ? n.aiAdded(hybrid.aiSignalsAdded.length) : n.aiNothing) : n.aiNoAnswer);
  } else if (!deps.online()) {
    step("ai", "skipped", n.aiOff);
  } else if (!(await deps.llmEnabled())) {
    check();
    step("ai", "skipped", n.aiOff);
  } else {
    step("ai", "running");
    let hint: UnderstandingHint | null = null;
    try {
      hint = await deps.getHint(red.text, lang);
    } catch {
      hint = null;
    }
    check();
    if (!hint) {
      hybrid = decideHybrid({ text, engineText, lang, ai: null });
      step("ai", "failed", n.aiNoAnswer);
    } else {
      const ai: AiOpinion = {
        signals: hint.safetySignals,
        confidence: hint.needsClarification || hint.intent === "unknown" ? "low" : "medium",
        needsClarification: hint.needsClarification,
      };
      hybrid = decideHybrid({ text, engineText, lang, ai });
      step("ai", "done", hybrid.aiSignalsAdded.length ? n.aiAdded(hybrid.aiSignalsAdded.length) : n.aiNothing);
    }
  }

  // 6. Decide.
  step("decide", "done", n.decided);
  return { type: "verdict", hybrid, engineText, redactedText: hybrid.assessment.redactedText };
}

/** Canonical English words added to the rules' text when the person answers the one question. */
export const ANSWER_WORDS = {
  code: "They asked me for my OTP and PIN.",
  link: "They asked me to click a link and install an app.",
  money: "They asked me to send money.",
  nothing: "",
} as const;
