import "server-only";

// Tiny live check of the Sarvam key: one short TTS call, then STT of that audio.
// Returns booleans and timings only. NEVER returns or logs the key.

import { getServerConfig } from "@/server/config";
import { SpeechError } from "@/lib/speechErrors";
import { SarvamTtsProvider } from "./sarvam";
import { createSttProvider } from "./groqStt";

export type Health = {
  keyPresent: boolean;
  mode: "live" | "demo";
  sttOk: boolean;
  ttsOk: boolean;
  ttsMs?: number;
  sttMs?: number;
  /** Error codes only (e.g. "auth"), never provider text. */
  ttsError?: string;
  sttError?: string;
  /** Setup problems by variable name (no values). */
  problems: string[];
  checkedAt: string;
};

let cache: { at: number; value: Health } | null = null;
const CACHE_MS = 60_000; // at most one paid check per minute per instance

export async function checkHealth(fetchImpl: typeof fetch = fetch, now = Date.now()): Promise<Health> {
  if (cache && now - cache.at < CACHE_MS) return cache.value;
  const config = getServerConfig();
  const keyPresent = Boolean(process.env.SARVAM_API_KEY?.trim());
  const value: Health = { keyPresent, mode: config.voiceMode, sttOk: false, ttsOk: false, problems: config.problems, checkedAt: new Date(now).toISOString() };

  if (config.sarvam) {
    try {
      const tts = await new SarvamTtsProvider(config.sarvam, fetchImpl).synthesize("નમસ્તે.", "gu");
      value.ttsOk = tts.audio.byteLength > 0;
      value.ttsMs = tts.ms;
      try {
        const blob = new Blob([tts.audio as BlobPart], { type: tts.mime });
        const stt = await createSttProvider(config, fetchImpl).transcribe(blob, "gu-IN");
        value.sttOk = stt.transcript.length > 0;
        value.sttMs = stt.ms;
      } catch (err) {
        value.sttError = err instanceof SpeechError ? err.code : "provider_error";
      }
    } catch (err) {
      value.ttsError = err instanceof SpeechError ? err.code : "provider_error";
    }
  }
  cache = { at: now, value };
  return value;
}

export function resetHealthCacheForTests() {
  cache = null;
}
