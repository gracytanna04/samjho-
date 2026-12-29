// Every language Samjho plans to support, and how ready each one really is.
//
// Three separate questions, tracked separately:
//   1. Can the speech service HEAR it? (speech-to-text)
//   2. Can the speech service SPEAK it? (text-to-speech)
//   3. Is OUR content written, reviewed and tested in it? (contentReady)
// A language only appears in the selector when `available` is true, which
// requires (3). Speech support alone never makes a language ready.
// Speech support checked against Sarvam docs on 29 Nov 2026.

import { LANGUAGE_MATRIX, type LiveStatus, type UserFacing } from "@/config/languages";
import { guLanguageAllowed } from "@/content/contentGate";

export type LanguageCode = "gu" | "en" | "hi" | "mr" | "bn" | "ta" | "te" | "kn" | "pa" | "ml" | "od";

export type LanguageInfo = {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  /** Rollout phase from the product plan. */
  phase: 1 | 2 | 3;
  /** Selectable in the app: our text content exists (lessons work by text and demo). */
  available: boolean;
  /** Text is machine-translated live by Sarvam: offered only when the server can translate. */
  machine: boolean;
  /** Has a fluent native speaker reviewed the text? */
  nativeReviewed: boolean;
  /** Our banking content packs and UI text exist for this language. */
  contentReady: boolean;
  sttSupported: boolean;
  ttsSupported: boolean;
  /** BCP-47 code used by the speech provider. */
  speechCode: string;
  /** Voice status from the language matrix: "available" only after a passed live test. */
  voice: UserFacing;
  liveStatus: LiveStatus;
};

const APP_CODES: LanguageCode[] = ["gu", "en", "hi", "mr", "bn", "ta", "te", "kn", "pa", "ml", "od"];

/** Samjho starts with these three only. Other languages stay in the matrix for later but are not offered or listed. */
export const LAUNCH_LANGUAGES: LanguageCode[] = ["gu", "en", "hi"];

/** Built from the language matrix (src/config/languages.ts): the single source of truth. */
export const LANGUAGES: LanguageInfo[] = APP_CODES.map((code) => {
  const m = LANGUAGE_MATRIX.find((l) => l.id === code);
  if (!m) throw new Error(`language ${code} missing from the matrix`);
  // In production (strict gate) Gujarati appears only once reviewers approve it.
  const contentReady = m.contentStatus !== "none" && (code !== "gu" || guLanguageAllowed());
  return {
    code,
    nativeName: m.nativeName,
    englishName: m.englishName,
    phase: m.phase,
    available: contentReady && LAUNCH_LANGUAGES.includes(code),
    nativeReviewed: m.contentStatus === "native_reviewed",
    machine: m.contentStatus === "machine_draft",
    contentReady,
    sttSupported: true,
    ttsSupported: m.ttsCode !== null,
    speechCode: m.sttCode,
    voice: m.userFacing,
    liveStatus: m.liveStatus,
  };
});

/** Gujarati first; English only while Gujarati is held back by the review gate. */
export const DEFAULT_LANGUAGE: LanguageCode = LANGUAGES.find((l) => l.code === "gu")?.contentReady ? "gu" : "en";

export function availableLanguages(): LanguageInfo[] {
  return LANGUAGES.filter((l) => l.available && l.contentReady);
}

/** Launch languages that are not ready yet (for example Gujarati held back by review). Later languages are not listed. */
export function plannedLanguages(): LanguageInfo[] {
  return LANGUAGES.filter((l) => LAUNCH_LANGUAGES.includes(l.code) && (!l.available || !l.contentReady));
}

export function isAvailableLanguage(value: unknown): value is LanguageCode {
  return availableLanguages().some((l) => l.code === value);
}

export function getLanguage(code: LanguageCode): LanguageInfo {
  const info = LANGUAGES.find((l) => l.code === code);
  if (!info) throw new Error(`Unknown language: ${code}`);
  return info;
}

/** BCP 47 tag for lang="" attributes. Odia's app id is "od", but the language tag is "or". */
export function htmlLang(code: string): string {
  return code === "od" ? "or" : code;
}
