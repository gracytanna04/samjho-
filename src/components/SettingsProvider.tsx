"use client";

// Shares app-wide state with every screen:
//  - the user's language (saved on this device)
//  - the voice mode: "live" if the server has a speech API key, else "demo"

import { clearAudioCache } from "@/voice/audioCache";
import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { bundlesVersion, loadLanguage, subscribeBundles } from "@/i18n/extra/registry";
import { getUiStrings, type UiStrings } from "@/i18n/ui";
import type { LanguageCode } from "@/i18n/languages";
import { DEFAULT_SETTINGS, SPEECH_RATE_VALUE, deleteAllData, loadSettings, saveSettings, type Settings } from "@/lib/settings";
import { setPlaybackRate } from "@/lib/audioPlayer";

export type VoiceMode = "checking" | "demo" | "live";

type SettingsContextValue = {
  settings: Settings;
  t: UiStrings;
  voiceMode: VoiceMode;
  setLanguage: (language: LanguageCode) => void;
  /** Changes whenever a language bundle finishes loading (screens re-render with its text). */
  stringsVersion: number;
  /** Change comfort settings (speed, text size, bright mode, sounds, family number). */
  updateSettings: (patch: Partial<Omit<Settings, "language">>) => void;
  /** Put back a full settings object (Undo after "Delete all"). */
  replaceSettings: (next: Settings) => void;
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

  // Extra languages (Hindi, Tamil, …) load their text on demand.
  const stringsVersion = useSyncExternalStore(subscribeBundles, bundlesVersion, () => 0);
  useEffect(() => {
    void loadLanguage(settings.language).catch(() => {});
  }, [settings.language]);

  const setLanguage = useCallback(async (language: LanguageCode) => {
    // Fetch the language's text first so the screen switches in one step, not English-then-Tamil.
    await loadLanguage(language).catch(() => {});
    setSettings((prev) => {
      const next = { ...prev, language };
      saveSettings(window.localStorage, next);
      return next;
    });
  }, []);

  // Comfort settings apply app-wide. The same attributes are set before first paint
  // by the inline script in layout.tsx, so there is no flash or layout shift.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.textSize = settings.textSize;
    if (settings.bright) root.dataset.contrast = "bright";
    else delete root.dataset.contrast;
    setPlaybackRate(SPEECH_RATE_VALUE[settings.speechRate]);
  }, [settings.textSize, settings.bright, settings.speechRate]);

  const updateSettings = useCallback((patch: Partial<Omit<Settings, "language">>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(window.localStorage, next);
      return next;
    });
  }, []);

  const replaceSettings = useCallback((next: Settings) => {
    saveSettings(window.localStorage, next);
    setSettings(next);
  }, []);

  const resetAll = useCallback(() => {
    deleteAllData(window.localStorage);
    void clearAudioCache(); // cached lesson audio (fixed lines only) goes too
    setSettings(DEFAULT_SETTINGS);
  }, []);

  return (
    <SettingsContext.Provider
      value={{ settings, t: getUiStrings(settings.language), voiceMode, setLanguage, stringsVersion, updateSettings, replaceSettings, resetAll }}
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
