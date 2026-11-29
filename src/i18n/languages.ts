// Every language Samjho knows about, and how ready it is.
// A language only appears in the app when `available` is true.
// Speech support alone does NOT make a language ready: its content pack
// must be written and reviewed by native speakers first.

export type LanguageCode = "gu" | "en" | "hi" | "mr";

export type LanguageInfo = {
  code: LanguageCode;
  /** The language's name written in that language, e.g. "ગુજરાતી". */
  nativeName: string;
  englishName: string;
  /** Shown to users in the language selector. */
  available: boolean;
  /** Has a fluent native speaker reviewed the text? */
  nativeReviewed: boolean;
};

export const LANGUAGES: LanguageInfo[] = [
  { code: "gu", nativeName: "ગુજરાતી", englishName: "Gujarati", available: true, nativeReviewed: false },
  { code: "en", nativeName: "English", englishName: "English", available: true, nativeReviewed: true },
  // Phase 2: planned, hidden until content is written, reviewed and tested.
  { code: "hi", nativeName: "हिन्दी", englishName: "Hindi", available: false, nativeReviewed: false },
  { code: "mr", nativeName: "मराठी", englishName: "Marathi", available: false, nativeReviewed: false },
];

export const DEFAULT_LANGUAGE: LanguageCode = "gu";

export function availableLanguages(): LanguageInfo[] {
  return LANGUAGES.filter((l) => l.available);
}

export function isAvailableLanguage(value: unknown): value is LanguageCode {
  return availableLanguages().some((l) => l.code === value);
}

export function getLanguage(code: LanguageCode): LanguageInfo {
  const info = LANGUAGES.find((l) => l.code === code);
  if (!info) throw new Error(`Unknown language: ${code}`);
  return info;
}
