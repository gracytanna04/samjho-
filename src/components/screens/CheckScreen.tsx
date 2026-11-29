"use client";

// Scam-safety assistant: describe a situation (typing or voice) and get
// deterministic warning signs and safe next steps. RUKO is always available.

import { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle, ArrowLeft, Ban, CheckCircle2, Globe, HelpCircle, Info, Loader2, Mic, Phone,
  PhoneOff, Play, ShieldAlert, ShieldCheck, Square, Hand,
} from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { RukoButton } from "../RukoButton";
import styles from "./CheckScreen.module.css";
import { analyseSituation, type SafetyAssessment } from "@/engine/safety";
import { SAFETY_EXAMPLES, SAFETY_STRINGS, type SafetyLang } from "@/i18n/safety";
import { useRecorder } from "@/hooks/useRecorder";
import { HttpSpeechInput, HttpSpeechOutput } from "@/providers/browser/httpSpeech";
import { playAudio, stopAudio } from "@/lib/audioPlayer";
import { useAudioPlayback } from "@/hooks/useAudioPlayback";
import { SpeechError, speechErrorMessage, type SpeechErrorCode } from "@/lib/speechErrors";

const stt = new HttpSpeechInput();
const tts = new HttpSpeechOutput();

export function CheckScreen() {
  const { t, settings, voiceMode } = useSettings();
  const lang: SafetyLang = settings.language === "en" ? "en" : "gu";
  const s = SAFETY_STRINGS[lang];
  const recorder = useRecorder();
  const playback = useAudioPlayback();

  const [text, setText] = useState("");
  const [result, setResult] = useState<SafetyAssessment | null>(null);
  const [voiceState, setVoiceState] = useState<"idle" | "recording" | "transcribing">("idle");
  const [voiceError, setVoiceError] = useState<SpeechErrorCode | null>(null);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const live = voiceMode === "live";

  function runCheck(description: string) {
    const r = analyseSituation(description, lang);
    setResult(r);
    if (r.redacted) setText(r.redactedText);
    requestAnimationFrame(() => resultRef.current?.focus());
  }

  async function onVoice() {
    setVoiceError(null);
    if (voiceState === "recording") {
      setVoiceState("transcribing");
      const blob = await recorder.stop();
      if (blob.size < 1024) {
        setVoiceError("empty_audio");
        setVoiceState("idle");
        return;
      }
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const res = await stt.transcribe(blob, settings.language, controller.signal);
        const next = text ? `${text} ${res.text}` : res.text;
        setText(next);
        runCheck(next);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === "AbortError")) {
          setVoiceError(err instanceof SpeechError ? err.code : "provider_error");
        }
      }
      setVoiceState("idle");
      return;
    }
    stopAudio();
    try {
      await recorder.start();
      setVoiceState("recording");
    } catch (err) {
      setVoiceError(err instanceof SpeechError ? err.code : "mic_unavailable");
    }
  }

  function stopEverything() {
    abortRef.current?.abort();
    recorder.cancel();
    setVoiceState("idle");
    setLoadingAudio(false);
  }

  async function listen() {
    if (!result) return;
    const spoken = [
      levelLabel(result, s),
      ...result.warningSigns,
      s.stepsTitle,
      ...result.safeSteps,
    ].join(" ");
    setLoadingAudio(true);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      // The provider limit is 1000 characters; cut at a sentence boundary.
      const audio = await tts.speak(trimForSpeech(spoken), settings.language, controller.signal);
      setLoadingAudio(false);
      await playAudio(audio);
    } catch (err) {
      setLoadingAudio(false);
      if (!(err instanceof DOMException && err.name === "AbortError")) {
        setVoiceError(err instanceof SpeechError ? err.code : "provider_error");
      }
    }
  }

  const baseline = [
    { icon: <Ban size={22} />, text: s.steps.no_secrets },
    { icon: <Hand size={22} />, text: s.steps.no_approve },
    { icon: <PhoneOff size={22} />, text: s.steps.hang_up },
    { icon: <ShieldCheck size={22} />, text: s.steps.call_bank },
  ];

  return (
    <main className="page page--narrow">
      <Link href="/" className="back-link">
        <ArrowLeft size={20} aria-hidden="true" />
        {t.back}
      </Link>

      <section className={styles.panel} aria-labelledby="check-title">
        <div className={styles.panelHead}>
          <span className={styles.panelIcon}>
            <ShieldAlert size={30} aria-hidden="true" />
          </span>
          <div>
            <h1 id="check-title">{s.title}</h1>
            <p className={styles.panelSub}>{s.subtitle}</p>
          </div>
        </div>

        <label htmlFor="situation" className={styles.label}>{s.inputLabel}</label>
        <textarea
          id="situation"
          className={styles.textarea}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={s.placeholder}
          maxLength={800}
          lang={lang}
        />

        <div className={styles.actions}>
          <button type="button" className={styles.checkBtn} onClick={() => runCheck(text)} disabled={!text.trim()}>
            <ShieldCheck size={20} aria-hidden="true" />
            {s.check}
          </button>
          <button
            type="button"
            className={`${styles.ghostBtn} ${voiceState === "recording" ? styles.recording : ""}`}
            onClick={onVoice}
            disabled={!live || voiceState === "transcribing"}
            aria-pressed={voiceState === "recording"}
          >
            {voiceState === "transcribing" ? (
              <Loader2 size={20} className="spin" aria-hidden="true" />
            ) : voiceState === "recording" ? (
              <Square size={18} fill="currentColor" aria-hidden="true" />
            ) : (
              <Mic size={20} aria-hidden="true" />
            )}
            {voiceState === "recording" ? s.stopRecording : voiceState === "transcribing" ? s.transcribing : s.speak}
          </button>
          {(text || result) && (
            <button type="button" className={styles.ghostBtn} onClick={() => { setText(""); setResult(null); }}>
              {s.clear}
            </button>
          )}
        </div>
        {voiceState === "recording" && <p className={styles.voiceNote} aria-live="polite">{s.listening}</p>}
        {!live && voiceMode !== "checking" && <p className={styles.voiceNote}>{s.voiceNeedsLive}</p>}
        {voiceError && (
          <p className={styles.voiceNote} role="alert">{speechErrorMessage(voiceError, t)}</p>
        )}

        <p className={styles.label}>{s.examplesTitle}</p>
        <div className={styles.examples}>
          {SAFETY_EXAMPLES[lang].map((ex) => (
            <button key={ex} type="button" className={styles.exampleChip} onClick={() => { setText(ex); runCheck(ex); }}>
              {ex}
            </button>
          ))}
        </div>
      </section>

      <div ref={resultRef} tabIndex={-1} aria-live="polite" className={styles.result}>
        {result ? (
          <>
            <div className={`${styles.badge} ${styles[badgeClass(result)]}`}>
              {result.level === "high_risk" ? (
                <AlertTriangle size={26} aria-hidden="true" />
              ) : result.level === "likely_safe" ? (
                <CheckCircle2 size={26} aria-hidden="true" />
              ) : result.level === "unclear" ? (
                <HelpCircle size={26} aria-hidden="true" />
              ) : (
                <ShieldAlert size={26} aria-hidden="true" />
              )}
              {levelLabel(result, s)}
            </div>

            {result.redacted && <p className="label-safe">{s.redactedNote}</p>}

            {result.warningSigns.length > 0 && (
              <section className="card">
                <h2 className={styles.sectionTitle}>{s.warningSignsTitle}</h2>
                <ul className={styles.signs}>
                  {result.warningSigns.map((w) => (
                    <li key={w}><AlertTriangle size={18} aria-hidden="true" /><span>{w}</span></li>
                  ))}
                </ul>
              </section>
            )}

            <section className="card">
              <h2 className={styles.sectionTitle}>{s.whyTitle}</h2>
              <p>{result.whyItMatters}</p>
            </section>

            <section className="card">
              <h2 className={styles.sectionTitle}>{s.stepsTitle}</h2>
              <ol className={styles.steps}>
                {result.safeSteps.map((step) => <li key={step}>{step}</li>)}
              </ol>
              {live && (
                <div className="row">
                  {playback.playing ? (
                    <button type="button" className="btn btn--danger" onClick={stopAudio}>
                      <Square size={16} fill="currentColor" aria-hidden="true" /> {t.stop}
                    </button>
                  ) : (
                    <button type="button" className="btn btn--secondary" onClick={listen} disabled={loadingAudio}>
                      {loadingAudio ? <Loader2 size={18} className="spin" aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
                      {s.listen}
                    </button>
                  )}
                </div>
              )}
            </section>

            {result.clarifyingQuestions.length > 0 && (
              <section className="card">
                <h2 className={styles.sectionTitle}>{s.clarifyTitle}</h2>
                <p className="muted small">{s.clarifyHint}</p>
                <div className={styles.clarify}>
                  {result.clarifyingQuestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      className="chip"
                      onClick={() => {
                        setText((prev) => (prev ? `${prev}\n${q} ` : `${q} `));
                        document.getElementById("situation")?.focus();
                      }}
                    >
                      <HelpCircle size={18} aria-hidden="true" />
                      {q}
                    </button>
                  ))}
                </div>
              </section>
            )}

            {result.showReporting && (
              <section className="card">
                <h2 className={styles.sectionTitle}>{s.reportTitle}</h2>
                <a href="tel:1930" className="report-link" onClick={stopAudio}>
                  <Phone size={22} aria-hidden="true" />
                  <span>{s.report1930}</span>
                </a>
                <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="report-link">
                  <Globe size={22} aria-hidden="true" />
                  <span>{s.reportPortal}</span>
                </a>
              </section>
            )}

            <p className="note">
              <Info size={18} aria-hidden="true" />
              <span>{result.uncertaintyNote}</span>
            </p>
          </>
        ) : (
          <section className="card">
            <h2 className={styles.sectionTitle}>{s.beforeTitle}</h2>
            <ol className="safety-steps">
              {baseline.map((b) => (
                <li key={b.text}>
                  <span className="safety-steps__icon">{b.icon}</span>
                  <span>{b.text}</span>
                </li>
              ))}
            </ol>
            <p className="note">
              <Info size={18} aria-hidden="true" />
              <span>{s.uncertainty}</span>
            </p>
          </section>
        )}
      </div>

      <RukoButton lang={lang} onStop={stopEverything} className={styles.rukoDock} />
    </main>
  );
}

function levelLabel(r: SafetyAssessment, s: (typeof SAFETY_STRINGS)["en"]): string {
  switch (r.level) {
    case "high_risk": return s.levelHigh;
    case "suspicious": return s.levelSuspicious;
    case "unclear": return s.levelUnclear;
    case "likely_safe": return s.levelSafe;
  }
}

function badgeClass(r: SafetyAssessment): "high" | "suspicious" | "unclear" | "safe" {
  return r.level === "high_risk" ? "high" : r.level === "suspicious" ? "suspicious" : r.level === "unclear" ? "unclear" : "safe";
}

function trimForSpeech(text: string, max = 950): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = Math.max(cut.lastIndexOf("."), cut.lastIndexOf("।"));
  return end > 200 ? cut.slice(0, end + 1) : cut;
}
