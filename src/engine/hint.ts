// An optional "understanding hint" from a language model.
// It only helps Samjho understand WHAT the user wants (topic, command, intent)
// when the keyword rules found nothing. It never decides a safety level:
// the deterministic rules in safety.ts always do that.
// Isomorphic and dependency-free so the browser can re-check server output.

import { CONCEPTS, type ConceptId } from "@/content/concepts";
import { SAFETY_STRINGS, type SignalId } from "@/i18n/safety";

export const HINT_INTENTS = ["learn", "command", "safety", "answer", "revise", "smalltalk", "unknown"] as const;
export const HINT_COMMANDS = ["stop", "dont_understand", "repeat", "example", "story", "ask_question", "revise", "help", "yes", "no"] as const;

export type HintIntent = (typeof HINT_INTENTS)[number];
export type HintCommand = (typeof HINT_COMMANDS)[number];

export type UnderstandingHint = {
  intent: HintIntent;
  conceptId?: ConceptId;
  command?: HintCommand;
  safetySignals: SignalId[];
  needsClarification: boolean;
};

export const CONCEPT_IDS = CONCEPTS.map((c) => c.id) as ConceptId[];
export const SIGNAL_IDS = Object.keys(SAFETY_STRINGS.en.signalReadback) as SignalId[];

/** Strictly validates unknown JSON. Anything unexpected → null (use keywords). */
export function validateHint(raw: unknown): UnderstandingHint | null {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  const allowed = new Set(["intent", "conceptId", "command", "safetySignals", "needsClarification"]);
  if (Object.keys(o).some((k) => !allowed.has(k))) return null;
  if (!HINT_INTENTS.includes(o.intent as HintIntent)) return null;
  if (typeof o.needsClarification !== "boolean") return null;
  if (!Array.isArray(o.safetySignals) || o.safetySignals.length > 10) return null;
  if (!o.safetySignals.every((s) => SIGNAL_IDS.includes(s as SignalId))) return null;
  const hint: UnderstandingHint = {
    intent: o.intent as HintIntent,
    safetySignals: Array.from(new Set(o.safetySignals as SignalId[])),
    needsClarification: o.needsClarification,
  };
  if (o.conceptId !== undefined && o.conceptId !== null) {
    if (!CONCEPT_IDS.includes(o.conceptId as ConceptId)) return null;
    hint.conceptId = o.conceptId as ConceptId;
  }
  if (o.command !== undefined && o.command !== null) {
    if (!HINT_COMMANDS.includes(o.command as HintCommand)) return null;
    hint.command = o.command as HintCommand;
  }
  if (hint.intent === "command" && !hint.command) return null;
  return hint;
}

/** Canonical English phrase per command, understood by detectCommand(). */
export const COMMAND_PHRASE: Record<HintCommand, string> = {
  stop: "stop",
  dont_understand: "I don't understand",
  repeat: "repeat",
  example: "give me an example",
  story: "tell me a story",
  ask_question: "ask me a question",
  revise: "revise",
  help: "help",
  yes: "yes",
  no: "no",
};
