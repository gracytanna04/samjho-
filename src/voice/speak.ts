"use client";

// speakText: turns text into speech chunk by chunk and plays it.
// The spoken words are exactly the text given (split at sentence ends).
// Fixed lesson lines come from the audio cache when available.
// Pass an array to keep separate turns in separate chunks (better cache hits).

import type { LanguageCode } from "@/i18n/languages";
import { HttpSpeechOutput } from "@/providers/browser/httpSpeech";
import { playQueue } from "@/lib/audioPlayer";
import { splitIntoChunks } from "./chunk";
import { getCachedAudio, putCachedAudio } from "./audioCache";
import { getPace } from "./pace";
import { markChunk } from "./timing";
import { SpeechError } from "@/lib/speechErrors";
import { isVoiceResting, noteVoiceFailure, voiceRestingReason } from "./voiceHealth";

const tts = new HttpSpeechOutput();

async function produce(chunk: string, language: LanguageCode, signal?: AbortSignal): Promise<Blob> {
  const pace = getPace();
  const cached = await getCachedAudio(language, chunk, pace);
  if (cached) {
    markChunk(true);
    return cached;
  }
  // Voice is resting after a failure: don't keep calling a service that is down.
  if (isVoiceResting()) throw new SpeechError(voiceRestingReason() ?? "provider_error");
  let audio: Blob;
  try {
    audio = await tts.speak(chunk, language, signal, pace);
  } catch (err) {
    if (err instanceof SpeechError) noteVoiceFailure(err.code);
    throw err;
  }
  markChunk(false);
  void putCachedAudio(language, chunk, audio, pace);
  return audio;
}

export function speakText(text: string | string[], language: LanguageCode, signal?: AbortSignal): Promise<void> {
  const parts = Array.isArray(text) ? text : [text];
  const chunks = parts.flatMap((p) => splitIntoChunks(p));
  return playQueue(chunks.map((chunk) => () => produce(chunk, language, signal)));
}

/**
 * Fetch a line's audio into the on-device cache without playing it, so the
 * first tap plays instantly (used for the first-open welcome line).
 */
export async function prefetchSpeech(text: string, language: LanguageCode): Promise<void> {
  if (isVoiceResting()) return;
  const pace = getPace();
  for (const chunk of splitIntoChunks(text)) {
    if (await getCachedAudio(language, chunk, pace)) continue;
    try {
      const audio = await tts.speak(chunk, language, undefined, pace);
      void putCachedAudio(language, chunk, audio, pace);
    } catch {
      return; // the tap will simply fetch it then
    }
  }
}
