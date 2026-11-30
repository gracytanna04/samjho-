import "server-only";

// Checks every incoming request BEFORE anything is sent to a provider.

import { isAvailableLanguage, type LanguageCode } from "@/i18n/languages";
import { LANGUAGE_MATRIX, matrixEntry } from "@/config/languages";
import { SpeechError } from "@/lib/speechErrors";

export const MAX_AUDIO_SECONDS = 30; // Sarvam's REST STT is meant for clips under 30 s
export const MAX_AUDIO_BYTES = 3 * 1024 * 1024; // 30 s of 48 kHz mono 16-bit WAV ≈ 2.9 MB; webm/opus is far smaller
export const MIN_AUDIO_BYTES = 1024; // anything smaller is effectively empty
export const MAX_TTS_CHARS = 2500; // Sarvam's per-request limit; longer text is split into pieces anyway

/** App language for UI-facing routes (only languages with content). */
export function validateLanguage(value: unknown): LanguageCode {
  if (!isAvailableLanguage(value)) throw new SpeechError("bad_request");
  return value;
}

/**
 * STT language: a Samjho id ("gu"), a Sarvam code ("gu-IN") or "unknown" (auto-detect).
 * Returns the Sarvam code to send.
 */
export function validateSttLanguage(value: unknown): string {
  if (value === undefined || value === null || value === "" || value === "unknown") return "unknown";
  if (typeof value !== "string") throw new SpeechError("bad_request");
  const byId = matrixEntry(value);
  if (byId) return byId.sttCode;
  if (LANGUAGE_MATRIX.some((l) => l.sttCode === value)) return value;
  throw new SpeechError("bad_request");
}

/** TTS language: a Samjho id or Sarvam code for a language that has a Sarvam voice. Returns the id. */
export function validateTtsLanguage(value: unknown): string {
  if (typeof value !== "string") throw new SpeechError("bad_request");
  const entry = matrixEntry(value) ?? LANGUAGE_MATRIX.find((l) => l.ttsCode === value);
  if (!entry?.ttsCode) throw new SpeechError("bad_request");
  return entry.id;
}

export function validateSpeaker(value: unknown): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string" || !/^[a-z0-9_]{2,48}$/.test(value)) throw new SpeechError("bad_request");
  return value;
}

/** Duration of a PCM WAV file in seconds, or null if it is not a readable WAV. */
export function wavSeconds(bytes: Uint8Array, totalBytes: number = bytes.length): number | null {
  if (bytes.length < 44) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = (o: number) => String.fromCharCode(bytes[o], bytes[o + 1], bytes[o + 2], bytes[o + 3]);
  if (tag(0) !== "RIFF" || tag(8) !== "WAVE") return null;
  let offset = 12;
  let byteRate = 0;
  while (offset + 8 <= bytes.length) {
    const id = tag(offset);
    const size = view.getUint32(offset + 4, true);
    if (id === "fmt ") byteRate = view.getUint32(offset + 16, true);
    if (id === "data") return byteRate > 0 ? Math.min(size, totalBytes - offset - 8) / byteRate : null;
    offset += 8 + size + (size % 2);
  }
  return null;
}

/**
 * Checks size, type and (when we can tell) length.
 * WAV length is read from the header; for compressed audio we trust the
 * browser's own 30 s recording cap plus the optional `durationMs` it sends,
 * and the byte limit.
 */
export async function validateAudio(file: unknown, durationMs?: unknown): Promise<Blob> {
  if (!(file instanceof Blob)) throw new SpeechError("bad_request");
  if (file.size < MIN_AUDIO_BYTES) throw new SpeechError("empty_audio");
  if (file.size > MAX_AUDIO_BYTES) throw new SpeechError("too_long");
  if (file.type && !file.type.startsWith("audio/") && !file.type.startsWith("video/webm")) {
    throw new SpeechError("bad_request");
  }
  const declared = Number(durationMs);
  if (durationMs != null && durationMs !== "" && Number.isFinite(declared) && declared > MAX_AUDIO_SECONDS * 1000 + 500) {
    throw new SpeechError("too_long");
  }
  const head = new Uint8Array(await file.slice(0, Math.min(file.size, 64 * 1024)).arrayBuffer());
  const secs = wavSeconds(head, file.size);
  if (secs !== null && secs > MAX_AUDIO_SECONDS + 0.5) throw new SpeechError("too_long");
  return file;
}

export function validateText(value: unknown): string {
  if (typeof value !== "string") throw new SpeechError("bad_request");
  const text = value.trim();
  if (!text || text.length > MAX_TTS_CHARS) throw new SpeechError("bad_request");
  return text;
}

const SCRIPT: Record<string, RegExp> = {
  hi: /[ऀ-ॿ]/, mr: /[ऀ-ॿ]/, bn: /[ঀ-৿]/, pa: /[਀-੿]/, gu: /[઀-૿]/,
  od: /[଀-୿]/, ta: /[஀-௿]/, te: /[ఀ-౿]/, kn: /[ಀ-೿]/, ml: /[ഀ-ൿ]/,
};

/**
 * A preview language shows unlocked safety lines in English (+ locked Hindi), never as an
 * unchecked translation. Such a line has none of the language's own script, so it is read
 * with the Hindi voice (if it has Hindi) or the English voice, not a Tamil voice reading English.
 */
export function voiceLanguageFor(text: string, langId: string): string {
  const own = SCRIPT[langId];
  if (!own || langId === "gu" || langId === "hi" || own.test(text)) return langId;
  return SCRIPT.hi.test(text) ? "hi" : "en";
}

/**
 * Glossary words are shown with their Gujarati spelling on first mention, e.g. "OTP (ઓટીપી)".
 * The voice says the word once: the bracketed spelling is dropped before text-to-speech.
 */
export function spokenText(text: string): string {
  return text.replace(/\b(OTP|UPI PIN|UPI|PIN|CVV|KYC|ATM)\s*\([\u0A80-\u0AFF\u0900-\u097F ]{1,24}\)/g, "$1");
}
