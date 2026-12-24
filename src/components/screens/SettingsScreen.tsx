"use client";

import { useState } from "react";
import { CalendarClock, CheckCircle2, Database, Globe2, Languages, Mic, Settings, Trash2 } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { ScreenHeader } from "../ui/ScreenHeader";
import { LanguageSwitcher } from "../LanguageSwitcher";
import { ModeChip } from "../ui/ModeChip";
import { useDevMode } from "../ui/useDevMode";
import { useLearning } from "../LearningProvider";
import { BackupCard } from "../BackupCard";
import { plannedLanguages, availableLanguages, htmlLang } from "@/i18n/languages";
import { deleteAllFamilyData } from "@/lib/familyStore";
import Link from "next/link";
import { BarChart3, Info, ShieldCheck } from "lucide-react";
import { useCompanion } from "../CompanionProvider";
import { PromiseCard } from "../companion/PromiseCard";
import { ReminderToggle } from "../companion/ReminderToggle";
import { getCompanionStrings } from "@/i18n/companion";
import { speakText } from "@/voice/speak";
import { getMetricsStrings } from "@/i18n/metrics";
import { PREFS_CACHE } from "@/lib/reminders";
import { ComfortSettings } from "../ComfortSettings";
import { offerUndo } from "@/lib/undo";
import { ALL_STORAGE_KEYS } from "@/lib/settings";
import { getElderStrings } from "@/i18n/elder";

