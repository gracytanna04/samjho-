import "server-only";

// Optional language-understanding provider (OFF unless LLM_PROVIDER is set).
// It turns a redacted utterance into a small, schema-checked JSON hint:
//   { intent, conceptId?, command?, safetySignals[], needsClarification }
// It never sees secrets (the caller redacts first), never writes what Samjho
// says, and never decides the safety level. On any failure it returns null and
// Samjho uses its keyword rules.

import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { CONCEPT_IDS, HINT_COMMANDS, HINT_INTENTS, SIGNAL_IDS, validateHint, type UnderstandingHint } from "@/engine/hint";

export type LlmConfig = {
  provider: "anthropic";
  apiKey: string;
  model: string;
  timeoutMs: number;
  /** Requests per minute per client on /api/understand and /api/grade (RATE_LIMIT_PER_MINUTE, default 30). */
  perMinute: number;
  /** Estimated model tokens per day for this server instance (LLM_DAILY_TOKEN_BUDGET, default 200000). */
  dailyTokens: number;
};

/** Upper bound on reply tokens for one call (used for the daily budget estimate too). */
export const LLM_MAX_OUTPUT_TOKENS = 1024;

const positiveInt = (v: string | undefined, fallback: number) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : fallback;
};

export function getLlmConfig(): LlmConfig | null {
  const provider = process.env.LLM_PROVIDER?.trim().toLowerCase();
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (provider !== "anthropic" || !apiKey) return null;
  return {
    provider: "anthropic",
    apiKey,
    model: process.env.LLM_MODEL?.trim() || "claude-opus-5-5",
    timeoutMs: 6_000,
    perMinute: positiveInt(process.env.RATE_LIMIT_PER_MINUTE, 30),
    dailyTokens: positiveInt(process.env.LLM_DAILY_TOKEN_BUDGET, 200_000),
  };
}

const HintSchema = z.object({
  intent: z.enum(HINT_INTENTS),
  conceptId: z.enum(CONCEPT_IDS as [string, ...string[]]).nullable(),
  command: z.enum(HINT_COMMANDS).nullable(),
  safetySignals: z.array(z.enum(SIGNAL_IDS as [string, ...string[]])),
  needsClarification: z.boolean(),
});

const SYSTEM = `You classify one short utterance from a user of Samjho, a banking-literacy and scam-safety voice app for India.
Users speak Gujarati, English, Hindi or a mix, often romanised and informal. Transcripts may contain speech-recognition errors.
Return only the JSON fields. Do not answer the user.

intent:
- learn: wants a banking topic explained
- command: controls the lesson (repeat, example, story, ask me a question, I don't understand, stop, yes, no, help, revise)
- safety: describes a call, message, link, app or request that may be a scam
- answer: is answering a quiz question Samjho asked
- revise: wants to revise what they learned
- smalltalk / unknown: anything else
conceptId: the topic if one clearly applies, else null. Topics: ${CONCEPT_IDS.join(", ")}.
command: only when intent is command, else null.
safetySignals: only signals the user actually described. Allowed: ${SIGNAL_IDS.join(", ")}.
needsClarification: true if you cannot tell what they mean.
Never invent facts. If unsure, use intent "unknown".`;

export async function interpretUtterance(
  text: string,
  lang: string,
  context: { mode: string; question?: string },
  config: LlmConfig,
): Promise<UnderstandingHint | null> {
  const client = new Anthropic({ apiKey: config.apiKey, timeout: config.timeoutMs, maxRetries: 0 });
  try {
    const response = await client.beta.messages.parse({
      model: config.model,
      max_tokens: LLM_MAX_OUTPUT_TOKENS,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: betaZodOutputFormat(HintSchema) },
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: `App language: ${lang}. Conversation mode: ${context.mode}.${
            context.question ? ` Samjho just asked: "${context.question}".` : ""
          }\nUtterance: """${text.slice(0, 500)}"""`,
        },
      ],
    });
    if (response.stop_reason === "refusal" || !response.parsed_output) return null;
    return validateHint(response.parsed_output);
  } catch {
    return null; // network, timeout, rate limit, bad output → keyword rules
  }
}

// ---------------------------------------------------------------------------
// Optional teach-back grader (OFF unless LLM_GRADER=on as well as LLM_PROVIDER).
// Returns, per rubric idea, { covered, contradicted, evidence }. Samjho uses it
// ONLY to decide whether to ask one follow-up question. It can never pass an
// answer: the deterministic grader (src/engine/grader.ts) always decides.
// ---------------------------------------------------------------------------

export function llmGraderEnabled(): boolean {
  return getLlmConfig() !== null && process.env.LLM_GRADER?.trim().toLowerCase() === "on";
}

const GradeSchema = z.object({
  points: z.array(z.object({ pointId: z.string(), covered: z.boolean(), contradicted: z.boolean(), evidence: z.string() })),
});

const GRADE_SYSTEM = `You check one short spoken answer from an older adult learning banking safety in India.
They may speak Gujarati, Hindi, English or a mix, informally, with speech-recognition errors.
For EACH rubric idea, report:
- covered: the answer clearly expresses the idea (meaning, not exact words).
- contradicted: the answer says the opposite anywhere, including after "but", "actually", "except", "પણ", or as a condition ("if the bank asks, give it").
- evidence: at most 12 words quoted from the answer, or "" if none.
Be strict. If unsure, covered = false. Never invent words the person did not say.`;

export type LlmPointGradeOut = { pointId: string; covered: boolean; contradicted: boolean; evidence: string };

export async function gradeTeachBack(
  text: string,
  lang: string,
  question: string,
  points: { id: string; label: string }[],
  config: LlmConfig,
): Promise<LlmPointGradeOut[] | null> {
  const client = new Anthropic({ apiKey: config.apiKey, timeout: config.timeoutMs, maxRetries: 0 });
  try {
    const response = await client.beta.messages.parse({
      model: config.model,
      max_tokens: LLM_MAX_OUTPUT_TOKENS,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: betaZodOutputFormat(GradeSchema) },
      system: GRADE_SYSTEM,
      messages: [
        {
          role: "user",
          content: `Language: ${lang}\nQuestion: "${question.slice(0, 300)}"\nRubric ideas:\n${points
            .map((p) => `- ${p.id}: ${p.label.slice(0, 160)}`)
            .join("\n")}\nAnswer: """${text.slice(0, 600)}"""`,
        },
      ],
    });
    if (response.stop_reason === "refusal" || !response.parsed_output) return null;
    const ids = new Set(points.map((p) => p.id));
    return response.parsed_output.points
      .filter((p) => ids.has(p.pointId))
      .map((p) => ({ ...p, evidence: p.evidence.slice(0, 120) }));
  } catch {
    return null;
  }
}
