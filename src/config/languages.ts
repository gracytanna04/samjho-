// THE language matrix: one source of truth for every language Samjho knows about.
//
// Three separate facts are tracked for each language, because they are not the same:
//   1. Can Sarvam HEAR it?            sttCode
//   2. Can Sarvam SPEAK it?           ttsCode / ttsModel / defaultSpeaker
//   3. Is OUR content written?        contentStatus
// ...plus the result of a REAL end-to-end test against the live API (liveStatus),
// which comes from `scripts/probe-languages.mjs` via `live-status.json`.
//
// RULE (enforced in code and tests): a language is "available" ONLY when it has a
// TTS voice, lesson content exists, and liveStatus === "passed". Anything else is
// "coming_soon" or "hidden". Gujarati is the default and always first.
//
// Sarvam support checked against docs.sarvam.ai on 29 Nov 2026:
//  - Bulbul v4-flash personas exist for gu, hi, en, mr, bn, ta, te, kn, pa.
//  - Malayalam and Odia: no v4-flash persona in the catalog; we use bulbul:v3.
//  - Saaras v4 STT also hears as, ur, ne, kok, ks, sd, sa, sat, mni, brx, mai, doi
//    (no Sarvam voice for these yet → hidden).

import liveStatusFile from "./live-status.json";

export type TtsModel = "bulbul:v4-flash" | "bulbul:v3";
/** machine_draft: machine-translated live from English by Sarvam (needs a key), never reviewed. */
export type ContentStatus = "none" | "machine_draft" | "draft" | "native_reviewed";
export type LiveStatus = "untested" | "passed" | "failed";
export type UserFacing = "available" | "coming_soon" | "hidden";

export type MatrixLanguage = {
  /** Samjho's id (also the key in live-status.json). */
  id: string;
  nativeName: string;
  englishName: string;
  /** Sarvam STT language code. */
  sttCode: string;
  /** Sarvam TTS language code, or null when Sarvam has no voice. */
  ttsCode: string | null;
  ttsModel: TtsModel | null;
  /** Default speaker for each model we may use (speakers are not shared between models). */
  defaultSpeaker: Partial<Record<TtsModel, string>>;
  /** CSS font family for the script. */
  font: string;
  contentStatus: ContentStatus;
  /** Planned rollout phase from the product plan (1 = now). */
  phase: 1 | 2 | 3;
};

