"use client";

// Scam-safety assistant, voice first: tap the mic and say what happened.
// In live mode the check runs as soon as the words are transcribed and the
// result is read aloud (Stop / Pause / Replay available). Typing remains a
// fallback, and demo mode works fully by text. RUKO is global (GlobalRuko).

import { redactSecrets } from "@/lib/redact";
import { htmlLang } from "@/i18n/languages";
import { toEngineText } from "@/lib/engineText";
import { trackLearning } from "@/lib/learningEvents";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ListenButton } from "../ListenButton";
import {
  AlertTriangle, ArrowLeft, Ban, CheckCircle2, Globe, HelpCircle, Info, Loader2, Mic, Pause, Phone,
  PhoneOff, Play, RotateCcw, ShieldAlert, ShieldCheck, Square, Hand, ChevronDown, MessageSquareText,
  Link2Off, CreditCard, Building2, Smartphone, Camera, KeyRound,
} from "lucide-react";
import { useSettings } from "../SettingsProvider";
import styles from "./CheckScreen.module.css";
import { analyseSituation, type SafetyAssessment } from "@/engine/safety";
import { SAFETY_EXAMPLES, SAFETY_STRINGS, type SafetyLang, type StepId } from "@/i18n/safety";
import { useRecorder } from "@/hooks/useRecorder";
import { HttpSpeechInput } from "@/providers/browser/httpSpeech";
import { pauseAudio, resumeAudio, stopAudio } from "@/lib/audioPlayer";
import { useAudioPlayback } from "@/hooks/useAudioPlayback";
import { speakText } from "@/voice/speak";
import { Waveform } from "../ui/Waveform";
import { SpeechError, speechErrorMessage, type SpeechErrorCode } from "@/lib/speechErrors";
import { SourcesList } from "../companion/SourcesList";
import { MicStatus } from "../companion/MicStatus";
import { stepSources } from "@/content/sources";
import { getCompanionStrings } from "@/i18n/companion";
import { getTalkStrings } from "@/i18n/talk";

const stt = new HttpSpeechInput();
const MIN_AUDIO_BYTES = 1024;

type VoiceUi = "idle" | "recording" | "transcribing";

