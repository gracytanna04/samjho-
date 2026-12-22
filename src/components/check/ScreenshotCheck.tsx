"use client";

// Screenshot check card: choose or take a photo, see it, then check it.
// Large buttons, few words, and a plain-language privacy line. The verdict is
// decided by the rules on the device after the server returns the redacted text.

import { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, Loader2, ScanSearch, ShieldCheck } from "lucide-react";
import { ListenButton } from "../ListenButton";
import { llmEnabled } from "@/providers/browser/llmUnderstanding";
import { ACCEPT_ATTR, precheckFile, scanScreenshotFile, type ScanError, type ScanResponse } from "@/providers/browser/scan";
import type { ScanStrings } from "@/i18n/scan";
import styles from "./check.module.css";

type Props = {
  s: ScanStrings;
  language: string;
  onResult: (r: Extract<ScanResponse, { ok: true }>) => void;
};

export function ScreenshotCheck({ s, language, onResult }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ScanError | null>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Reading a picture needs the AI. When the server has none, offer only what works: typing, pasting and speaking.
  const [canRead, setCanRead] = useState(false);
  useEffect(() => {
    let here = true;
    void llmEnabled().then((on) => { if (here) setCanRead(on); });
    return () => { here = false; };
  }, []);

  // The preview URL lives only in this tab's memory; release it when replaced or when leaving.
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  useEffect(() => () => abortRef.current?.abort(), []);

  function pick(f: File | undefined) {
    setError(null);
    if (!f) return;
    const pre = precheckFile(f);
    if (pre) {
      setError(pre);
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function analyse() {
    if (!file) return setError("missing");
    setBusy(true);
    setError(null);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const r = await scanScreenshotFile(file, language, controller.signal);
      if (r.ok) onResult(r);
      else setError(r.error);
    } catch {
      // aborted
    } finally {
      setBusy(false);
    }
  }

  if (!canRead) return null;
  return (
    <section className={styles.scanCard} aria-labelledby="scan-title" data-testid="scan-card">
      <div className={styles.scanHead}>
        <span className={styles.scanIcon} aria-hidden="true"><ScanSearch size={28} /></span>
        <div className={styles.scanTitleBox}>
          <h2 id="scan-title" className={styles.scanTitle}>{s.cardTitle}</h2>
          <p className={styles.scanHint}>{s.cardHint}</p>
        </div>
        <ListenButton text={`${s.cardTitle}. ${s.cardHint} ${s.howTo.join(" ")}`} iconOnly />
      </div>

      {!preview && (
        <>
          <div className={styles.scanButtons}>
            <button type="button" className={styles.bigBtn} onClick={() => galleryRef.current?.click()} data-testid="scan-choose">
              <ImagePlus size={26} aria-hidden="true" /> {s.choosePhoto}
            </button>
            <button type="button" className={`${styles.bigBtn} ${styles.bigBtnGhost}`} onClick={() => cameraRef.current?.click()}>
              <Camera size={26} aria-hidden="true" /> {s.takePhoto}
            </button>
          </div>
          <details className={styles.howTo}>
            <summary>{s.howToTitle}</summary>
            <ol>{s.howTo.map((h) => <li key={h}>{h}</li>)}</ol>
          </details>
        </>
      )}

      <input ref={galleryRef} type="file" accept={ACCEPT_ATTR} className="sr-only" tabIndex={-1} aria-hidden="true"
        onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} data-testid="scan-input" />
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden="true"
        onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />

      {preview && (
        <div className={styles.previewBox}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a local object URL, never uploaded to a CDN */}
          <img src={preview} alt={s.previewAlt} className={styles.preview} data-testid="scan-preview" />
          <div className={styles.scanButtons}>
            <button type="button" className={styles.bigBtn} onClick={analyse} disabled={busy} data-testid="scan-analyse">
              {busy ? <Loader2 size={24} className="spin" aria-hidden="true" /> : <ShieldCheck size={24} aria-hidden="true" />}
              {busy ? s.analysing : s.analyse}
            </button>
            <button type="button" className={`${styles.bigBtn} ${styles.bigBtnGhost}`} disabled={busy}
              onClick={() => { setFile(null); setPreview(null); setError(null); }}>
              {s.changePhoto}
            </button>
          </div>
        </div>
      )}

      {error && <p className={styles.scanError} role="alert" data-testid="scan-error" data-error={error}>{s.errors[error]}</p>}
      <p className={styles.privacy}>{s.privacyNote}</p>
    </section>
  );
}
