// Error codes shared by the server routes and the browser, so the UI can show
// a clear, translated message for each kind of failure.

import type { UiStrings } from "@/i18n/ui";

export type SpeechErrorCode =
  | "no_key" // live mode not configured
  | "auth" // API key rejected by provider
  | "timeout"
  | "network"
  | "empty_audio" // recording too short / no bytes
  | "too_long" // recording over 30 s or too many bytes
  | "no_speech" // provider returned an empty transcript
  | "rate_limited"
  | "budget_exhausted" // today's voice budget is used up: text only until tomorrow
  | "bad_request"
  | "provider_error"
  | "mic_denied"
  | "mic_unavailable"
  | "playback_failed"; // audio arrived but the device could not play it

export const SPEECH_ERROR_CODES: readonly SpeechErrorCode[] = [
  "no_key",
  "auth",
  "timeout",
  "network",
  "empty_audio",
  "too_long",
  "no_speech",
  "rate_limited",
  "budget_exhausted",
  "bad_request",
  "provider_error",
  "mic_denied",
  "mic_unavailable",
  "playback_failed",
];

export function isSpeechErrorCode(value: unknown): value is SpeechErrorCode {
  return SPEECH_ERROR_CODES.includes(value as SpeechErrorCode);
}

export class SpeechError extends Error {
  constructor(public readonly code: SpeechErrorCode, message?: string) {
    super(message ?? code);
    this.name = "SpeechError";
  }
}

export function speechErrorMessage(code: SpeechErrorCode, t: UiStrings): string {
  switch (code) {
    case "mic_denied": return t.errMicDenied;
    case "mic_unavailable": return t.errMicUnavailable;
    case "no_speech": return t.errNoSpeech;
    case "empty_audio": return t.errEmptyAudio;
    case "too_long": return t.errTooLong;
    case "timeout": return t.errTimeout;
    case "network": return t.errNetwork;
    case "auth": return t.errAuth;
    case "rate_limited": return t.errRateLimited;
    case "budget_exhausted": return t.errBudget;
    case "bad_request": return t.errBadRequest;
    case "no_key": return t.errNoKey;
    case "provider_error": return t.errProvider;
    case "playback_failed": return t.errPlayback;
  }
}
