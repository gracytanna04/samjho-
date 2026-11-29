import "server-only";

// Reads speech settings from environment variables (.env.local).
// This file is server-only: importing it from a browser component fails the
// build, so the API key can never end up in frontend code.

import { LANGUAGES, type LanguageCode } from "@/i18n/languages";

export type SarvamConfig = {
  apiKey: string;
  sttModel: string;
  ttsModel: string;
  speakers: Partial<Record<LanguageCode, string>>;
  timeoutMs: number;
};

/** Returns null when no API key is set, which means demo mode. */
export function getSarvamConfig(): SarvamConfig | null {
  const apiKey = process.env.SARVAM_API_KEY?.trim();
  if (!apiKey) return null;
  return {
    apiKey,
    sttModel: process.env.SARVAM_STT_MODEL?.trim() || "saaras:v4",
    ttsModel: process.env.SARVAM_TTS_MODEL?.trim() || "bulbul:v4-flash",
    speakers: {
      gu: process.env.SARVAM_TTS_SPEAKER_GU?.trim() || "pooja_gu_conversational",
      en: process.env.SARVAM_TTS_SPEAKER_EN?.trim() || "sanchita_en_companion",
    },
    timeoutMs: 20_000,
  };
}

/** Samjho language code → Sarvam BCP-47 language code. */
export const SARVAM_LANGUAGE: Record<LanguageCode, string> = Object.fromEntries(
  LANGUAGES.map((l) => [l.code, l.speechCode]),
) as Record<LanguageCode, string>;
