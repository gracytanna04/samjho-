import "server-only";

import { NextResponse } from "next/server";
import { SpeechError, type SpeechErrorCode } from "@/lib/speechErrors";
import { logEvent } from "@/server/monitor";

const STATUS: Record<SpeechErrorCode, number> = {
  no_key: 503,
  auth: 502,
  timeout: 504,
  network: 502,
  empty_audio: 400,
  too_long: 413,
  no_speech: 422,
  rate_limited: 429,
  budget_exhausted: 503,
  bad_request: 400,
  provider_error: 502,
  mic_denied: 400,
  mic_unavailable: 400,
  playback_failed: 500, // browser-only; never sent by the server
};

/** Developer-only hints. Shown only outside production. Never contain secret values. */
const DEV_HINT: Partial<Record<SpeechErrorCode, string>> = {
  no_key: "SARVAM_API_KEY is missing — add it to .env.local and restart (or VOICE_MODE=demo is set).",
  auth: "Sarvam rejected the key (401/403). Check SARVAM_API_KEY in .env.local, then restart the server.",
  rate_limited: "Sarvam returned 429 twice, or this server's per-minute rate limit was reached.",
  budget_exhausted: "This server's daily budget (SARVAM_DAILY_CHAR_BUDGET / SARVAM_DAILY_STT_BUDGET) is used up. Resets at midnight UTC.",
  timeout: "Sarvam did not answer within 8 s, twice.",
  provider_error: "Sarvam returned 5xx (or an unreadable answer), twice.",
  network: "Could not reach Sarvam (network / DNS / proxy).",
};

/**
 * Turns any thrown error into a safe JSON error: { error: code } (+ devHint in development).
 * Users never see raw provider errors; the browser maps the code to a friendly,
 * translated sentence ("Voice is resting. You can type instead.").
 */
export function errorResponse(err: unknown, route = "speech"): NextResponse {
  const code: SpeechErrorCode = err instanceof SpeechError ? err.code : "provider_error";
  logEvent(code === "provider_error" || code === "auth" ? "error" : "warn", `${route}.failed`, { code }); // code only, never request content
  const body: { error: SpeechErrorCode; devHint?: string } = { error: code };
  if (process.env.NODE_ENV !== "production" && DEV_HINT[code]) body.devHint = DEV_HINT[code];
  return NextResponse.json(body, { status: STATUS[code], headers: { "cache-control": "no-store" } });
}
