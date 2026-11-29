"use client";

// speakText: turns text into speech chunk by chunk and plays it.
// The spoken words are exactly the text given (split at sentence ends).

import type { LanguageCode } from "@/i18n/languages";
import { HttpSpeechOutput } from "@/providers/browser/httpSpeech";
import { playQueue } from "@/lib/audioPlayer";
import { splitIntoChunks } from "./chunk";

const tts = new HttpSpeechOutput();

export function speakText(text: string, language: LanguageCode, signal?: AbortSignal): Promise<void> {
  const chunks = splitIntoChunks(text);
  return playQueue(chunks.map((chunk) => () => tts.speak(chunk, language, signal)));
}
