"use client";

// Family Voice (genuine, consented, local-only recording) and the optional,
// user-controlled Family Learning Report.

import { htmlLang } from "@/i18n/languages";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  BadgeCheck, Check, Copy, HeartHandshake, Mic, Play, RefreshCw, Share2, ShieldCheck, Square, Trash2, Users,
  Link2,
} from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { ScreenHeader } from "../ui/ScreenHeader";
import { Waveform } from "../ui/Waveform";
import { useRecorder } from "@/hooks/useRecorder";
import { useAudioPlayback } from "@/hooks/useAudioPlayback";
import { playAudio, stopAudio } from "@/lib/audioPlayer";
import { SpeechError, speechErrorMessage, type SpeechErrorCode } from "@/lib/speechErrors";
import { getFamilyStrings } from "@/i18n/family";
import {
  deleteRecording, getRecording, indexedDbBackend, loadFamilySettings, saveFamilySettings, saveRecording, setPlayOnHome,
  type FamilyRecording, type FamilySettings, DEFAULT_FAMILY_SETTINGS,
} from "@/lib/familyStore";
import { buildFamilyReport } from "@/lib/familyReport";
import { buildSummaryLink, LINK_DAYS } from "@/lib/familyLink";
import { getBackupStrings } from "@/i18n/backup";
import { summariseProgress } from "@/lib/progress";
import { useLearning } from "../LearningProvider";
import { CONCEPTS, contentLanguage } from "@/content/concepts";
import styles from "./FamilyScreen.module.css";
import { useCompanion } from "../CompanionProvider";
import { getCompanionStrings } from "@/i18n/companion";

// We stop at 60 s; useRecorder is given a slightly longer limit so the audio is kept.
const MAX_MS = 60_000;

function FamilyIllustration() {
  return (
    <svg className={styles.illustration} viewBox="0 0 160 110" aria-hidden="true" focusable="false">
      <circle cx="52" cy="40" r="14" fill="#167D78" />
      <path d="M28 96c0-16 11-28 24-28s24 12 24 28z" fill="#167D78" />
      <circle cx="96" cy="48" r="11" fill="#E6A23C" />
      <path d="M78 96c0-13 8-23 18-23s18 10 18 23z" fill="#E6A23C" />
      <path d="M104 10h40a8 8 0 0 1 8 8v18a8 8 0 0 1-8 8h-22l-10 9v-9h-8a8 8 0 0 1-8-8V18a8 8 0 0 1 8-8z" fill="#FFFFFF" stroke="#172F49" strokeWidth="2" />
      <path d="M118 30c0-4 6-6 6-1 0-5 6-3 6 1 0 4-6 7-6 7s-6-3-6-7z" fill="#C94B4B" />
    </svg>
  );
}

function formatSeconds(ms: number) {
  const s = Math.floor(ms / 1000);
  return `0:${String(s).padStart(2, "0")}`;
}