export function CheckScreen() {
  const { t, settings, voiceMode } = useSettings();
  const lang: SafetyLang = settings.language;
  const s = SAFETY_STRINGS[lang];
  const c = getCompanionStrings(settings.language);
  const ts = getTalkStrings(lang);
  const playback = useAudioPlayback();
  /** Read-back: what the voice said, waiting for "Yes, right" or "Fix" before checking. */
  const [heard, setHeard] = useState<string | null>(null);

  const [text, setText] = useState("");
  const [result, setResult] = useState<SafetyAssessment | null>(null);
  const [voiceState, setVoiceState] = useState<VoiceUi>("idle");
  const [voiceError, setVoiceError] = useState<SpeechErrorCode | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const textRef = useRef(text);
  useEffect(() => {
    textRef.current = text;
  }, [text]);

  const live = voiceMode === "live";

  const speakResult = useCallback(
    async (r: SafetyAssessment) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        await speakText(spokenSummary(r, s), settings.language, controller.signal);
      } catch (err) {
        if (!isAbort(err)) setVoiceError(err instanceof SpeechError ? err.code : "provider_error");
      }
    },
    [s, settings.language],
  );

  async function runCheck(description: string, opts: { speak?: boolean } = {}) {
    // Extra languages: the English rules read an English translation; the screen shows what was said.
    const engineText = await toEngineText(description, lang);
    const r = engineText === description ? analyseSituation(description, lang) : { ...analyseSituation(engineText, lang), redactedText: redactSecrets(description).text };
    setResult(r);
    trackLearning({ type: "safetyCheck", level: r.level });
    if (r.redacted) setText(r.redactedText);
    requestAnimationFrame(() => { resultRef.current?.focus({ preventScroll: true }); resultRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }); });
    if (opts.speak && live) void speakResult(r);
  }

  const handleAudio = useCallback(
    async (blob: Blob) => {
      if (blob.size < MIN_AUDIO_BYTES) {
        setVoiceError("empty_audio");
        setVoiceState("idle");
        return;
      }
      setVoiceState("transcribing");
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const res = await stt.transcribe(blob, settings.language, controller.signal);
        if (controller.signal.aborted) return;
        if (!res.text.trim()) {
          setVoiceError("no_speech");
        } else {
          const prev = textRef.current.trim();
          const next = prev ? `${prev}\n${res.text}` : res.text;
          // Hide secret-looking numbers before showing or reading back anything.
          const shown = analyseSituation(next, lang).redactedText;
          setText(shown);
          // Read back first: "I heard … Is that right?" The check runs after Yes.
          setHeard(shown);
          setResult(null);
          void speakText([`${ts.heardYou} ${shown}`], settings.language).catch(() => {});
        }
      } catch (err) {
        if (!isAbort(err)) setVoiceError(err instanceof SpeechError ? err.code : "provider_error");
      }
      setVoiceState("idle");
    },
    [lang, settings.language, ts.heardYou],
  );

  function confirmHeard() {
    if (heard === null) return;
    setHeard(null);
    runCheck(heard, { speak: true });
  }

  // Sends by itself shortly after you stop talking (tapping the button still works).
  const recorder = useRecorder({ endOfSpeech: true, onAutoStop: (blob) => void handleAudio(blob) });

  const stopEverything = useCallback(() => {
    abortRef.current?.abort();
    recorder.cancel();
    stopAudio();
    setVoiceState("idle");
  }, [recorder]);

  // Global RUKO: cancel recording, requests and speech.
  useEffect(() => {
    const onRuko = () => stopEverything();
    window.addEventListener("samjho:ruko", onRuko);
    return () => window.removeEventListener("samjho:ruko", onRuko);
  }, [stopEverything]);

  useEffect(() => () => {
    abortRef.current?.abort();
    stopAudio();
  }, []);

  async function onMic() {
    setVoiceError(null);
    if (voiceState === "recording") {
      const blob = await recorder.stop();
      await handleAudio(blob);
      return;
    }
    if (voiceState === "transcribing") return;
    // Barge-in: speaking stops as soon as the person wants to talk.
    abortRef.current?.abort();
    stopAudio();
    try {
      await recorder.start();
      setVoiceState("recording");
    } catch (err) {
      setVoiceError(err instanceof SpeechError ? err.code : "mic_unavailable");
    }
  }

  const baseline = [
    { icon: <Ban size={22} />, text: s.steps.no_secrets },
    { icon: <Hand size={22} />, text: s.steps.no_approve },
    { icon: <PhoneOff size={22} />, text: s.steps.hang_up },
    { icon: <ShieldCheck size={22} />, text: s.steps.call_bank },
  ];

  const micLabel =
    voiceState === "recording" ? s.stopRecording : voiceState === "transcribing" ? s.transcribing : s.tellWhatHappened;

  const resultBlock = result && (
    <div ref={resultRef} tabIndex={-1} aria-live="polite" className={styles.result} aria-labelledby="check-result-title">
      <h2 id="check-result-title" className="sr-only">{s.resultTitle}</h2>
            <div className={`${styles.badge} ${styles[badgeClass(result)]}`} data-testid="check-verdict" data-level={result.level}>
              {result.level === "high_risk" ? (
                <AlertTriangle size={26} aria-hidden="true" />
              ) : result.level === "likely_safe" ? (
                <CheckCircle2 size={26} aria-hidden="true" />
              ) : result.level === "unclear" ? (
                <HelpCircle size={26} aria-hidden="true" />
              ) : (
                <ShieldAlert size={26} aria-hidden="true" />
              )}
              <span className={styles.verdictText}>
                <span className={styles.verdictWord} data-testid="verdict-word">{verdictWord(result, s)}</span>
                <span className={styles.verdictLine}>{levelLabel(result, s)}</span>
              </span>
            </div>

            {live && (
              <div className={styles.playbar} role="group" aria-label={s.listen}>
                {playback.state === "buffering" ? (
                  <span className={styles.playStatus}>
                    <Loader2 size={18} className="spin" aria-hidden="true" /> {s.preparingAudio}
                  </span>
                ) : null}
                {playback.state === "playing" && (
                  <button type="button" className={styles.playBtn} onClick={pauseAudio}>
                    <Pause size={18} aria-hidden="true" /> {s.pause}
                  </button>
                )}
                {playback.state === "paused" && (
                  <button type="button" className={styles.playBtn} onClick={resumeAudio}>
                    <Play size={18} aria-hidden="true" /> {s.resume}
                  </button>
                )}
                {playback.state !== "idle" ? (
                  <button type="button" className={`${styles.playBtn} ${styles.playStop}`} onClick={() => { abortRef.current?.abort(); stopAudio(); }}>
                    <Square size={16} fill="currentColor" aria-hidden="true" /> {s.stopReading}
                  </button>
                ) : (
                  <button type="button" className={styles.playBtn} onClick={() => void speakResult(result)}>
                    <RotateCcw size={18} aria-hidden="true" /> {s.replay}
                  </button>
                )}
              </div>
            )}

            {result.redacted && <p className="label-safe">{s.redactedNote}</p>}

            <section className="card" data-testid="check-steps">
              <div className={styles.cardHead}>
                <h2 className={styles.sectionTitle}>{s.stepsTitle}</h2>
                <ListenButton text={result.safeSteps.join(" ")} iconOnly label={s.listen} />
              </div>
              {/* Each step: icon + ≤ 6 words; the full sentence is spoken and read by screen readers. */}
              <ol className={styles.steps}>
                {result.stepIds.map((id, i) => (
                  <li key={id} className={styles.shortStep}>
                    <span className={styles.stepIcon} aria-hidden="true">{STEP_ICON[id] ?? <ShieldCheck size={22} />}</span>
                    <span aria-hidden="true">{s.stepsShort[id]}</span>
                    <span className="sr-only">{result.safeSteps[i]}</span>
                  </li>
                ))}
              </ol>
            </section>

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


            {result.clarifyingQuestions.length > 0 && (
              <section className="card">
                <h2 className={styles.sectionTitle}>{s.clarifyTitle}</h2>
                <p className="muted small">{live ? `${s.clarifyHint} ${s.answerByVoice}.` : s.clarifyHint}</p>
                <div className={styles.clarify}>
                  {result.clarifyingQuestions.map((q) => (
                    <div key={q} className={styles.clarifyRow}>
                      <button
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
                      {live && (
                        <button
                          type="button"
                          className={styles.clarifyMic}
                          onClick={onMic}
                          disabled={voiceState === "transcribing"}
                          aria-label={`${s.answerByVoice}: ${q}`}
                        >
                          {voiceState === "recording" ? (
                            <Square size={16} fill="currentColor" aria-hidden="true" />
                          ) : (
                            <Mic size={18} aria-hidden="true" />
                          )}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            <SourcesList sources={stepSources(result.stepIds)} tone="dark" />

              <section className="card golden-rules" data-testid="golden-rules">
                <h2 className={styles.sectionTitle}>{s.goldenTitle}</h2>
                <ol className="golden-rules__list">
                  {result.goldenRules.map((g) => <li key={g} lang={htmlLang(lang)}>{g}</li>)}
                </ol>
              </section>

              <section className={`card${result.showReporting ? " card--urgent" : ""}`}>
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

            <p className="note">
              <Info size={18} aria-hidden="true" />
              <span>{result.uncertaintyNote}</span>
            </p>
            <details className="miss-answer" data-testid="miss-answer">
              <summary>{s.missQuestion}</summary>
              <p lang={htmlLang(lang)}>{s.missAnswer}</p>
            </details>
    </div>
  );

  const readback = heard !== null && (
    <section className={styles.readback} aria-labelledby="readback-title" data-testid="check-readback">
      <h2 id="readback-title" className={styles.sectionTitle}>{ts.heardYou}</h2>
      <p className={styles.readbackText} lang={htmlLang(lang)}>“{heard}”</p>
      <div className={styles.actions}>
        <button type="button" className={styles.checkBtn} onClick={confirmHeard} data-testid="check-readback-yes">
          <CheckCircle2 size={20} aria-hidden="true" /> {ts.yes}
        </button>
        <button
          type="button"
          className={styles.ghostBtn}
          onClick={() => {
            setHeard(null);
            stopAudio();
            document.getElementById("situation")?.focus();
          }}
          data-testid="check-readback-fix"
        >
          {ts.fix}
        </button>
      </div>
    </section>
  );

  return (
    <div className={`safety-zone${result?.level === "high_risk" ? " safety-zone--alert" : ""}`} data-testid="safety-zone" data-alert={result?.level === "high_risk" ? "high" : undefined}>
    <main className="page page--narrow">
      {/* Back and the calm line share one row so the mic and the text box fit above the fold at 360 px. */}
      <div className={styles.topRow}>
        <Link href="/" className="back-link">
          <ArrowLeft size={20} aria-hidden="true" />
          {t.back}
        </Link>
        <p className={`safety-calm ${styles.topCalm}`} data-testid="safety-calm">{c.safetyCalm}</p>
      </div>

      {readback}
      {resultBlock}

      <section className={styles.panel} aria-labelledby="check-title">
        <div className={styles.panelHead}>
          <span className={styles.panelIcon}>
            <ShieldAlert size={30} aria-hidden="true" />
          </span>
          <div className={styles.panelTitle}>
            <h1 id="check-title">{s.title}</h1>
            <p className={`${styles.panelSub} sr-only`}>{s.subtitle}</p>
          </div>
          <ListenButton text={`${s.title}. ${s.subtitle}`} iconOnly />
        </div>

        <div className={styles.micArea}>
          <button
            type="button"
            className={`${styles.micBtn} ${voiceState === "recording" ? styles.micRecording : ""}`}
            onClick={onMic}
            disabled={!live || voiceState === "transcribing"}
            aria-pressed={voiceState === "recording"}
            aria-label={micLabel}
          >
            {voiceState === "transcribing" ? (
              <Loader2 size={40} className="spin" aria-hidden="true" />
            ) : voiceState === "recording" ? (
              <Square size={34} fill="currentColor" aria-hidden="true" />
            ) : (
              <Mic size={40} aria-hidden="true" />
            )}
          </button>
          <p className={styles.micLabel} aria-live="polite">
            {voiceState === "recording" ? s.listening : micLabel}
          </p>
          {voiceState === "recording" && <Waveform analyser={recorder.analyser} tone="dark" className={styles.wave} />}
          {live && <MicStatus listening={voiceState === "recording"} tone="dark" />}
          {live && <p className={styles.voiceNote}>{t.dontSaySecrets}</p>}
          {!live && voiceMode !== "checking" && <p className={styles.voiceNote}>{s.voiceNeedsLive}</p>}
          {voiceError && (
            <p className={styles.voiceNote} role="alert">{speechErrorMessage(voiceError, t)}</p>
          )}
        </div>

        <div className={styles.divider}><span>{s.orType}</span></div>

        <label htmlFor="situation" className={styles.label}>{s.inputLabel}</label>
        <textarea
          id="situation"
          className={styles.textarea}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={s.placeholder}
          maxLength={800}
          lang={htmlLang(lang)}
        />

        <div className={styles.actions}>
          <button type="button" className={styles.checkBtn} onClick={() => runCheck(text)} disabled={!text.trim()} data-testid="check-submit">
            <ShieldCheck size={20} aria-hidden="true" />
            {s.check}
          </button>
          {(text || result) && (
            <button type="button" className={styles.ghostBtn} onClick={() => { stopEverything(); setText(""); setResult(null); }}>
              {s.clear}
            </button>
          )}
        </div>

      </section>


      <details className={`disclosure ${styles.examplesBox}`}>
        <summary>
          <span><MessageSquareText size={20} aria-hidden="true" /> {s.examplesTitle}</span>
          <ChevronDown size={20} aria-hidden="true" />
        </summary>
        <div className={styles.examples}>
          {SAFETY_EXAMPLES[lang].map((ex) => (
            <button key={ex} type="button" className={styles.exampleChip} onClick={() => { setText(ex); runCheck(ex); }}>
              {ex}
            </button>
          ))}
        </div>
      </details>

      {!result && (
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
    </main>
    </div>
  );
}

function isAbort(err: unknown): boolean {
  return err instanceof DOMException && err.name === "AbortError";
}

/** What is read aloud: level, top two warning signs, numbered steps, reporting. */
export function spokenSummary(r: SafetyAssessment, s: (typeof SAFETY_STRINGS)["en"]): string {
  const parts = [levelLabel(r, s) + "."];
  const signs = r.warningSigns.slice(0, 2);
  if (signs.length) parts.push(`${s.warningSignsTitle}: ${signs.join(" ")}`);
  parts.push(`${s.stepsTitle}:`);
  r.safeSteps.forEach((step, i) => parts.push(`${i + 1}. ${step}`));
  parts.push(`${s.goldenTitle}: ${r.goldenRules.join(" ")}`);
  parts.push(s.spokenReporting);
  return parts.join(" ");
}

const STEP_ICON: Partial<Record<StepId, ReactNode>> = {
  no_secrets: <Ban size={22} />,
  no_approve: <Hand size={22} />,
  hang_up: <PhoneOff size={22} />,
  no_links_apps: <Link2Off size={22} />,
  call_bank: <Phone size={22} />,
  report: <Phone size={22} />,
  lost_1930: <Phone size={22} />,
  lost_portal: <Globe size={22} />,
  lost_block: <CreditCard size={22} />,
  verify_official: <Building2 size={22} />,
  receive_no_pin: <Hand size={22} />,
  keep_evidence: <Camera size={22} />,
  change_secret: <KeyRound size={22} />,
  call_operator: <Smartphone size={22} />,
  no_agency_money: <ShieldAlert size={22} />,
  official_number: <CreditCard size={22} />,
  loan_registered: <Building2 size={22} />,
};

function verdictWord(r: SafetyAssessment, s: (typeof SAFETY_STRINGS)["en"]): string {
  const w = s.verdictWord;
  return r.level === "high_risk" ? w.high : r.level === "suspicious" ? w.suspicious : r.level === "unclear" ? w.unclear : w.safe;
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
