"use client";

// Shares app-wide state with every screen:
//  - the user's language (saved on this device)
//  - the voice mode: "live" if the server has a speech API key, else "demo"

import { clearAudioCache } from "@/voice/audioCache";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { getUiStrings, type UiStrings } from "@/i18n/ui";
import type { LanguageCode } from "@/i18n/languages";
import { DEFAULT_SETTINGS, deleteAllData, loadSettings, saveSettings, type Settings } from "@/lib/settings";

export type VoiceMode = "checking" | "demo" | "live";

type SettingsContextValue = {
  settings: Settings;
  t: UiStrings;
  voiceMode: VoiceMode;
  setLanguage: (language: LanguageCode) => void;
  resetAll: () => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [voiceMode, setVoiceMode] = useState<VoiceMode>("checking");

  // localStorage only exists in the browser, so we read it after the first render.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time load from device storage
    setSettings(loadSettings(window.localStorage));
  }, []);

  // Ask our server whether live speech is configured. It never sends the key.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/speech/status", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { live: false }))
      .then((d: { live?: boolean }) => !cancelled && setVoiceMode(d.live ? "live" : "demo"))
      .catch(() => !cancelled && setVoiceMode("demo"));
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep <html lang="..."> correct so screen readers use the right voice.
  useEffect(() => {
    document.documentElement.lang = settings.language;
  }, [settings.language]);

  const setLanguage = useCallback((language: LanguageCode) => {
    setSettings((prev) => {
      const next = { ...prev, language };
      saveSettings(window.localStorage, next);
      return next;
    });
  }, []);

  const resetAll = useCallback(() => {
    deleteAllData(window.localStorage);
    void clearAudioCache(); // cached lesson audio (fixed lines only) goes too
    setSettings(DEFAULT_SETTINGS);
  }, []);

  return (
    <SettingsContext.Provider
      value={{ settings, t: getUiStrings(settings.language), voiceMode, setLanguage, resetAll }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const value = useContext(SettingsContext);
  if (!value) throw new Error("useSettings must be used inside <SettingsProvider>");
  return value;
}
