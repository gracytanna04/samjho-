"use client";

import { useState } from "react";
import { CheckCircle2, Database, Languages, Mic, Settings, Trash2 } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { ScreenHeader } from "../ui/ScreenHeader";
import { LanguageSwitcher } from "../LanguageSwitcher";
import { ModeChip } from "../ui/ModeChip";

export function SettingsScreen() {
  const { t, voiceMode, resetAll } = useSettings();
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);

  return (
    <main className="page page--narrow">
      <ScreenHeader title={t.settingsTitle} icon={<Settings size={28} />} />

      <section className="card settings-row">
        <span className="settings-row__icon"><Languages size={24} aria-hidden="true" /></span>
        <h2 className="card__title">{t.languageLabel}</h2>
        <LanguageSwitcher />
      </section>

      <section className="card">
        <div className="settings-row">
          <span className="settings-row__icon"><Mic size={24} aria-hidden="true" /></span>
          <h2 className="card__title">{t.voiceModeTitle}</h2>
          <ModeChip />
        </div>
        {voiceMode !== "checking" && <p>{voiceMode === "live" ? t.voiceModeLive : t.voiceModeDemo}</p>}
      </section>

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
            <CheckCircle2 size={18} aria-hidden="true" /> {t.deleteDone}
          </p>
        ) : confirming ? (
          <div className="confirm-box" role="alertdialog" aria-label={t.deleteConfirm}>
            <p>{t.deleteConfirm}</p>
            <div className="row">
              <button
                type="button"
                className="btn btn--danger"
                onClick={() => {
                  resetAll();
                  setConfirming(false);
                  setDone(true);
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
          <button type="button" className="btn btn--danger-outline" onClick={() => setConfirming(true)}>
            <Trash2 size={18} aria-hidden="true" />
            {t.deleteData}
          </button>
        )}
      </section>
    </main>
  );
}
