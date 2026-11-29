"use client";

// The voice-first screen: speak → see the transcript → get an answer → hear it.
// Every visual state matches what the app is REALLY doing:
//   idle → listening (mic is recording) → processing (waiting for server)
//   → speaking (audio is actually playing) → idle, or → error.

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Keyboard, Loader2, Mic, MessageSquareText, Play, RotateCcw, Send, Square, Volume2 } from "lucide-react";
import { RukoButton } from "../RukoButton";
import { useSettings } from "../SettingsProvider";
import { ScreenHeader } from "../ui/ScreenHeader";
import { Waveform } from "../ui/Waveform";
import { useRecorder } from "@/hooks/useRecorder";
import { useAudioPlayback } from "@/hooks/useAudioPlayback";
import { playAudio, stopAudio } from "@/lib/audioPlayer";
import { SpeechError, speechErrorMessage, type SpeechErrorCode } from "@/lib/speechErrors";
import { HttpSpeechInput, HttpSpeechOutput } from "@/providers/browser/httpSpeech";
import { KeywordUnderstanding } from "@/providers/browser/keywordUnderstanding";
import { CONCEPTS, DEMO_QUESTIONS, UNKNOWN_ANSWER, contentLanguage } from "@/content/concepts";
import { redactSecrets } from "@/lib/redact";

type Phase = "idle" | "listening" | "processing" | "speaking" | "error";

const stt = new HttpSpeechInput();
const tts = new HttpSpeechOutput();
const understanding = new KeywordUnderstanding();