export function SettingsScreen() {
  const { t, voiceMode, resetAll, settings } = useSettings();
  const c = getCompanionStrings(settings.language);
  const companion = useCompanion();
  const learning = useLearning();
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);
  const dev = useDevMode();

  return (
    <main className="page page--narrow">
      <ScreenHeader title={t.settingsTitle} icon={<Settings size={28} />} />

      <ComfortSettings />

      <PromiseCard />

      <section className="card settings-row">
        <span className="settings-row__icon"><Languages size={24} aria-hidden="true" /></span>
        <h2 className="card__title">{t.languageLabel}</h2>
        <LanguageSwitcher />
      </section>

      <section className="card">
        <div className="settings-row">
          <span className="settings-row__icon"><Globe2 size={24} aria-hidden="true" /></span>
          <h2 className="card__title">{t.languagesTitle}</h2>
        </div>
        <p className="muted small">{t.languagesBody}</p>
        <h3 className="settings-sub">{t.langStatusReady}</h3>
        <ul className="lang-status">
          {availableLanguages().map((lang) => (
            <li key={lang.code}>
              <span className="lang-status__name">
                <span lang={htmlLang(lang.code)}>{lang.nativeName}</span>
                <span className="muted small">{lang.englishName}</span>
              </span>
              {lang.machine ? (
                <span className="draft-pill" title={t.machineNote}>{t.machinePill}</span>
              ) : lang.nativeReviewed || lang.code === "en" ? (
                <span className="status-pill status-pill--learned">{t.langStatusReady}</span>
              ) : (
                <span className="draft-pill" title={t.draftNote}>{t.draftPill}</span>
              )}
              <span className={`status-pill ${lang.voice === "available" ? "status-pill--learned" : "status-pill--new"}`} data-voice-status={lang.voice}>
                {lang.voice === "available" ? t.voiceTested : t.voiceUntested}
              </span>
            </li>
          ))}
        </ul>
        {availableLanguages().some((l) => !l.nativeReviewed && l.code !== "en") && <p className="muted small">{t.draftNote}</p>}
        {availableLanguages().some((l) => l.machine) && <p className="muted small">{t.machineNote}</p>}
        {plannedLanguages().length > 0 && <h3 className="settings-sub">{t.langStatusPlanned}</h3>}
        {plannedLanguages().length > 0 && <ul className="lang-status lang-status--planned">
          {plannedLanguages().map((lang) => (
            <li key={lang.code}>
              <span className="lang-status__name">
                <span lang={htmlLang(lang.code)}>{lang.nativeName}</span>
                <span className="muted small">{lang.englishName}</span>
              </span>
              <span className="status-pill status-pill--new">{lang.phase}</span>
            </li>
          ))}
        </ul>}
      </section>

      <section className="card">
        <div className="settings-row">
          <span className="settings-row__icon"><Mic size={24} aria-hidden="true" /></span>
          <h2 className="card__title">{t.voiceModeTitle}</h2>
          <ModeChip />
        </div>
        {voiceMode !== "checking" && <p>{voiceMode === "live" ? t.voiceModeLive : t.voiceModeDemo}</p>}
      </section>

      <ReminderToggle />

      <section className="card">
        <div className="settings-row">
          <span className="settings-row__icon"><Database size={24} aria-hidden="true" /></span>
          <h2 className="card__title">{t.privacyTitle}</h2>
        </div>
        <ul className="simple-list">
          <li>{t.privacyStored}</li>
          <li>{t.privacySpeech}</li>
          <li>{t.privacyNever}</li>
        </ul>

        {done ? (
          <p className="label-safe">
            <CheckCircle2 size={18} aria-hidden="true" /> <span data-testid="delete-done">{c.deletedSpoken}</span>
          </p>
        ) : confirming ? (
          <div className="confirm-box" role="alertdialog" aria-label={t.deleteConfirm}>
            <p>{t.deleteConfirm}</p>
            <div className="row">
              <button
                type="button"
                className="btn btn--danger"
                data-testid="delete-yes"
                onClick={() => {
                  // Spoken confirmation is in the language chosen before the reset.
                  const lang = settings.language;
                  // Undo: keep a copy of this device's Samjho data until the person presses OK.
                  const snapshot = ALL_STORAGE_KEYS.map((k) => [k, window.localStorage.getItem(k)] as const);
                  resetAll();
                  learning.reset();
                  companion.reset();
                  setConfirming(false);
                  setDone(true);
                  if (voiceMode === "live") void speakText(c.deletedSpoken, lang).catch(() => {});
                  offerUndo(
                    getElderStrings(lang).undoDeleted,
                    () => {
                      for (const [k, v] of snapshot) if (v !== null) window.localStorage.setItem(k, v);
                      window.location.reload();
                    },
                    // Family recordings and reminder data are removed only once the undo offer ends.
                    () => {
                      void deleteAllFamilyData().catch(() => {});
                      if (typeof caches !== "undefined") void caches.delete(PREFS_CACHE).catch(() => {});
                    },
                  );
                }}
              >
                {t.deleteYes}
              </button>
              <button type="button" className="btn btn--secondary" onClick={() => setConfirming(false)}>
                {t.cancel}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn--danger-outline"
            onClick={() => {
              setConfirming(true);
              // Spoken confirmation before anything is deleted.
              if (voiceMode === "live") void speakText(t.deleteConfirm, settings.language).catch(() => {});
            }}
            data-testid="delete-everything"
          >
            <Trash2 size={18} aria-hidden="true" />
            {t.deleteData}
          </button>
        )}
      </section>
      <BackupCard />
      <nav className="card settings-links" aria-label={c.aboutTitle}>
        <Link href="/my-learning" className="settings-link" data-testid="my-learning-link"><BarChart3 size={22} aria-hidden="true" /> {getMetricsStrings(settings.language).link}</Link>
        <Link href="/privacy" className="settings-link"><ShieldCheck size={22} aria-hidden="true" /> {c.privacyTitle}</Link>
        <Link href="/about" className="settings-link"><Info size={22} aria-hidden="true" /> {c.aboutTitle}</Link>
      </nav>
      {(dev || learning.dayOffset > 0) && (
      <section className="card card--dev">
        <div className="settings-row">
          <span className="settings-row__icon"><CalendarClock size={24} aria-hidden="true" /></span>
          <h2 className="card__title">{t.testModeTitle}</h2>
        </div>
        <p className="muted small">{t.testModeBody}</p>
        <div className="row">
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => learning.setDayOffset(learning.dayOffset + 1)}>
            {t.testModeAdvance}
          </button>
          {learning.dayOffset > 0 && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => learning.setDayOffset(0)}>
              {t.testModeReset}
            </button>
          )}
        </div>
        <p className="muted small">{t.devOnly}</p>
      </section>
      )}
    </main>
  );
}
