import "server-only";

import { NextResponse } from "next/server";
import { SpeechError, type SpeechErrorCode } from "@/lib/speechErrors";

const STATUS: Record<SpeechErrorCode, number> = {
  no_key: 503,
  auth: 502,
  timeout: 504,
  network: 502,
  empty_audio: 400,
  no_speech: 422,
  rate_limited: 429,
  bad_request: 400,
  provider_error: 502,
  mic_denied: 400,
  mic_unavailable: 400,
  playback_failed: 500, // browser-only; never sent by the server
};

/** Turns any thrown error into a safe JSON error response (no details leaked). */
export function errorResponse(err: unknown): NextResponse {
  const code: SpeechErrorCode = err instanceof SpeechError ? err.code : "provider_error";
  // Log only the code, never request content.
  console.warn(`[speech] request failed: ${code}`);
  return NextResponse.json({ error: code }, { status: STATUS[code] });
}
