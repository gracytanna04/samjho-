"use client";

// Graceful degradation: after the voice service fails (down, key rejected,
// budget used up, too slow), stop asking it for a while. Samjho carries on as
// text, and lesson lines already in the audio cache still play.
// Nothing here is stored on a server; it lives in this tab's memory only.

import type { SpeechErrorCode } from "@/lib/speechErrors";

const REST_MS: Partial<Record<SpeechErrorCode, number>> = {
  provider_error: 2 * 60_000,
  timeout: 2 * 60_000,
  auth: 10 * 60_000,
  no_key: 10 * 60_000,
  budget_exhausted: 60 * 60_000,
  rate_limited: 30_000,
};

let restingUntil = 0;
let reason: SpeechErrorCode | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** Call when a voice request failed. Returns true if voice is now resting. */
export function noteVoiceFailure(code: SpeechErrorCode, now = Date.now()): boolean {
  const ms = REST_MS[code];
  if (!ms) return false;
  restingUntil = Math.max(restingUntil, now + ms);
  reason = code;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    emit(); // banner disappears when the rest period ends
  }, restingUntil - now + 50);
  emit();
  return true;
}

/** Pure check (safe to call while rendering). */
export function isVoiceResting(now = Date.now()): boolean {
  return restingUntil > now;
}

export function voiceRestingReason(): SpeechErrorCode | null {
  return isVoiceResting() ? reason : null;
}

export function subscribeVoiceHealth(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** For tests. */
export function resetVoiceHealth() {
  restingUntil = 0;
  reason = null;
  emit();
}
