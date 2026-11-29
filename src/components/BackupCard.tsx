"use client";

// Save / load learning progress as a file (new phone, cleared browser).
// Only settings and progress. Never recordings, conversations or secrets.

import { useRef, useState } from "react";
import { Download, Upload, CheckCircle2, AlertCircle } from "lucide-react";
import { useSettings } from "./SettingsProvider";
import { useLearning } from "./LearningProvider";
import { backupFileName, buildBackup, parseBackup } from "@/lib/backup";
import { saveProgress } from "@/lib/progress";
import { saveSettings } from "@/lib/settings";
import { getBackupStrings } from "@/i18n/backup";

export function BackupCard() {
  const { settings } = useSettings();
  const { progress, now } = useLearning();
  const b = getBackupStrings(settings.language);
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<ReturnType<typeof parseBackup>>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function onExport() {
    const at = now();
    const blob = new Blob([buildBackup(settings, progress, at)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = backupFileName(at);
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage({ ok: true, text: b.exported });
  }

  async function onFile(file: File | undefined) {
    setMessage(null);
    if (!file) return;
    const parsed = parseBackup(await file.text());
    if (!parsed) {
      setMessage({ ok: false, text: b.invalid });
      return;
    }
    setPending(parsed);
  }

  function onConfirm() {
    if (!pending) return;
    saveSettings(window.localStorage, pending.settings);
    saveProgress(window.localStorage, pending.progress);
    window.location.reload(); // reload so every screen reads the restored data
  }

  return (
    <section className="card" aria-labelledby="backup-title">
      <h2 id="backup-title" className="card__title">{b.title}</h2>
      <p className="muted">{b.intro}</p>
      <div className="row">
        <button type="button" className="btn btn--secondary" onClick={onExport} data-testid="backup-export">
          <Download size={18} aria-hidden="true" /> {b.export}
        </button>
        <button type="button" className="btn btn--secondary" onClick={() => fileRef.current?.click()}>
          <Upload size={18} aria-hidden="true" /> {b.import}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          data-testid="backup-file"
          onChange={(e) => {
            void onFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      {pending && (
        <div className="confirm-box" role="alertdialog" aria-label={b.confirmTitle}>
          <p>{b.confirm(pending.learned)}</p>
          <div className="row">
            <button type="button" className="btn btn--primary" onClick={onConfirm}>{b.replace}</button>
            <button type="button" className="btn btn--secondary" onClick={() => setPending(null)}>{b.cancel}</button>
          </div>
        </div>
      )}
      {message && (
        <p className={message.ok ? "label-safe" : "label-error"} role="status">
          {message.ok ? <CheckCircle2 size={18} aria-hidden="true" /> : <AlertCircle size={18} aria-hidden="true" />} {message.text}
        </p>
      )}
      <p className="muted small">{b.privacy}</p>
    </section>
  );
}
