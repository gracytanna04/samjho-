"use client";

// Shares the user's settings (language, mode) with every screen,
// and remembers them on the device between visits.

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getUiStrings, type UiStrings } from "@/i18n/ui";
import type { LanguageCode } from "@/i18n/languages";
import { DEFAULT_SETTINGS, loadSettings, saveSettings, type Settings } from "@/lib/settings";

type SettingsContextValue = {
  settings: Settings;
  t: UiStrings;
  setLanguage: (language: LanguageCode) => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  // localStorage only exists in the browser, so we read it after the first render.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time load from device storage
    setSettings(loadSettings(window.localStorage));
  }, []);

  // Keep <html lang="..."> correct so screen readers use the right voice.
  useEffect(() => {
    document.documentElement.lang = settings.language;
  }, [settings.language]);

  function setLanguage(language: LanguageCode) {
    const next = { ...settings, language };
    setSettings(next);
    saveSettings(window.localStorage, next);
  }

  return (
    <SettingsContext.Provider value={{ settings, t: getUiStrings(settings.language), setLanguage }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const value = useContext(SettingsContext);
  if (!value) throw new Error("useSettings must be used inside <SettingsProvider>");
  return value;
}
