import "server-only";

// Speech settings for Sarvam, derived from the single validated server config
// (src/server/config.ts) and the language matrix (src/config/languages.ts).
// Server-only: importing this from a browser component fails the build.

import { LANGUAGES, type LanguageCode } from "@/i18n/languages";
import { matrixEntry, type TtsModel } from "@/config/languages";
import { getServerConfig, type SarvamSettings } from "@/server/config";

export type SarvamConfig = SarvamSettings & {
  /** "model/speaker" per app language (see voiceFor). Used to key cached audio. */
  voices: Partial<Record<LanguageCode, string>>;
};

export type Voice = { model: TtsModel; speaker: string };

/**
 * Which model + speaker to use for a language.
 * Malayalam and Odia have no bulbul:v4-flash persona, so the matrix marks them
 * bulbul:v3 and we use the fallback model for them.
 */
export function voiceFor(settings: Pick<SarvamSettings, "ttsModel" | "ttsFallbackModel" | "speakerOverrides">, langId: string): Voice | null {
  const entry = matrixEntry(langId);
  if (!entry?.ttsCode || !entry.ttsModel) return null;
  const model: TtsModel = entry.ttsModel === "bulbul:v3" ? settings.ttsFallbackModel : settings.ttsModel;
  const override = settings.speakerOverrides[langId];
  if (override) return { model, speaker: override };
  const speaker = entry.defaultSpeaker[model];
  if (speaker) return { model, speaker };
  const v3 = entry.defaultSpeaker["bulbul:v3"];
  return v3 ? { model: "bulbul:v3", speaker: v3 } : null;
}

/** Returns null in demo mode (no usable key, or VOICE_MODE=demo). */
export function getSarvamConfig(): SarvamConfig | null {
  const settings = getServerConfig().sarvam;
  if (!settings) return null;
  const voices: Partial<Record<LanguageCode, string>> = {};
  for (const l of LANGUAGES) {
    const v = voiceFor(settings, l.code);
    if (v) voices[l.code] = `${v.model}/${v.speaker}`;
  }
  return { ...settings, voices };
}

/** Samjho language code → Sarvam BCP-47 language code. */
export const SARVAM_LANGUAGE: Record<LanguageCode, string> = Object.fromEntries(
  LANGUAGES.map((l) => [l.code, l.speechCode]),
) as Record<LanguageCode, string>;
