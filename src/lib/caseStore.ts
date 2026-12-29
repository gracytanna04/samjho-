// One open case, kept on this phone only (localStorage). It holds what the person
// typed into the complaint form, already redacted, and never an OTP, PIN or password.

import type { CaseFacts } from "./casePapers";

const KEY = "samjho.case.v1";

export type SavedCase = { facts: CaseFacts; savedAt: number };

export function loadCase(): SavedCase | null {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as SavedCase | null;
    return raw && typeof raw.savedAt === "number" && raw.facts && typeof raw.facts.when === "string" ? raw : null;
  } catch {
    return null;
  }
}

export function saveCase(facts: CaseFacts, now = Date.now()): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ facts, savedAt: now } satisfies SavedCase));
  } catch {
    /* storage full or blocked: the papers are still on screen */
  }
}

export function forgetCase(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to do */
  }
}
