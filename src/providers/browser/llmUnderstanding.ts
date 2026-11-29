"use client";

// Browser side of the optional language-model understanding.
// Asks our server only when it says a model is configured; gives up after
// 3 seconds; re-validates the answer. Any problem → null (keyword rules).

import { validateHint, type UnderstandingHint } from "@/engine/hint";

let enabledPromise: Promise<boolean> | null = null;

export function llmEnabled(): Promise<boolean> {
  enabledPromise ??= fetch("/api/speech/status", { cache: "no-store" })
    .then((r) => r.json())
    .then((d: { llm?: boolean }) => Boolean(d.llm))
    .catch(() => false);
  return enabledPromise;
}

export async function getUnderstandingHint(
  text: string,
  language: string,
  context: { mode: string; question?: string },
): Promise<UnderstandingHint | null> {
  if (!(await llmEnabled())) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3_000);
  try {
    const res = await fetch("/api/understand", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text, language, ...context }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { enabled?: boolean; hint?: unknown };
    return data.enabled ? validateHint(data.hint) : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
