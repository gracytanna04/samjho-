"use client";

import { availableLanguages, type LanguageCode } from "@/i18n/languages";
import { useSettings } from "./SettingsProvider";

export function LanguageSelector() {
  const { settings, t, setLanguage } = useSettings();
  return (
    <label className="language-selector">
      <span>{t.languageLabel}</span>
      <select
        value={settings.language}
        onChange={(e) => setLanguage(e.target.value as LanguageCode)}
      >
        {availableLanguages().map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.nativeName}
          </option>
        ))}
      </select>
    </label>
  );
}
