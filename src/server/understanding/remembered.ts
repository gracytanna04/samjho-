import "server-only";

// The first question of a conversation is often one that many people ask ("what is a pension?").
// When the AI has answered exactly those words in that language today, the same answer is given again:
// it is as good as a new one, comes at once, and saves a call on an AI plan with few calls.
//
// Only for a question with nothing before it. Anything later in a conversation depends on what was said, so it always goes to the AI.
// Kept in this server instance's memory for a day. The question itself is not kept, only a hash of it (already redacted by the route).

import { createHash } from "node:crypto";
import type { Answer } from "./llm";

const KEEP_MS = 86_400_000;
const MAX_KEPT = 300;
const kept = new Map<string, { value: Answer; until: number }>();

export function questionKey(text: string, lang: string, topic: string | null): string {
  const words = text.normalize("NFC").toLowerCase().replace(/[\p{P}\p{S}\s]+/gu, " ").trim();
  return createHash("sha256").update(`${lang}|${topic ?? ""}|${words}`).digest("hex");
}

export function rememberedAnswer(key: string, now = Date.now()): Answer | null {
  const hit = kept.get(key);
  return hit && hit.until > now ? hit.value : null;
}

export function rememberAnswer(key: string, value: Answer, now = Date.now()): void {
  kept.delete(key);
  kept.set(key, { value, until: now + KEEP_MS });
  if (kept.size > MAX_KEPT) kept.delete(kept.keys().next().value!);
}

export function resetRememberedForTests(): void {
  kept.clear();
}
