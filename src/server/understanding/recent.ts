import "server-only";

// Reads the last few conversation lines a browser sends along with a question.
// They are untrusted input: checked, shortened and redacted here, before any AI call.

import { redactSecrets } from "@/lib/redact";
import type { RecentTurn } from "./llm";

const MAX_TURNS = 4;
const MAX_CHARS = 240;

export function readRecent(raw: unknown): RecentTurn[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(-MAX_TURNS).flatMap((r: unknown): RecentTurn[] => {
    const o = (typeof r === "object" && r !== null ? r : {}) as Record<string, unknown>;
    if ((o.who !== "person" && o.who !== "samjho") || typeof o.text !== "string" || !o.text.trim()) return [];
    // Hide first, then shorten: cutting first could leave half a number that no longer looks like one.
    return [{ who: o.who, text: redactSecrets(o.text.slice(0, 2_000)).text.slice(0, MAX_CHARS) }];
  });
}
