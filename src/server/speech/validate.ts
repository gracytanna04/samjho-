import "server-only";

// Checks every incoming request before anything is sent to a provider.

import { isAvailableLanguage, type LanguageCode } from "@/i18n/languages";
import { SpeechError } from "@/lib/speechErrors";

export const MAX_AUDIO_BYTES = 5 * 1024 * 1024; // ~5 MB, far more than 30 s of speech
export const MIN_AUDIO_BYTES = 1024; // anything smaller is effectively empty
export const MAX_TTS_CHARS = 1000; // provider allows 2,500; our answers are short

export function validateLanguage(value: unknown): LanguageCode {
  if (!isAvailableLanguage(value)) throw new SpeechError("bad_request");
  return value;
}

export function validateAudio(file: unknown): Blob {
  if (!(file instanceof Blob)) throw new SpeechError("bad_request");
  if (file.size < MIN_AUDIO_BYTES) throw new SpeechError("empty_audio");
  if (file.size > MAX_AUDIO_BYTES) throw new SpeechError("bad_request");
  if (file.type && !file.type.startsWith("audio/") && !file.type.startsWith("video/webm")) {
    throw new SpeechError("bad_request");
  }
  return file;
}

export function validateText(value: unknown): string {
  if (typeof value !== "string") throw new SpeechError("bad_request");
  const text = value.trim();
  if (!text || text.length > MAX_TTS_CHARS) throw new SpeechError("bad_request");
  return text;
}
