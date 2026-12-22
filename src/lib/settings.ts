// Saves the user's settings on their own device (localStorage).
// Nothing here is sent to a server.
//
// Demo vs live voice mode is NOT a stored setting: it depends on whether the
// server has a speech API key, so it is checked at runtime (see useVoiceStatus).

import { DEFAULT_LANGUAGE, isAvailableLanguage, type LanguageCode } from "@/i18n/languages";

export type SpeechRate = "slow" | "normal";
export type TextSize = "large" | "xl" | "huge";

export type Settings = {
  language: LanguageCode;
  /** Slow (0.85×) is the default for everyone: no age question needed. */
  speechRate: SpeechRate;
  textSize: TextSize;
  /** Extra-high contrast for reading outdoors. */
  bright: boolean;
  /** Soft sound + haptic tick when the mic starts and stops. */
  sounds: boolean;
  /** Optional family number for the "Call family" shortcut (dials via tel:, never automatically). */
  familyPhone?: string;
  familyName?: string;
  /** Optional bank helpline, copied by the user from their passbook or card, for "Call my bank" on RUKO. */
  bankPhone?: string;
  /** Hide the "Ask a family member for help" button after a STOP warning (it is shown by default; it never sends anything by itself). */
  familyAlertOff?: true;
};

export const SPEECH_RATE_VALUE: Record<SpeechRate, number> = { slow: 0.95, normal: 1.1 };
export const TEXT_SIZES: TextSize[] = ["large", "xl", "huge"];

/** Indian mobile numbers: 10 digits starting 6–9, optional +91 / 0 prefix. Returns digits or null. */
export function cleanPhone(raw: string): string | null {
  const digits = raw.replace(/[^0-9+]/g, "").replace(/^\+?91(?=\d{10}$)/, "").replace(/^0(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

/**
 * A bank helpline as the user copied it from their passbook or card: toll-free (1800/1860…),
 * a landline with STD code, or a mobile. 8 to 13 digits. Returns digits or null.
 */
export function cleanBankPhone(raw: string): string | null {
  if (/[^0-9+\-\s()]/.test(raw)) return null;
  const digits = raw.replace(/[^0-9+]/g, "").replace(/^\+?91(?=\d{10}$)/, "");
  return /^\d{8,13}$/.test(digits) ? digits : null;
}

export const SETTINGS_KEY = "samjho.settings.v1";

/** Every key Samjho writes to this device. Used by "Delete all my data". */
export const ALL_STORAGE_KEYS = [
  SETTINGS_KEY,
  "samjho.progress.v1",
  "samjho.progress.v2",
  "samjho.family.v1",
  "samjho.testclock.v1",
  "samjho.companion.v1",
  "samjho.metrics.v1",
  "samjho.study.v1",
  "samjho.feedback.v1",
  "samjho.people.v1",
] as const;

export const DEFAULT_SETTINGS: Settings = {
  language: DEFAULT_LANGUAGE,
  speechRate: "normal",
  textSize: "large",
  bright: false,
  sounds: true,
};

/** Minimal storage interface so tests can pass a fake instead of localStorage. */
export type KeyValueStorage = Pick<Storage, "getItem" | "setItem">;

/**
 * Turn whatever was stored into valid Settings.
 * Anything unknown, corrupted or tampered with falls back to safe defaults.
 */
export function parseSettings(raw: string | null): Settings {
  if (!raw) return { ...DEFAULT_SETTINGS };
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return { ...DEFAULT_SETTINGS };
    const obj = data as Record<string, unknown>;
    const out: Settings = {
      language: isAvailableLanguage(obj.language) ? obj.language : DEFAULT_SETTINGS.language,
      speechRate: obj.speechRate === "slow" ? "slow" : "normal",
      textSize: TEXT_SIZES.includes(obj.textSize as TextSize) ? (obj.textSize as TextSize) : "large",
      bright: obj.bright === true,
      sounds: obj.sounds !== false,
    };
    const phone = typeof obj.familyPhone === "string" ? cleanPhone(obj.familyPhone) : null;
    if (phone) {
      out.familyPhone = phone;
      if (typeof obj.familyName === "string") out.familyName = obj.familyName.replace(/[0-9૦-૯]/g, "").slice(0, 30).trim() || undefined;
    }
    const bank = typeof obj.bankPhone === "string" ? cleanBankPhone(obj.bankPhone) : null;
    if (bank) out.bankPhone = bank;
    if (obj.familyAlertOff === true) out.familyAlertOff = true;
    return out;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function loadSettings(storage: KeyValueStorage): Settings {
  try {
    return parseSettings(storage.getItem(SETTINGS_KEY));
  } catch {
    // Storage can be unavailable (e.g. some private browsing modes).
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(storage: KeyValueStorage, settings: Settings): void {
  try {
    storage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // If saving fails the app still works; the choice just won't be remembered.
  }
}

export function deleteAllData(storage: Pick<Storage, "removeItem">): void {
  for (const key of ALL_STORAGE_KEYS) {
    try {
      storage.removeItem(key);
    } catch {
      // ignore
    }
  }
}
