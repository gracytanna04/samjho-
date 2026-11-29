// Saves the user's settings on their own device (localStorage).
// Nothing here is sent to a server.
//
// Demo vs live voice mode is NOT a stored setting: it depends on whether the
// server has a speech API key, so it is checked at runtime (see useVoiceStatus).

import { DEFAULT_LANGUAGE, isAvailableLanguage, type LanguageCode } from "@/i18n/languages";

export type Settings = {
  language: LanguageCode;
};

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
] as const;

export const DEFAULT_SETTINGS: Settings = {
  language: DEFAULT_LANGUAGE,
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
    return {
      language: isAvailableLanguage(obj.language) ? obj.language : DEFAULT_SETTINGS.language,
    };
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