export function VoiceScreen() {
  const { t, settings, voiceMode } = useSettings();
  const language = settings.language;
  const sendRef = useRef<(blob: Blob) => void>(() => {});
  const recorder = useRecorder({ onAutoStop: (blob) => sendRef.current(blob) });
  const playback = useAudioPlayback();

  const [phase, setPhase] = useState<Phase>("idle");
  const [errorCode, setErrorCode] = useState<SpeechErrorCode | null>(null);
  const [transcript, setTranscript] = useState("");
  const [transcriptIsSample, setTranscriptIsSample] = useState(false);
  const [redacted, setRedacted] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [answerAudio, setAnswerAudio] = useState<Blob | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const live = voiceMode === "live";

  // Keep the "speaking" state tied to real playback.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mirrors the external audio player's state
    if (playback.playing) setPhase("speaking");
    else setPhase((p) => (p === "speaking" ? "idle" : p));
  }, [playback.playing]);

  // Stop everything when leaving the screen.
  useEffect(() => () => {
    abortRef.current?.abort();
    stopAudio();
  }, []);

  const fail = useCallback((err: unknown) => {
    if (err instanceof DOMException && err.name === "AbortError") return; // user pressed Stop
    const code: SpeechErrorCode = err instanceof SpeechError ? err.code : "provider_error";
    setErrorCode(code);
    setPhase("error");
  }, []);

  /** Turns a question into an answer and (in live mode) speaks it. */
  const answerQuestion = useCallback(
    async (question: string) => {
      setErrorCode(null);
      setAnswerAudio(null);
      const lang = contentLanguage(language);
      const intent = await understanding.detectIntent(question, language);
      const concept = CONCEPTS.find((c) => c.id === intent.conceptId);
      const text = concept ? concept.text[lang].voiceAnswer : UNKNOWN_ANSWER[lang];
      setAnswer(text);

      if (!live) {
        setPhase("idle");
        return;
      }
      setPhase("processing");
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const audio = await tts.speak(text, language, controller.signal);
        setAnswerAudio(audio);
        await playAudio(audio);
      } catch (err) {
        fail(err);
      }
    },
    [language, live, fail],
  );

  /** Sends a finished recording for transcription, then answers it. */
  async function sendRecording(blob: Blob) {
    setPhase("processing");
    if (blob.size < 1024) {
      fail(new SpeechError("empty_audio"));
      return;
    }
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const result = await stt.transcribe(blob, language, controller.signal);
      if (result.text.trim().length < 2) throw new SpeechError("no_speech");
      setTranscript(result.text);
      setTranscriptIsSample(false);
      setRedacted(result.redacted);
      await answerQuestion(result.text);
    } catch (err) {
      fail(err);
    }
  }
  useEffect(() => {
    sendRef.current = (blob) => void sendRecording(blob);
  });

  async function onMicPress() {
    if (phase === "listening") {
      // Second tap: stop recording and send it.
      await sendRecording(await recorder.stop());
      return;
    }

    // First tap: start listening.
    stopAudio();
    setErrorCode(null);
    setAnswer(null);
    setAnswerAudio(null);
    setTranscript("");
    try {
      await recorder.start();
      setPhase("listening");
    } catch (err) {
      fail(err);
    }
  }

  function onSample(question: string) {
    setTranscript(question);
    setTranscriptIsSample(true);
    setRedacted(false);
    void answerQuestion(question);
  }

  const [typed, setTyped] = useState("");
  function onTyped() {
    const { text, redacted: hid } = redactSecrets(typed.trim());
    if (!text) return;
    setTranscript(text);
    setTranscriptIsSample(false);
    setRedacted(hid);
    setTyped("");
    void answerQuestion(text);
  }

  function onAskEdited() {
    const { text, redacted: hid } = redactSecrets(transcript);
    setTranscript(text);
    setRedacted(hid);
    void answerQuestion(text);
  }

  /** Ruko / Stop: interrupts recording, requests and playback immediately. */
  function onStop() {
    abortRef.current?.abort();
    recorder.cancel();
    stopAudio();
    setPhase("idle");
  }

  async function onReplay() {
    if (!answerAudio) return;
    try {
      await playAudio(answerAudio);
    } catch (err) {
      fail(err);
    }
  }

  const statusText: Record<Phase, string> = {
    idle: t.stateIdle,
    listening: t.stateListening,
    processing: t.stateProcessing,
    speaking: t.stateSpeaking,
    error: errorCode ? speechErrorMessage(errorCode, t) : t.stateError,
  };

  const busy = phase === "listening" || phase === "processing" || phase === "speaking";
  const analyser = phase === "listening" ? recorder.analyser : phase === "speaking" ? playback.analyser : null;

  return (
    <main className="page page--narrow">
      <ScreenHeader title={t.voiceTitle} />

      <section className={`voice-stage voice-stage--${phase}`} aria-live="polite">
        <span className={`mode-chip mode-chip--${live ? "live" : "demo"} voice-stage__mode`}>
          <span className="mode-chip__dot" aria-hidden="true" />
          {voiceMode === "checking" ? t.checkingVoice : live ? t.liveLabel : t.demoLabel}
        </span>

        {live ? (
          <button
            type="button"
            className={`mic-button mic-button--${phase}`}
            onClick={onMicPress}
            disabled={phase === "processing" || phase === "speaking"}
            aria-label={phase === "listening" ? t.tapToStop : t.stateIdle}
          >
            {phase === "processing" ? (
              <Loader2 size={48} className="spin" aria-hidden="true" />
            ) : phase === "listening" ? (
              <Square size={40} aria-hidden="true" fill="currentColor" />
            ) : (
              <Mic size={52} aria-hidden="true" />
            )}
          </button>
        ) : (
          <div className="mic-button mic-button--demo" aria-hidden="true">
            <Mic size={52} />
          </div>
        )}

        <Waveform analyser={analyser} tone="dark" className="voice-stage__wave" />

        <p className={`voice-stage__status${phase === "error" ? " is-error" : ""}`}>
          {phase === "error" && <AlertCircle size={22} aria-hidden="true" />}
          {live ? statusText[phase] : t.demoSampleTitle}
        </p>
        {phase === "listening" && <p className="voice-stage__hint">{t.tapToStop}</p>}
        <p className="voice-stage__hint">{t.dontSaySecrets}</p>

        <div className="voice-stage__controls">
          <RukoButton lang={contentLanguage(language)} onStop={onStop} className="voice-stage__ruko" />
          {phase === "error" && live && (
            <button type="button" className="btn btn--light" onClick={onMicPress}>
              <RotateCcw size={18} aria-hidden="true" />
              {t.retry}
            </button>
          )}
        </div>
        
      </section>

      <section className="card type-card">
        <label htmlFor="typed-question" className="card__title">
          <Keyboard size={20} aria-hidden="true" /> {t.typeInstead}
        </label>
        <div className="type-card__row">
          <input
            id="typed-question"
            className="text-input"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onTyped()}
            placeholder={t.typePlaceholder}
            maxLength={300}
            lang={language}
            disabled={busy}
          />
          <button type="button" className="btn btn--primary" onClick={onTyped} disabled={busy || !typed.trim()} aria-label={t.getAnswer}>
            <Send size={18} aria-hidden="true" />
          </button>
        </div>
      </section>

      {!live && voiceMode !== "checking" && (
        <section className="card">
          <h2 className="card__title">{t.demoSampleTitle}</h2>
          <p className="label-demo">{t.demoSampleNote}</p>
          <div className="chips">
            {DEMO_QUESTIONS[contentLanguage(language)].map((q) => (
              <button key={q} type="button" className="chip" onClick={() => onSample(q)}>
                <MessageSquareText size={18} aria-hidden="true" />
                {q}
              </button>
            ))}
          </div>
        </section>
      )}

      {transcript && (
        <section className="card transcript-card">
          <label htmlFor="transcript" className="card__title">{t.transcriptLabel}</label>
          {transcriptIsSample && <p className="label-demo">{t.demoSampleNote}</p>}
          <textarea
            id="transcript"
            className="transcript"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={2}
            maxLength={500}
            lang={language}
          />
          <p className="muted small">{t.transcriptHint}</p>
          {redacted && <p className="label-safe small">{t.redactedNote}</p>}
          <button type="button" className="btn btn--primary" onClick={onAskEdited} disabled={busy || !transcript.trim()}>
            <Send size={18} aria-hidden="true" />
            {t.getAnswer}
          </button>
        </section>
      )}

      {answer && (
        <section className="card answer-card">
          <h2 className="card__title">
            <Volume2 size={22} aria-hidden="true" />
            {t.responseLabel}
          </h2>
          <p className="answer-card__text" lang={contentLanguage(language)}>{answer}</p>
          {!live && <p className="label-demo">{t.demoNoAudio}</p>}
          {live && (
            <div className="row">
              <button type="button" className="btn btn--secondary" onClick={onReplay} disabled={!answerAudio || busy}>
                <Play size={18} aria-hidden="true" />
                {t.replay}
              </button>
              <button type="button" className="btn btn--danger-outline" onClick={onStop} disabled={phase !== "speaking"}>
                <Square size={16} aria-hidden="true" fill="currentColor" />
                {t.stop}
              </button>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
