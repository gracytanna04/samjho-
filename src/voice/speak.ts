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
import { markChunk } from "./timing";

const tts = new HttpSpeechOutput();

async function produce(chunk: string, language: LanguageCode, signal?: AbortSignal): Promise<Blob> {
  const cached = await getCachedAudio(language, chunk);
  if (cached) {
    markChunk(true);
    return cached;
  }
  const audio = await tts.speak(chunk, language, signal);
  markChunk(false);
  void putCachedAudio(language, chunk, audio);
  return audio;
}

export function speakText(text: string | string[], language: LanguageCode, signal?: AbortSignal): Promise<void> {
  const parts = Array.isArray(text) ? text : [text];
  const chunks = parts.flatMap((p) => splitIntoChunks(p));
  return playQueue(chunks.map((chunk) => () => produce(chunk, language, signal)));
}
