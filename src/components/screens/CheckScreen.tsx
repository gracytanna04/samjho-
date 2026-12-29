"use client";

// Scam-safety assistant, voice first: tap the mic and say what happened.
// In live mode the check runs as soon as the words are transcribed and the
// result is read aloud (Stop / Pause / Replay available). Typing remains a
// fallback, and demo mode works fully by text. RUKO is global (GlobalRuko).

import { redactSecrets } from "@/lib/redact";
import { htmlLang } from "@/i18n/languages";
import { toEngineText } from "@/lib/engineText";
import { trackLearning } from "@/lib/learningEvents";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { ListenButton } from "../ListenButton";
import {
  AlertTriangle, ArrowLeft, Ban, CheckCircle2, Globe, HelpCircle, Info, Loader2, Mic, Pause, Phone,
  PhoneOff, Play, RotateCcw, ShieldAlert, ShieldCheck, Square, Hand, ChevronDown, MessageSquareText,
  Link2Off, CreditCard, Building2, Smartphone, Camera, KeyRound, ClipboardPaste,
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
import { getScanStrings } from "@/i18n/scan";
import { decideHybrid, type AiOpinion, type HybridResult } from "@/engine/hybrid";
import { opinionFromExtraction } from "@/engine/aiOutput";
import { getUnderstandingHint, understand } from "@/providers/browser/llmUnderstanding";
import { llmEnabled } from "@/providers/browser/llmEnabled";
import type { ScanResponse } from "@/providers/browser/scan";
import { ScreenshotCheck } from "../check/ScreenshotCheck";
import { HybridDetails } from "../check/HybridDetails";
import { answerInsteadOfCheck, askOnceMore, type Turn } from "@/engine/conversation";
import { SideAnswer } from "../SideAnswer";
import { FamilyAlert } from "../check/FamilyAlert";
import { QuickFeedback } from "../check/QuickFeedback";
import { CheckArt } from "../guide/TileArt";
import { CopyHelp } from "../check/CopyHelp";

const stt = new HttpSpeechInput();
const MIN_AUDIO_BYTES = 1024;

type VoiceUi = "idle" | "recording" | "transcribing";

export function CheckScreen() {
  const { t, settings, voiceMode } = useSettings();
  const lang: SafetyLang = settings.language;
  const s = SAFETY_STRINGS[lang];
  const c = getCompanionStrings(settings.language);
  const ts = getTalkStrings(lang);
  const sc = getScanStrings(lang);
  const playback = useAudioPlayback();
  /** Read-back: what the voice said, waiting for "Yes, right" or "Fix" before checking. */
  const [heard, setHeard] = useState<string | null>(null);

  const [text, setText] = useState("");
  const [result, setResult] = useState<SafetyAssessment | null>(null);
  /** The hybrid (rules + checks + optional AI) details behind `result`. */
  const [hybrid, setHybrid] = useState<HybridResult | null>(null);
  /** Redacted text read from a screenshot, shown as "What the message says". */
  const [extracted, setExtracted] = useState<string | null>(null);
  /** The person typed a question ("how do I block my card?") instead of a message. */
  const [aside, setAside] = useState<Turn | null>(null);
  const [aiChecking, setAiChecking] = useState(false);
  const checkIdRef = useRef(0);
  /** Changes once per new check, so the optional feedback starts fresh. */
  const [checkSeq, setCheckSeq] = useState(0);
  const [voiceState, setVoiceState] = useState<VoiceUi>("idle");
  const [voiceError, setVoiceError] = useState<SpeechErrorCode | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const asideRef = useRef<HTMLDivElement>(null);
  const textRef = useRef(text);
  useEffect(() => {
    textRef.current = text;
  }, [text]);

  const live = voiceMode === "live";
  // A typed question gets an answer above the box: bring it into view, like a result.
  useEffect(() => {
    if (aside) requestAnimationFrame(() => asideRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
  }, [aside]);
  // Paste needs the async clipboard API (secure pages, most phones). Without it the button stays hidden.
  const canPaste = useSyncExternalStore(noSubscribe, () => !!navigator.clipboard?.readText, () => false);
  async function pasteFromClipboard() {
    try {
      const clip = (await navigator.clipboard.readText()).trim();
      if (!clip) return;
      // Hide OTP-like numbers before anything is shown on screen.
      setText(analyseSituation(clip.slice(0, 800), lang).redactedText);
      document.getElementById("situation")?.focus();
    } catch {
      document.getElementById("situation")?.focus(); // permission refused: long-press paste still works
    }
  }

  const speakResult = useCallback(
    async (r: SafetyAssessment, notice: HybridResult["notice"]) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const lead = r.level === "high_risk" && r.detected.includes("share_otp") ? sc.spokenStop : notice ? sc.noticeLine[notice] : null;
        await speakText(spokenParts(r, s, lead), settings.language, controller.signal);
      } catch (err) {
        if (!isAbort(err)) setVoiceError(err instanceof SpeechError ? err.code : "provider_error");
      }
    },
    [s, sc.spokenStop, sc.noticeLine, settings.language],
  );

  function showResult(h: HybridResult, displayText: string) {
    const r = displayText === h.assessment.redactedText ? h.assessment : { ...h.assessment, redactedText: redactSecrets(displayText).text };
    setHybrid(h);
    setResult(r);
    return r;
  }

  function focusResult() {
    requestAnimationFrame(() => { resultRef.current?.focus({ preventScroll: true }); resultRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }); });
  }

  async function runCheck(description: string, opts: { speak?: boolean } = {}) {
    const id = ++checkIdRef.current;
    setCheckSeq(id);
    setExtracted(null);
    setAside(null);
    // Extra languages: the English rules read an English translation; the screen shows what was said.
    const engineText = await toEngineText(description, lang);
    // A plain question gets an answer, not a verdict.
    const reply = answerInsteadOfCheck(engineText, lang);
    if (reply) {
      const more = reply.openQuestion ? await understand(description, lang) : null;
      if (id !== checkIdRef.current) return;
      const answered = (more?.answer && answerInsteadOfCheck(engineText, lang, more.answer)?.turn) || reply.turn;
      const turn = more?.missed ? askOnceMore({ turns: [answered] }, lang).turns[0] : answered;
      setResult(null);
      setHybrid(null);
      setAside(turn);
      if (opts.speak && live) void speakText([turn.text], settings.language).catch(() => {});
      return;
    }
    // 1. Rules first, instantly (works offline and without any AI).
    const first = decideHybrid({ text: description, engineText, lang });
    let r = showResult(first, description);
    let notice = first.notice;
    trackLearning({ type: "safetyCheck", level: r.level });
    if (r.redacted) setText(r.redactedText);
    focusResult();
    // 2. Optional AI opinion (≤ 3 s). It can only add warning signs; the rules still decide.
    if (await llmEnabled()) {
      setAiChecking(true);
      const hint = await getUnderstandingHint(description, lang === "gu" ? "gu" : "en", { mode: "safety" });
      if (id !== checkIdRef.current) return;
      setAiChecking(false);
      const ai: AiOpinion | null = hint
        ? { signals: hint.safetySignals, confidence: hint.needsClarification || hint.intent === "unknown" ? "low" : "medium", needsClarification: hint.needsClarification }
        : null;
      const second = decideHybrid({ text: description, engineText, lang, ai });
      r = showResult(second, description);
      notice = second.notice;
    }
    if (opts.speak && live) void speakResult(r, notice);
  }

  function onScanResult(scan: Extract<ScanResponse, { ok: true }>) {
    setCheckSeq(++checkIdRef.current);
    setAside(null);
    setAiChecking(false);
    const { extraction, links } = scan;
    const h = decideHybrid({ text: extraction.extractedText, translatedText: extraction.englishText, lang, links, ai: opinionFromExtraction(extraction) });
    const r = showResult(h, extraction.extractedText);
    setExtracted(r.redactedText);
    trackLearning({ type: "safetyCheck", level: r.level });
    focusResult();
    if (live) void speakResult(r, h.notice);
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

  const reportCard = result && (
    <section className={`card${result.showReporting ? " card--urgent" : ""}`} data-testid="report-card">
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
  );

  // Result: the verdict, then what to do, then why. The longer explanation sits in one fold.
  // The steps are never folded (they include hang up, call your bank and 1930).
  const resultBlock = result && (
    <div ref={resultRef} tabIndex={-1} aria-live="polite" className={styles.result} aria-labelledby="check-result-title">
      <h2 id="check-result-title" className="sr-only">{s.resultTitle}</h2>
      <section className={`${styles.verdictCard} ${styles[badgeClass(result)]}`} data-testid="verdict-card">
        <div className={styles.badge} data-testid="check-verdict" data-level={result.level} data-verdict={hybrid?.verdict}>
          <span className={styles.verdictIcon} aria-hidden="true">
            {result.level === "high_risk" ? (
              <Hand size={30} />
            ) : result.level === "likely_safe" ? (
              <CheckCircle2 size={30} />
            ) : result.level === "unclear" ? (
              <HelpCircle size={30} />
            ) : (
              <AlertTriangle size={30} />
            )}
          </span>
          <span className={styles.verdictText}>
            <span className={styles.verdictWord} data-testid="verdict-word">{hybrid ? sc.verdict[hybrid.verdict] : verdictWord(result, s)}</span>
            <span className={styles.verdictLine}>{levelLabel(result, s)}</span>
          </span>
        </div>
        {hybrid && <p className={styles.verdictSub} data-testid="hybrid-verdict" data-verdict={hybrid.verdict}>{sc.verdictLine[hybrid.verdict]}</p>}
        {hybrid?.notice && <p className={styles.verdictSub} data-testid="notice-line">{sc.noticeLine[hybrid.notice]}</p>}
        {aiChecking && (
          <p className={styles.aiStatus} role="status"><Loader2 size={16} className="spin" aria-hidden="true" /> {sc.analysing}</p>
        )}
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
              <button type="button" className={styles.playBtn} onClick={() => void speakResult(result, hybrid?.notice ?? null)}>
                <RotateCcw size={18} aria-hidden="true" /> {s.replay}
              </button>
            )}
          </div>
        )}
      </section>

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

      {hybrid?.verdict === "stop" && !settings.familyAlertOff && <FamilyAlert s={sc} phone={settings.familyPhone} />}
      {result.showReporting && reportCard}

      {result.clarifyingQuestions.length > 0 && (
        <section className="card" data-testid="check-clarify">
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

      {hybrid && <HybridDetails s={sc} h={hybrid} extractedText={extracted ?? undefined} />}
      {/* Where to report is always on screen (1930 and the portal), higher up when it is urgent. */}
      {!result.showReporting && reportCard}

      <details className={`disclosure ${styles.more}`} data-testid="check-more">
        <summary>
          <span><Info size={20} aria-hidden="true" /> {s.moreDetails}</span>
          <ChevronDown size={20} aria-hidden="true" />
        </summary>
        <div className={styles.moreBody}>
          <section>
            <h3 className={styles.sectionTitle}>{s.whyTitle}</h3>
            <p>{result.whyItMatters}</p>
          </section>
          <section className="golden-rules" data-testid="golden-rules">
            <h3 className={styles.sectionTitle}>{s.goldenTitle}</h3>
            <ol className="golden-rules__list">
              {result.goldenRules.map((g) => <li key={g} lang={htmlLang(lang)}>{g}</li>)}
            </ol>
          </section>
          <SourcesList sources={stepSources(result.stepIds)} />
          <p className="note">
            <Info size={18} aria-hidden="true" />
            <span>{result.uncertaintyNote}</span>
          </p>
          <details className="miss-answer" data-testid="miss-answer">
            <summary>{s.missQuestion}</summary>
            <p lang={htmlLang(lang)}>{s.missAnswer}</p>
          </details>
        </div>
      </details>
      {hybrid && <QuickFeedback key={checkSeq} s={sc} verdict={hybrid.verdict} />}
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

  const canSpeak = live || voiceMode === "checking";

  return (
    <div className="safety-zone safety-zone--calm" data-testid="safety-zone" data-alert={result?.level === "high_risk" ? "high" : undefined}>
    <main className="page page--narrow">
      <div className={styles.topRow}>
        <Link href="/" className="back-link">
          <ArrowLeft size={20} aria-hidden="true" />
          {t.back}
        </Link>
        <p className={`safety-calm ${styles.topCalm}`} data-testid="safety-calm">{c.safetyCalm}</p>
      </div>

      {readback}
      {aside && <div ref={asideRef} className={styles.asideWrap}><SideAnswer turn={aside} /></div>}
      {resultBlock}

      <section className={styles.panel} aria-labelledby="check-title">
        <div className={styles.panelHead}>
          <span className={styles.panelIcon}>
            <CheckArt className={styles.panelArt} />
          </span>
          <div className={styles.panelTitle}>
            <h1 id="check-title">{s.title}</h1>
            <p className={styles.panelSub}>{s.subtitle}</p>
          </div>
          <ListenButton text={`${s.title}. ${s.subtitle}`} iconOnly />
        </div>

        {/* 1. Paste or type: always works, with or without AI or voice. */}
        <div className={styles.inputHead}>
          <label htmlFor="situation" className={styles.label}>{s.inputHint}</label>
          {canPaste && (
            <button type="button" className={styles.pasteBtn} onClick={() => void pasteFromClipboard()} data-testid="check-paste">
              <ClipboardPaste size={18} aria-hidden="true" /> {s.pasteBtn}
            </button>
          )}
        </div>
        <textarea
          id="situation"
          className={styles.textarea}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={s.placeholder}
          maxLength={800}
          lang={htmlLang(lang)}
        />
        <CopyHelp lang={settings.language} />

        <div className={styles.actions}>
          <button type="button" className={styles.checkBtn} onClick={() => runCheck(text)} disabled={!text.trim()} data-testid="check-submit">
            <ShieldCheck size={20} aria-hidden="true" />
            {s.check}
          </button>
          {(text || result) && (
            <button type="button" className={styles.ghostBtn} onClick={() => { stopEverything(); setText(""); setResult(null); setHybrid(null); setExtracted(null); setAside(null); }}>
              {s.clear}
            </button>
          )}
        </div>

        {/* 2. Say it: only shown when voice can work, so nobody taps a dead button. */}
        {canSpeak && (
          <>
            <div className={styles.divider}><span>{s.orSay}</span></div>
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
                  <Loader2 size={30} className="spin" aria-hidden="true" />
                ) : voiceState === "recording" ? (
                  <Square size={26} fill="currentColor" aria-hidden="true" />
                ) : (
                  <Mic size={30} aria-hidden="true" />
                )}
              </button>
              <div className={styles.micText}>
                <p className={styles.micLabel} aria-live="polite">
                  {voiceState === "recording" ? s.listening : micLabel}
                </p>
                {live && <p className={styles.voiceNote}>{t.dontSaySecrets}</p>}
              </div>
            </div>
            {voiceState === "recording" && <Waveform analyser={recorder.analyser} className={styles.wave} />}
            {live && <MicStatus listening={voiceState === "recording"} />}
          </>
        )}
        {voiceError && (
          <p className={styles.voiceError} role="alert">{speechErrorMessage(voiceError, t)}</p>
        )}
      </section>

      {/* 3. Screenshot: hides itself when the server has no AI. */}
      <ScreenshotCheck s={sc} language={lang} onResult={onScanResult} />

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

const noSubscribe = () => () => {};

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

/**
 * The same content as spokenSummary, as separate fixed lines (no numbers), so every chunk is a
 * reviewed line that the audio cache can reuse (src/voice/fixedLines.ts safetyPhrases).
 */
export function spokenParts(r: SafetyAssessment, s: (typeof SAFETY_STRINGS)["en"], lead: string | null = null): string[] {
  const end = (x: string) => (/[.:!?।]$/.test(x.trim()) ? x : `${x}.`);
  const parts: string[] = [];
  if (lead) parts.push(lead);
  parts.push(end(levelLabel(r, s)));
  const signs = r.warningSigns.slice(0, 2);
  if (signs.length) parts.push(`${s.warningSignsTitle}:`, ...signs.map(end));
  parts.push(`${s.stepsTitle}:`, ...r.safeSteps.map(end));
  parts.push(`${s.goldenTitle}:`, ...r.goldenRules.map(end), end(s.spokenReporting));
  return parts;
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
