"use client";

// Save / load learning progress as a file (new phone, cleared browser).
// Only settings and progress. Never recordings, conversations or secrets.

import { useRef, useState } from "react";
import { Download, Upload, CheckCircle2, AlertCircle, KeyRound, Copy, Share2 } from "lucide-react";
import { useSettings } from "./SettingsProvider";
import { useLearning } from "./LearningProvider";
import { backupFileName, buildBackup, parseBackup } from "@/lib/backup";
import { saveProgress } from "@/lib/progress";
import { saveSettings } from "@/lib/settings";
import { getBackupStrings } from "@/i18n/backup";
import { decryptBackup, encryptBackup, newPhrase } from "@/lib/phraseBackup";
import { speakText } from "@/voice/speak";

export function BackupCard() {
  const { settings, voiceMode } = useSettings();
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

  // ---- 6-word phrase backup ----
  const [phrase, setPhrase] = useState<string[] | null>(null);
  const [cipher, setCipher] = useState("");
  const [busy, setBusy] = useState(false);
  const [pasted, setPasted] = useState("");
  const [words, setWords] = useState("");

  async function makePhrase() {
    setBusy(true);
    setMessage(null);
    const p = newPhrase();
    const text = await encryptBackup(settings, progress, now(), p.join(" "));
    setPhrase(p);
    setCipher(text);
    setBusy(false);
    if (voiceMode === "live") void speakText(b.phraseSpoken, settings.language).catch(() => {});
  }

  async function copyCipher() {
    try {
      await navigator.clipboard.writeText(cipher);
      setMessage({ ok: true, text: b.phraseCopied });
    } catch {
      setMessage({ ok: false, text: b.phraseBadText });
    }
  }

  async function restoreFromPhrase() {
    setBusy(true);
    setMessage(null);
    const r = await decryptBackup(pasted, words);
    setBusy(false);
    if (r === "bad_phrase") return setMessage({ ok: false, text: b.phraseBad });
    if (r === "bad_text" || !r) return setMessage({ ok: false, text: b.phraseBadText });
    setPending(r);
  }

  function onConfirm() {
    if (!pending) return;
    // Keep this phone's family and bank numbers: backups never carry them.
    saveSettings(window.localStorage, { ...pending.settings, familyPhone: settings.familyPhone, familyName: settings.familyName, bankPhone: settings.bankPhone });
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
      <h3 className="card__subtitle">{b.phraseTitle}</h3>
      <p className="muted">{b.phraseIntro}</p>
      <p className="small"><strong>{b.phraseSpoken}</strong></p>
      {!phrase ? (
        <button type="button" className="btn btn--secondary" onClick={makePhrase} disabled={busy} data-testid="phrase-make">
          <KeyRound size={18} aria-hidden="true" /> {busy ? b.phraseWorking : b.phraseMake}
        </button>
      ) : (
        <div className="phrase-box" data-testid="phrase-box">
          <p className="field-label">{b.phraseWordsTitle}</p>
          <ol className="phrase-words" data-testid="phrase-words">
            {phrase.map((w, i) => <li key={i} lang="en">{w}</li>)}
          </ol>
          <p className="muted small">{b.phraseWriteDown}</p>
          <div className="row">
            <button type="button" className="btn btn--secondary" onClick={copyCipher}>
              <Copy size={18} aria-hidden="true" /> {b.phraseCopy}
            </button>
            <a className="btn btn--secondary" href={`https://wa.me/?text=${encodeURIComponent(cipher)}`} target="_blank" rel="noopener noreferrer">
              <Share2 size={18} aria-hidden="true" /> {b.phraseShare}
            </a>
          </div>
          <textarea className="text-input phrase-cipher" readOnly value={cipher} aria-label={b.phraseCopy} rows={3} data-testid="phrase-cipher" />
        </div>
      )}

      <h3 className="card__subtitle">{b.phraseRestoreTitle}</h3>
      <label className="field-label" htmlFor="phrase-paste">{b.phrasePaste}</label>
      <textarea id="phrase-paste" className="text-input" rows={3} value={pasted} onChange={(e) => setPasted(e.target.value)} data-testid="phrase-paste" />
      <label className="field-label" htmlFor="phrase-words-in">{b.phraseEnter}</label>
      <input id="phrase-words-in" className="text-input" value={words} onChange={(e) => setWords(e.target.value)} autoCapitalize="none" autoComplete="off" spellCheck={false} data-testid="phrase-words-in" />
      <button type="button" className="btn btn--secondary" onClick={restoreFromPhrase} disabled={busy || !pasted || !words} data-testid="phrase-restore">
        {busy ? b.phraseWorking : b.phraseRestore}
      </button>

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
