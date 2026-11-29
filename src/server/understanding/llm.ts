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

export type LlmConfig = { provider: "anthropic"; apiKey: string; model: string; timeoutMs: number };

export function getLlmConfig(): LlmConfig | null {
  const provider = process.env.LLM_PROVIDER?.trim().toLowerCase();
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (provider !== "anthropic" || !apiKey) return null;
  return {
    provider: "anthropic",
    apiKey,
    model: process.env.LLM_MODEL?.trim() || "claude-opus-5-5",
    timeoutMs: 6_000,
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
      max_tokens: 1024,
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
