// Carries one checked message from the Check page to Talk, so the person does not repeat it.
// The text is already redacted. It stays in this browser tab and is deleted as soon as Talk reads it.

import type { CheckedMessage } from "@/engine/conversation";
import type { Verdict } from "@/engine/hybrid";
import { redactSecrets } from "./redact";

const KEY = "samjho.checked.v1";
const VERDICTS: Verdict[] = ["stop", "caution", "cant_tell", "safe_looking"];
const MAX_CHARS = 1_000;

export function keepCheckedMessage(m: CheckedMessage): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ verdict: m.verdict, text: redactSecrets(m.text).text.slice(0, MAX_CHARS) }));
  } catch {
    // storage blocked: Talk simply opens without the message
  }
}

export function takeCheckedMessage(): CheckedMessage | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    const o = JSON.parse(raw ?? "null") as Partial<CheckedMessage> | null;
    if (!o || typeof o.text !== "string" || !o.text.trim() || !VERDICTS.includes(o.verdict as Verdict)) return null;
    return { text: o.text.slice(0, MAX_CHARS), verdict: o.verdict as Verdict };
  } catch {
    return null;
  }
}
