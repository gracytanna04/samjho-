// Provider-independent interfaces for speech and language AI.
// The app only talks to these interfaces, so we can swap Sarvam, a browser
// API or a demo implementation without rewriting screens.
//
// Implementations:
//   server/speech/sarvam.ts         Sarvam STT + TTS (server only, holds the key)
//   providers/browser/httpSpeech.ts calls our own /api/speech routes
//   providers/browser/keywordUnderstanding.ts deterministic topic detection

import type { LanguageCode } from "@/i18n/languages";
import type { Pace } from "@/voice/pace";

/** True for simulated/demo providers, so the UI can label them clearly. */
type ProviderBase = {
  readonly name: string;
  readonly isDemo: boolean;
};

export type Transcript = {
  text: string;
  language: LanguageCode;
};

/** Speech-to-text (STT). */
export interface SpeechInputProvider extends ProviderBase {
  supportsLanguage(language: LanguageCode): boolean;
  transcribe(audio: Blob, language: LanguageCode, signal?: AbortSignal): Promise<Transcript>;
}

/** Text-to-speech (TTS). A separate capability from STT. */
export interface SpeechOutputProvider extends ProviderBase {
  supportsLanguage(language: LanguageCode): boolean;
  speak(text: string, language: LanguageCode, signal?: AbortSignal, pace?: Pace): Promise<Blob>;
}

/** What the user is asking about, e.g. which banking concept. */
export type Intent = {
  conceptId: string | null;
  confidence: number;
};

/** AI-assisted language understanding. Never the only authority on safety. */
export interface LanguageUnderstandingProvider extends ProviderBase {
  detectIntent(text: string, language: LanguageCode): Promise<Intent>;
}