export function FamilyScreen() {
  const { settings, t } = useSettings();
  const { progress, now } = useLearning();
  const f = getFamilyStrings(settings.language);
  const cs = getCompanionStrings(settings.language);
  const { setFamilyNotePlayed } = useCompanion();
  const lang = contentLanguage(settings.language);
  // The family report and link are written in Gujarati or English (family members may read either).
  const reportLang = lang === "gu" ? "gu" : "en";
  const bk = getBackupStrings(settings.language);
  const recorder = useRecorder({ maxMs: 61_000 });
  const playback = useAudioPlayback();

  const [recording, setRecording] = useState<FamilyRecording | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [family, setFamily] = useState<FamilySettings>(DEFAULT_FAMILY_SETTINGS);
  const [mode, setMode] = useState<"view" | "record">("view");
  const [recordedBy, setRecordedBy] = useState("");
  const [consent, setConsent] = useState(false);
  const [draft, setDraft] = useState<{ blob: Blob; durationMs: number } | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmKeepOff, setConfirmKeepOff] = useState(false);
  const [reportConsent, setReportConsent] = useState(false);
  const startedAt = useRef(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const refresh = useCallback(async () => {
    try {
      setRecording((await getRecording(indexedDbBackend)) ?? null);
    } catch {
      setRecording(null);
    }
    setLoaded(true);
  }, [setRecording]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time load from device storage
    setFamily(loadFamilySettings(window.localStorage));
    void refresh();
    return () => {
      if (timer.current) clearInterval(timer.current);
      stopAudio();
    };
  }, [refresh]);

  function updateFamily(next: FamilySettings) {
    setFamily(next);
    saveFamilySettings(window.localStorage, next);
  }

  async function finishRecording() {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    const blob = await recorder.stop();
    const durationMs = Date.now() - startedAt.current;
    if (blob.size < 1024) {
      setError(speechErrorMessage("empty_audio", t));
      return;
    }
    setDraft({ blob, durationMs });
  }

  async function startRecording() {
    setError("");
    setStatus("");
    if (!recordedBy.trim()) return setError(f.needName);
    if (!consent) return setError(f.needConsent);
    stopAudio();
    setDraft(null);
    try {
      await recorder.start();
    } catch (err) {
      const code: SpeechErrorCode = err instanceof SpeechError ? err.code : "mic_unavailable";
      setError(speechErrorMessage(code, t));
      return;
    }
    startedAt.current = Date.now();
    setElapsed(0);
    timer.current = setInterval(() => {
      const ms = Date.now() - startedAt.current;
      setElapsed(ms);
      if (ms >= MAX_MS) void finishRecording();
    }, 250);
  }

  async function save() {
    if (!draft) return;
    setError("");
    try {
      await saveRecording(indexedDbBackend, { blob: draft.blob, recordedBy, consentGiven: consent, durationMs: draft.durationMs });
      if (!family.retainRecording) updateFamily({ ...family, retainRecording: true });
      setDraft(null);
      setMode("view");
      setConsent(false);
      setStatus(f.saved);
      await refresh();
    } catch {
      setError(f.saveFailed);
    }
  }

  async function remove(message = f.deleted) {
    stopAudio();
    try {
      await deleteRecording(indexedDbBackend);
    } catch {
      // nothing stored
    }
    setConfirmDelete(false);
    setStatus(message);
    await refresh();
  }

  function cancelRecordFlow() {
    if (recorder.recording) recorder.cancel();
    if (timer.current) clearInterval(timer.current);
    setDraft(null);
    setMode("view");
    setError("");
  }

  // ----- Report -----
  const reportInput = family.reportSharingEnabled
    ? (() => {
        const s = summariseProgress(progress, now());
        // Only concepts that are fully learned go in the report.
        const learned = CONCEPTS.flatMap((c) => {
          const e = progress.concepts[c.id];
          if (!e || e.status !== "learned" || !e.learnedAt || !e.nextReviewAt) return [];
          return [{ id: c.id, title: c.text[reportLang].title, learnedAt: e.learnedAt, nextReviewAt: e.nextReviewAt }];
        });
        return { learned, dueCount: s.due };
      })()
    : null;
  const summary = reportInput ? buildFamilyReport(reportInput, reportLang, now()) : "";

  async function copyReport() {
    try {
      await navigator.clipboard.writeText(summary);
      setStatus(f.copied);
    } catch {
      setStatus("");
    }
  }

  const [link, setLink] = useState("");
  async function makeLink() {
    if (!reportInput) return;
    const url = buildSummaryLink(window.location.origin, reportInput, reportLang, now());
    setLink(url);
    try {
      await navigator.clipboard.writeText(url);
      setStatus(bk.linkCopied);
    } catch {
      setStatus(bk.linkReady);
    }
  }

  async function shareReport() {
    try {
      await navigator.share({ title: f.reportTitle, text: summary });
    } catch {
      // user cancelled
    }
  }

  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const isRecording = recorder.recording;

  return (
    <main className="page page--narrow">
      <ScreenHeader title={f.voiceTitle} subtitle={f.voiceIntro} icon={<HeartHandshake size={28} />} />

      <p className={styles.status} role="status" aria-live="polite">{status}</p>

      <section className={`card ${styles.voiceCard}`} aria-labelledby="fv-title">
        <div className={styles.voiceHead}>
          <FamilyIllustration />
          <div>
            <h2 id="fv-title" className="card__title">{f.voiceTitle}</h2>
            <p className={styles.realLabel}><BadgeCheck size={18} aria-hidden="true" /> {f.realLabel}</p>
          </div>
        </div>

        <ul className="rule-list">
          {f.rules.map((r, i) => (
            <li key={i}>
              <span className="rule-list__icon">{[<Mic key="m" size={22} />, <ShieldCheck key="s" size={22} />, <Users key="u" size={22} />][i]}</span>
              <span>{r}</span>
            </li>
          ))}
        </ul>

        {loaded && mode === "view" && recording && (
          <div className={styles.saved}>
            <dl className={styles.meta}>
              <div><dt>{f.recordedBy}</dt><dd>{recording.recordedBy}</dd></div>
              <div>
                <dt>{f.recordedOn}</dt>
                <dd>{new Date(recording.createdAt).toLocaleDateString(lang === "gu" ? "gu-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric" })}</dd>
              </div>
            </dl>
            <Waveform analyser={playback.playing ? playback.analyser : null} tone="light" />
            <div className="row">
              {playback.playing ? (
                <button type="button" className="btn btn--danger" onClick={stopAudio}>
                  <Square size={16} fill="currentColor" aria-hidden="true" /> {f.stop}
                </button>
              ) : (
                <button type="button" className="btn btn--primary" onClick={() => void playAudio(recording.blob).catch(() => {})}>
                  <Play size={18} aria-hidden="true" /> {f.play}
                </button>
              )}
              <button type="button" className="btn btn--secondary" onClick={() => { setRecordedBy(recording.recordedBy); setMode("record"); }}>
                <RefreshCw size={18} aria-hidden="true" /> {f.replace}
              </button>
              <button type="button" className="btn btn--danger-outline" onClick={() => setConfirmDelete(true)}>
                <Trash2 size={18} aria-hidden="true" /> {f.delete}
              </button>
            </div>
            <label className="check-row">
              <input
                type="checkbox"
                checked={recording.playOnHome === true}
                data-testid="play-on-home"
                onChange={(e) => {
                  const on = e.target.checked;
                  void setPlayOnHome(indexedDbBackend, on).then((r) => r && setRecording(r));
                  if (on) setFamilyNotePlayed(false);
                }}
              />
              <span>
                {cs.familyNoteToggle}
                <span className="muted small block">{cs.familyNoteToggleHint}</span>
              </span>
            </label>
            {confirmDelete && (
              <div className={styles.confirm} role="alertdialog" aria-label={f.deleteConfirm}>
                <p>{f.deleteConfirm}</p>
                <div className="row">
                  <button type="button" className="btn btn--danger" onClick={() => void remove()}>{f.deleteYes}</button>
                  <button type="button" className="btn btn--secondary" onClick={() => setConfirmDelete(false)}>{f.cancel}</button>
                </div>
              </div>
            )}

            <label className={styles.toggle}>
              <input
                type="checkbox"
                checked={family.retainRecording}
                onChange={(e) => (e.target.checked ? updateFamily({ ...family, retainRecording: true }) : setConfirmKeepOff(true))}
              />
              <span>
                <strong>{f.keepLabel}</strong>
                <span className="muted small">{f.keepHint}</span>
              </span>
            </label>
            {confirmKeepOff && (
              <div className={styles.confirm} role="alertdialog" aria-label={f.keepOffConfirm}>
                <p>{f.keepOffConfirm}</p>
                <div className="row">
                  <button
                    type="button"
                    className="btn btn--danger"
                    onClick={() => { updateFamily({ ...family, retainRecording: false }); setConfirmKeepOff(false); void remove(); }}
                  >
                    {f.deleteYes}
                  </button>
                  <button type="button" className="btn btn--secondary" onClick={() => setConfirmKeepOff(false)}>{f.cancel}</button>
                </div>
              </div>
            )}
          </div>
        )}

        {loaded && mode === "view" && !recording && (
          <div className={styles.empty}>
            <p className="muted">{f.noRecording}</p>
            <button type="button" className="btn btn--primary" onClick={() => setMode("record")}>
              <Mic size={18} aria-hidden="true" /> {f.startRecording}
            </button>
          </div>
        )}

        {mode === "record" && (
          <div className={styles.recorder}>
            <label className={styles.field}>
              <span>{f.recordedByLabel}</span>
              <input
                type="text"
                value={recordedBy}
                maxLength={60}
                placeholder={f.recordedByPlaceholder}
                onChange={(e) => setRecordedBy(e.target.value)}
                disabled={isRecording}
              />
            </label>
            <label className={styles.consent}>
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} disabled={isRecording} />
              <span>{f.consentLabel}</span>
            </label>

            <div className={styles.recordStage}>
              <button
                type="button"
                className={`${styles.recordButton} ${isRecording ? styles.recordButtonOn : ""}`}
                onClick={() => (isRecording ? void finishRecording() : void startRecording())}
                aria-pressed={isRecording}
              >
                {isRecording ? <Square size={30} fill="currentColor" aria-hidden="true" /> : <Mic size={34} aria-hidden="true" />}
                <span className={styles.srOnly}>{isRecording ? f.stopRecording : f.startRecording}</span>
              </button>
              <div className={styles.recordInfo}>
                <strong>{isRecording ? `${f.recordingNow} ${formatSeconds(elapsed)}` : f.startRecording}</strong>
                <span className="muted small">{f.maxLength}</span>
              </div>
              <Waveform analyser={isRecording ? recorder.analyser : null} tone="light" className={styles.recordWave} />
            </div>

            {draft && !isRecording && (
              <div className={styles.draft}>
                <p className="small muted">{f.preview}</p>
                <div className="row">
                  {playback.playing ? (
                    <button type="button" className="btn btn--danger" onClick={stopAudio}>
                      <Square size={16} fill="currentColor" aria-hidden="true" /> {f.stop}
                    </button>
                  ) : (
                    <button type="button" className="btn btn--secondary" onClick={() => void playAudio(draft.blob).catch(() => {})}>
                      <Play size={18} aria-hidden="true" /> {f.play}
                    </button>
                  )}
                  <button type="button" className="btn btn--primary" onClick={() => void save()}>
                    <Check size={18} aria-hidden="true" /> {f.save}
                  </button>
                  <button type="button" className="btn btn--secondary" onClick={() => setDraft(null)}>
                    <RefreshCw size={18} aria-hidden="true" /> {f.discard}
                  </button>
                </div>
              </div>
            )}
            {error && <p className="error-text" role="alert">{error}</p>}
            <button type="button" className="btn btn--secondary" onClick={cancelRecordFlow}>{f.cancel}</button>
          </div>
        )}
      </section>

      <section className={`card ${styles.reportCard}`} aria-labelledby="fr-title">
        <h2 id="fr-title" className="card__title"><Users size={22} aria-hidden="true" /> {f.reportTitle}</h2>
        <p>{f.reportIntro}</p>
        <ul className={styles.points}>
          {f.reportPoints.map((p, i) => (
            <li key={i}><ShieldCheck size={18} aria-hidden="true" /> <span>{p}</span></li>
          ))}
        </ul>

        {!family.reportSharingEnabled ? (
          <div className={styles.enable}>
            <label className={styles.consent}>
              <input type="checkbox" checked={reportConsent} onChange={(e) => setReportConsent(e.target.checked)} />
              <span>{f.reportConsent}</span>
            </label>
            <button
              type="button"
              className="btn btn--primary"
              disabled={!reportConsent}
              onClick={() => {
                updateFamily({ ...family, reportSharingEnabled: true, enabledAt: new Date().toISOString(), revokedAt: undefined });
                setReportConsent(false);
              }}
            >
              {f.reportEnable}
            </button>
            {family.revokedAt && <p className="muted small">{f.revoked}</p>}
          </div>
        ) : (
          <div className={styles.report}>
            <p className="label-safe small">{f.reportEnabledNote}</p>
            <pre className={styles.reportText} lang={htmlLang(lang)}>{summary}</pre>
            <div className="row">
              <button type="button" className="btn btn--primary" onClick={() => void copyReport()}>
                <Copy size={18} aria-hidden="true" /> {f.copy}
              </button>
              {canShare && (
                <button type="button" className="btn btn--secondary" onClick={() => void shareReport()}>
                  <Share2 size={18} aria-hidden="true" /> {f.share}
                </button>
              )}
              <button type="button" className="btn btn--secondary" onClick={() => void makeLink()} data-testid="family-link">
                <Link2 size={18} aria-hidden="true" /> {bk.makeLink}
              </button>
              <button
                type="button"
                className="btn btn--danger-outline"
                onClick={() => { updateFamily({ ...family, reportSharingEnabled: false, revokedAt: new Date().toISOString() }); setLink(""); setStatus(f.revoked); }}
              >
                {f.stopSharing}
              </button>
            </div>
            {link && (
              <div className={styles.linkBox}>
                <label htmlFor="family-link-url" className="small">{bk.linkReady}</label>
                <input id="family-link-url" className="text-input" readOnly value={link} onFocus={(e) => e.target.select()} />
              </div>
            )}
            <p className="muted small">{bk.linkLimits(LINK_DAYS)}</p>
          </div>
        )}
      </section>
    </main>
  );
}
