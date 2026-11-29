// Saves the user's settings on their own device (localStorage).
// Nothing here is sent to a server.

import { DEFAULT_LANGUAGE, isAvailableLanguage, type LanguageCode } from "@/i18n/languages";

/**
 * "demo": no paid API keys needed; speech is simulated and clearly labelled.
 * "live": real speech services, only possible once server-side keys exist.
 */
export type AppMode = "demo" | "live";

export type Settings = {
  language: LanguageCode;
  mode: AppMode;
};

export const SETTINGS_KEY = "samjho.settings.v1";

export const DEFAULT_SETTINGS: Settings = {
  language: DEFAULT_LANGUAGE,
  mode: "demo",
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
      // Live mode cannot be switched on from stored data yet: it needs real,
      // server-side speech providers, which do not exist in this version.
      mode: "demo",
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
