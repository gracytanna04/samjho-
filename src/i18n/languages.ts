// Every language Samjho plans to support, and how ready each one really is.
//
// Three separate questions, tracked separately:
//   1. Can the speech service HEAR it? (speech-to-text)
//   2. Can the speech service SPEAK it? (text-to-speech)
//   3. Is OUR content written, reviewed and tested in it? (contentReady)
// A language only appears in the selector when `available` is true, which
// requires (3). Speech support alone never makes a language ready.
// Speech support checked against Sarvam docs on 29 Nov 2026.

export type LanguageCode = "gu" | "en" | "hi" | "mr" | "bn" | "ta" | "te" | "kn" | "pa" | "ml" | "or";

export type LanguageInfo = {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  /** Rollout phase from the product plan. */
  phase: 1 | 2 | 3;
  /** Shown to users in the language selector. */
  available: boolean;
  /** Has a fluent native speaker reviewed the text? */
  nativeReviewed: boolean;
  /** Our banking content packs and UI text exist for this language. */
  contentReady: boolean;
  sttSupported: boolean;
  ttsSupported: boolean;
  /** BCP-47 code used by the speech provider. */
  speechCode: string;
};

export const LANGUAGES: LanguageInfo[] = [
  { code: "gu", nativeName: "ગુજરાતી", englishName: "Gujarati", phase: 1, available: true, nativeReviewed: false, contentReady: true, sttSupported: true, ttsSupported: true, speechCode: "gu-IN" },
  { code: "en", nativeName: "English", englishName: "English", phase: 1, available: true, nativeReviewed: false, contentReady: true, sttSupported: true, ttsSupported: true, speechCode: "en-IN" },
  { code: "hi", nativeName: "हिन्दी", englishName: "Hindi", phase: 2, available: false, nativeReviewed: false, contentReady: false, sttSupported: true, ttsSupported: true, speechCode: "hi-IN" },
  { code: "mr", nativeName: "मराठी", englishName: "Marathi", phase: 2, available: false, nativeReviewed: false, contentReady: false, sttSupported: true, ttsSupported: true, speechCode: "mr-IN" },
  { code: "bn", nativeName: "বাংলা", englishName: "Bengali", phase: 3, available: false, nativeReviewed: false, contentReady: false, sttSupported: true, ttsSupported: true, speechCode: "bn-IN" },
  { code: "ta", nativeName: "தமிழ்", englishName: "Tamil", phase: 3, available: false, nativeReviewed: false, contentReady: false, sttSupported: true, ttsSupported: true, speechCode: "ta-IN" },
  { code: "te", nativeName: "తెలుగు", englishName: "Telugu", phase: 3, available: false, nativeReviewed: false, contentReady: false, sttSupported: true, ttsSupported: true, speechCode: "te-IN" },
  { code: "kn", nativeName: "ಕನ್ನಡ", englishName: "Kannada", phase: 3, available: false, nativeReviewed: false, contentReady: false, sttSupported: true, ttsSupported: true, speechCode: "kn-IN" },
  { code: "pa", nativeName: "ਪੰਜਾਬੀ", englishName: "Punjabi", phase: 3, available: false, nativeReviewed: false, contentReady: false, sttSupported: true, ttsSupported: true, speechCode: "pa-IN" },
  { code: "ml", nativeName: "മലയാളം", englishName: "Malayalam", phase: 3, available: false, nativeReviewed: false, contentReady: false, sttSupported: true, ttsSupported: true, speechCode: "ml-IN" },
  { code: "or", nativeName: "ଓଡ଼ିଆ", englishName: "Odia", phase: 3, available: false, nativeReviewed: false, contentReady: false, sttSupported: true, ttsSupported: true, speechCode: "od-IN" },
];

export const DEFAULT_LANGUAGE: LanguageCode = "gu";

export function availableLanguages(): LanguageInfo[] {
  return LANGUAGES.filter((l) => l.available && l.contentReady);
}

export function plannedLanguages(): LanguageInfo[] {
  return LANGUAGES.filter((l) => !l.available || !l.contentReady);
}

export function isAvailableLanguage(value: unknown): value is LanguageCode {
  return availableLanguages().some((l) => l.code === value);
}

export function getLanguage(code: LanguageCode): LanguageInfo {
  const info = LANGUAGES.find((l) => l.code === code);
  if (!info) throw new Error(`Unknown language: ${code}`);
  return info;
}
