// UI labels for each available language.
// TypeScript makes sure every language has every label: if you add a new
// label to `UiStrings`, the build fails until every language has it.
//
// NOTE: The Gujarati text below is a first draft and has NOT yet been
// reviewed by a fluent native speaker. It must be reviewed before launch.

import type { LanguageCode } from "./languages";

export type UiStrings = {
  appName: string;
  tagline: string;
  learn: string;
  learnHint: string;
  check: string;
  checkHint: string;
  revise: string;
  reviseHint: string;
  family: string;
  familyHint: string;
  optional: string;
  languageLabel: string;
  demoBanner: string;
  reviewPending: string;
  safetyPromise: string;
  comingSoonTitle: string;
  comingSoonBody: string;
  back: string;
};

const gu: UiStrings = {
  appName: "સમજો",
  tagline: "વિશ્વાસ કરતાં પહેલાં સમજો",
  learn: "બેંકિંગ શીખો",
  learnHint: "OTP, UPI PIN જેવી વાતો સરળ ભાષામાં",
  check: "શંકાસ્પદ સ્થિતિ તપાસો",
  checkHint: "કોઈ OTP કે PIN માંગે તો શું કરવું",
  revise: "શીખેલું ફરી યાદ કરો",
  reviseHint: "આજે યાદ કરવાના વિષયો",
  family: "પરિવારનો અવાજ",
  familyHint: "પરિવારનો પ્રેમભર્યો સંદેશ",
  optional: "વૈકલ્પિક",
  languageLabel: "ભાષા",
  demoBanner: "ડેમો મોડ: આ સંસ્કરણમાં સાચી અવાજ ઓળખ કે ઑડિયો નથી.",
  reviewPending: "ગુજરાતી લખાણની સમીક્ષા હજી બાકી છે.",
  safetyPromise: "સમજો ક્યારેય તમારો OTP, UPI PIN, CVV કે પાસવર્ડ નહીં માંગે.",
  comingSoonTitle: "જલદી આવી રહ્યું છે",
  comingSoonBody: "આ ભાગ હજી બની રહ્યો છે.",
  back: "પાછા જાઓ",
};

const en: UiStrings = {
  appName: "Samjho",
  tagline: "Understand before you trust",
  learn: "Learn Banking",
  learnHint: "OTP, UPI PIN and more, in simple words",
  check: "Check a Suspicious Situation",
  checkHint: "What to do if someone asks for an OTP or PIN",
  revise: "Revise What I Learned",
  reviseHint: "Topics due for revision today",
  family: "Family Voice",
  familyHint: "A caring message from your family",
  optional: "Optional",
  languageLabel: "Language",
  demoBanner: "Demo mode: this version has no real speech recognition or audio.",
  reviewPending: "Gujarati text is still awaiting native-speaker review.",
  safetyPromise: "Samjho will never ask for your OTP, UPI PIN, CVV or password.",
  comingSoonTitle: "Coming soon",
  comingSoonBody: "This part is still being built.",
  back: "Go back",
};

// Only languages with `available: true` need an entry here.
const UI: Partial<Record<LanguageCode, UiStrings>> = { gu, en };

export function getUiStrings(code: LanguageCode): UiStrings {
  const strings = UI[code];
  if (!strings) throw new Error(`No UI strings for language: ${code}`);
  return strings;
}