// Order matters: Gujarati first (default), then English, then the rest.
const BASE: MatrixLanguage[] = [
  { id: "gu", nativeName: "ગુજરાતી", englishName: "Gujarati", sttCode: "gu-IN", ttsCode: "gu-IN", ttsModel: "bulbul:v4-flash", defaultSpeaker: { "bulbul:v4-flash": "pooja_gu_conversational", "bulbul:v3": "pooja" }, font: "Noto Sans Gujarati", contentStatus: "draft", phase: 1 },
  { id: "en", nativeName: "English", englishName: "English", sttCode: "en-IN", ttsCode: "en-IN", ttsModel: "bulbul:v4-flash", defaultSpeaker: { "bulbul:v4-flash": "sanchita_en_companion", "bulbul:v3": "priya" }, font: "Manrope Variable", contentStatus: "draft", phase: 1 },
  { id: "hi", nativeName: "हिन्दी", englishName: "Hindi", sttCode: "hi-IN", ttsCode: "hi-IN", ttsModel: "bulbul:v4-flash", defaultSpeaker: { "bulbul:v4-flash": "roopa_hi_companion", "bulbul:v3": "ritu" }, font: "Noto Sans Devanagari", contentStatus: "machine_draft", phase: 2 },
  { id: "mr", nativeName: "मराठी", englishName: "Marathi", sttCode: "mr-IN", ttsCode: "mr-IN", ttsModel: "bulbul:v4-flash", defaultSpeaker: { "bulbul:v4-flash": "ishita_mr_conversational", "bulbul:v3": "ishita" }, font: "Noto Sans Devanagari", contentStatus: "machine_draft", phase: 2 },
  { id: "bn", nativeName: "বাংলা", englishName: "Bengali", sttCode: "bn-IN", ttsCode: "bn-IN", ttsModel: "bulbul:v4-flash", defaultSpeaker: { "bulbul:v4-flash": "roopa_bn_conversational", "bulbul:v3": "roopa" }, font: "Noto Sans Bengali", contentStatus: "machine_draft", phase: 3 },
  { id: "ta", nativeName: "தமிழ்", englishName: "Tamil", sttCode: "ta-IN", ttsCode: "ta-IN", ttsModel: "bulbul:v4-flash", defaultSpeaker: { "bulbul:v4-flash": "gokul_ta_narration", "bulbul:v3": "gokul" }, font: "Noto Sans Tamil", contentStatus: "machine_draft", phase: 3 },
  { id: "te", nativeName: "తెలుగు", englishName: "Telugu", sttCode: "te-IN", ttsCode: "te-IN", ttsModel: "bulbul:v4-flash", defaultSpeaker: { "bulbul:v4-flash": "kavitha_te_conversation", "bulbul:v3": "kavitha" }, font: "Noto Sans Telugu", contentStatus: "machine_draft", phase: 3 },
  { id: "kn", nativeName: "ಕನ್ನಡ", englishName: "Kannada", sttCode: "kn-IN", ttsCode: "kn-IN", ttsModel: "bulbul:v4-flash", defaultSpeaker: { "bulbul:v4-flash": "chaitra_kn_conversation", "bulbul:v3": "shruti" }, font: "Noto Sans Kannada", contentStatus: "machine_draft", phase: 3 },
  { id: "pa", nativeName: "ਪੰਜਾਬੀ", englishName: "Punjabi", sttCode: "pa-IN", ttsCode: "pa-IN", ttsModel: "bulbul:v4-flash", defaultSpeaker: { "bulbul:v4-flash": "anand_pa_conversation", "bulbul:v3": "simran" }, font: "Noto Sans Gurmukhi", contentStatus: "machine_draft", phase: 3 },
  { id: "ml", nativeName: "മലയാളം", englishName: "Malayalam", sttCode: "ml-IN", ttsCode: "ml-IN", ttsModel: "bulbul:v3", defaultSpeaker: { "bulbul:v3": "kavya" }, font: "Noto Sans Malayalam", contentStatus: "machine_draft", phase: 3 },
  { id: "od", nativeName: "ଓଡ଼ିଆ", englishName: "Odia", sttCode: "od-IN", ttsCode: "od-IN", ttsModel: "bulbul:v3", defaultSpeaker: { "bulbul:v3": "shreya" }, font: "Noto Sans Oriya", contentStatus: "machine_draft", phase: 3 },
  // Listen-only: Sarvam can transcribe these but has no voice yet. Hidden for now.
  ...([
    ["as", "অসমীয়া", "Assamese", "as-IN"],
    ["ur", "اردو", "Urdu", "ur-IN"],
    ["ne", "नेपाली", "Nepali", "ne-IN"],
    ["kok", "कोंकणी", "Konkani", "kok-IN"],
    ["ks", "कॉशुर", "Kashmiri", "ks-IN"],
    ["sd", "سنڌي", "Sindhi", "sd-IN"],
    ["sa", "संस्कृतम्", "Sanskrit", "sa-IN"],
    ["sat", "ᱥᱟᱱᱛᱟᱲᱤ", "Santali", "sat-IN"],
    ["mni", "ꯃꯤꯇꯩꯂꯣꯟ", "Manipuri", "mni-IN"],
    ["brx", "बड़ो", "Bodo", "brx-IN"],
    ["mai", "मैथिली", "Maithili", "mai-IN"],
    ["doi", "डोगरी", "Dogri", "doi-IN"],
  ] as const).map(
    ([id, nativeName, englishName, sttCode]): MatrixLanguage => ({
      id, nativeName, englishName, sttCode, ttsCode: null, ttsModel: null, defaultSpeaker: {}, font: "system-ui", contentStatus: "none", phase: 3,
    }),
  ),
];

const LIVE: Record<string, LiveStatus> = (liveStatusFile as { results?: Record<string, LiveStatus> }).results ?? {};

export type LanguageEntry = MatrixLanguage & { liveStatus: LiveStatus; userFacing: UserFacing };

/** The visibility rule. Pure, so it can be tested with any inputs. */
export function userFacingFor(l: Pick<MatrixLanguage, "ttsCode" | "contentStatus">, live: LiveStatus): UserFacing {
  if (!l.ttsCode) return "hidden"; // no Sarvam voice: hidden for now
  if (l.contentStatus !== "none" && live === "passed") return "available";
  return "coming_soon";
}

export const LANGUAGE_MATRIX: LanguageEntry[] = BASE.map((l) => {
  const liveStatus = LIVE[l.id] ?? "untested";
  return { ...l, liveStatus, userFacing: userFacingFor(l, liveStatus) };
});

export function matrixEntry(id: string): LanguageEntry | undefined {
  return LANGUAGE_MATRIX.find((l) => l.id === id);
}

/** Languages with a Sarvam voice: the ones the live probe tests. */
export function voicedLanguages(): LanguageEntry[] {
  return LANGUAGE_MATRIX.filter((l) => l.ttsCode !== null);
}

/** STT language codes Sarvam accepts (plus "unknown" for auto-detect). */
export const STT_CODES = new Set(LANGUAGE_MATRIX.map((l) => l.sttCode));
