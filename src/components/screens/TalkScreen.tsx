"use client";

// "Talk to Samjho": a multi-turn voice conversation.
//
// The pieces (provider calls never happen in JSX):
//   AudioCaptureService (useRecorder)  → records only after the user presses the mic
//   HttpSpeechInput                    → server route → Sarvam Saaras (speech → text)
//   conversation engine (respond)      → fixed rules decide what Samjho says
//   speakText                          → chunked Bulbul speech, played in order
//   nextVoiceState                     → the one source of truth for what the UI shows
//
// Everything works by typing too (demo mode, or when speaking isn't possible).

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle, Keyboard, Loader2, Mic, Pause, Phone, Play, RotateCcw, Send, ShieldAlert, Square, Volume2,
} from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { useLearning } from "../LearningProvider";
import { Waveform } from "../ui/Waveform";
import { RUKO_EVENT, triggerRuko } from "../GlobalRuko";
import { useRecorder } from "@/hooks/useRecorder";
import { useAudioPlayback } from "@/hooks/useAudioPlayback";
import { pauseAudio, resumeAudio, stopAudio } from "@/lib/audioPlayer";
import { SpeechError, speechErrorMessage, type SpeechErrorCode } from "@/lib/speechErrors";
import { HttpSpeechInput } from "@/providers/browser/httpSpeech";
import { speakText } from "@/voice/speak";
import { markDone, markMicStop, markText } from "@/voice/timing";
import { nextVoiceState, type VoiceState } from "@/voice/conversationState";
import {
  greet, initialContext, respond, startLesson, startRevision, startSafety,
  type ConvContext, type Effect, type Result, type Turn,
} from "@/engine/conversation";
import { CONCEPTS, contentLanguage, getConcept, type ConceptId } from "@/content/concepts";
import { recordLevelSeen, recordRecall, recordTeachBack, summariseProgress } from "@/lib/progress";
import { redactSecrets } from "@/lib/redact";
import { getTalkStrings } from "@/i18n/talk";
import { SAFETY_STRINGS } from "@/i18n/safety";
import styles from "./TalkScreen.module.css";

type Message =
  | { id: number; role: "you"; text: string; redacted: boolean }
  | { id: number; role: "samjho"; turn: Turn };

const stt = new HttpSpeechInput();
let nextId = 1;

export function TalkScreen() {
  const router = useRouter();
  const { t, settings, voiceMode } = useSettings();
  const learning = useLearning();
  const language = settings.language;
  const lang = contentLanguage(language);
  const s = getTalkStrings(lang);
  const safetyStrings = SAFETY_STRINGS[lang];
  const live = voiceMode === "live";

  const [voice, dispatch] = useReducer(nextVoiceState, "IDLE" as VoiceState);
  const [errorCode, setErrorCode] = useState<SpeechErrorCode | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [mode, setMode] = useState<ConvContext["mode"]>("idle");
  const [typed, setTyped] = useState("");
  const ctxRef = useRef<ConvContext>(initialContext(lang));
  const abortRef = useRef<AbortController | null>(null);
  const lastSpokenRef = useRef("");
  const logEndRef = useRef<HTMLDivElement>(null);

  const playback = useAudioPlayback();
  const sendRef = useRef<(blob: Blob) => void>(() => {});
  const recorder = useRecorder({ onAutoStop: (blob) => sendRef.current(blob) });

  // Keep the latest learning state reachable from async callbacks.
  const learningRef = useRef(learning);
  useEffect(() => {
    learningRef.current = learning;
  });
  const dueIds = () => summariseProgress(learningRef.current.progress, learningRef.current.now()).dueIds;

  // SPEAKING only when audio is really playing.
  useEffect(() => {
    if (playback.state === "playing") dispatch({ type: "AUDIO_STARTED" });
  }, [playback.state]);

  const fail = useCallback((err: unknown) => {
    if (err instanceof DOMException && err.name === "AbortError") return;
    setErrorCode(err instanceof SpeechError ? err.code : "provider_error");
    dispatch({ type: "FAIL" });
  }, []);

  /** Speaks Samjho's words (live mode only). Resolves when finished or stopped. */
  const speak = useCallback(
    async (parts: string[]) => {
      const text = parts.join("\n");
      lastSpokenRef.current = text;
      if (!live || !text) {
        markDone();
        dispatch({ type: "AUDIO_DONE" });
        return;
      }
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        await speakText(parts, language, controller.signal);
        markDone();
        if (!controller.signal.aborted) dispatch({ type: "AUDIO_DONE" });
      } catch (err) {
        markDone();
        fail(err);
      }
    },
    [live, language, fail],
  );

  const applyEffects = useCallback(
    (effects: Effect[]) => {
      for (const e of effects) {
        if (e.type === "levelSeen") learningRef.current.update((p, at) => recordLevelSeen(p, e.conceptId, e.style, at));
        else if (e.type === "teachBack")
          learningRef.current.update((p, at) => recordTeachBack(p, e.conceptId, e, at));
        else if (e.type === "recall") learningRef.current.update((p, at) => recordRecall(p, e.conceptId, e.passed, at));
        else if (e.type === "showRuko") {
          triggerRuko();
          router.push("/ruko");
        }
      }
    },
    [router],
  );

  /** Shows (and in live mode speaks) an engine result. */
  const apply = useCallback(
    (r: Result, { speakIt = true }: { speakIt?: boolean } = {}) => {
      ctxRef.current = r.ctx;
      setMode(r.ctx.mode);
      setMessages((m) => [...m, ...r.turns.map((turn) => ({ id: nextId++, role: "samjho" as const, turn }))]);
      applyEffects(r.effects);
      if (r.effects.some((e) => e.type === "showRuko")) return;
      const parts = r.turns.map((x) => x.text);
      if (speakIt) void speak(parts);
      else lastSpokenRef.current = parts.join("\n");
    },
    [applyEffects, speak],
  );

  /** One user utterance (spoken or typed) → Samjho's reply. */
  const handleUtterance = useCallback(
    (raw: string, opts: { lowConfidence?: boolean; redacted?: boolean; fromVoice?: boolean } = {}) => {
      const { text, redacted } = redactSecrets(raw.trim());
      setErrorCode(null);
      if (text) setMessages((m) => [...m, { id: nextId++, role: "you", text, redacted: redacted || !!opts.redacted }]);
      markText(opts.fromVoice ? "voice" : "typed");
      dispatch({ type: "TRANSCRIBED" });
      apply(respond(ctxRef.current, { text, lowConfidence: opts.lowConfidence }, { dueIds: dueIds() }));
    },
    [apply],
  );

  /** Starts (or restarts) the conversation in the current language. */
  const begin = useCallback(
    (start?: { learn?: ConceptId; mode?: string }) => {
      abortRef.current?.abort();
      stopAudio();
      setMessages([]);
      setErrorCode(null);
      dispatch({ type: "RESET" });
      const ctx = initialContext(lang);
      // Opening lines are shown but not spoken automatically: audio only
      // starts after the user does something.
      if (start?.learn) apply(startLesson(ctx, start.learn), { speakIt: false });
      else if (start?.mode === "revise") apply(startRevision(ctx, dueIds()), { speakIt: false });
      else if (start?.mode === "safety") apply(startSafety(ctx), { speakIt: false });
      else apply(greet(ctx, { dueIds: dueIds() }), { speakIt: false });
    },
    [lang, apply],
  );

  // Start once progress is loaded; restart when the language changes.
  // Deep links: /talk?learn=otp, /talk?mode=revise, /talk?mode=safety
  useEffect(() => {
    if (!learning.loaded) return;
    const q = new URLSearchParams(window.location.search);
    const learn = q.get("learn");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- starts the conversation once data is ready
    begin({ learn: learn && getConcept(learn) ? (learn as ConceptId) : undefined, mode: q.get("mode") ?? undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run on load and on language change only
  }, [learning.loaded, lang]);

  // Global RUKO: cancel recording, requests and speech.
  useEffect(() => {
    const onRuko = () => {
      abortRef.current?.abort();
      recorder.cancel();
      dispatch({ type: "INTERRUPT" });
    };
    window.addEventListener(RUKO_EVENT, onRuko);
    return () => window.removeEventListener(RUKO_EVENT, onRuko);
  }, [recorder]);

  // Leaving the screen stops everything.
  useEffect(() => () => {
    abortRef.current?.abort();
    stopAudio();
  }, []);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [messages.length]);

  async function sendRecording(blob: Blob) {
    markMicStop();
    dispatch({ type: "STOP_LISTENING" });
    if (blob.size < 1024) {
      fail(new SpeechError("empty_audio"));
      return;
    }
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const result = await stt.transcribe(blob, language, controller.signal);
      // Saaras gives no confidence score in transcribe mode, so very short or
      // empty transcripts count as "not sure": Samjho asks again, never guesses.
      const text = result.text.trim();
      handleUtterance(text, { lowConfidence: text.replace(/\s/g, "").length < 2, redacted: result.redacted, fromVoice: true });
    } catch (err) {
      fail(err);
    }
  }
  useEffect(() => {
    sendRef.current = (blob) => void sendRecording(blob);
  });

  async function onMic() {
    if (voice === "LISTENING") {
      await sendRecording(await recorder.stop());
      return;
    }
    // Barge-in: pressing the mic while Samjho talks stops the speech first.
    abortRef.current?.abort();
    stopAudio();
    if (voice === "RESPONDING" || voice === "PROCESSING") dispatch({ type: "INTERRUPT" });
    setErrorCode(null);
    dispatch({ type: "MIC_PRESSED" });
    try {
      await recorder.start();
      dispatch({ type: "PERMISSION_GRANTED" });
    } catch (err) {
      fail(err);
    }
  }

  function onStop() {
    abortRef.current?.abort();
    recorder.cancel();
    stopAudio();
    dispatch({ type: "INTERRUPT" });
  }

  function onReplay(text = lastSpokenRef.current) {
    if (!text) return;
    stopAudio();
    dispatch({ type: "RESET" });
    dispatch({ type: "TRANSCRIBED" });
    void speak([text]);
  }

  function onTyped() {
    if (!typed.trim()) return;
    handleUtterance(typed);
    setTyped("");
  }

  const busy = voice === "PROCESSING" || voice === "PERMISSION_REQUESTED";
  const speaking = voice === "SPEAKING" || voice === "RESPONDING";
  const analyser = voice === "LISTENING" ? recorder.analyser : voice === "SPEAKING" ? playback.analyser : null;
  const statusText = voice === "ERROR" && errorCode ? speechErrorMessage(errorCode, t) : s.states[voice];
  const due = learning.loaded ? summariseProgress(learning.progress, learning.now()).dueIds : [];

  return (
    <main className={`page page--narrow ${styles.page}`}>
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{s.title}</h1>
          <p className={styles.intro}>{s.intro}</p>
        </div>
        <div className={styles.headMeta}>
          <span className={`mode-chip mode-chip--${live ? "live" : "demo"}`}>
            <span className="mode-chip__dot" aria-hidden="true" />
            {voiceMode === "checking" ? t.checkingVoice : live ? t.liveLabel : t.demoLabel}
          </span>
          <span className={styles.modeTag}>{s.modeLabels[mode]}</span>
        </div>
      </header>

      {!live && voiceMode !== "checking" && <p className={styles.demoNote}>{s.demoNote}</p>}

      <section className={styles.log} role="log" aria-live="polite" aria-label={s.title}>
        {messages.map((m) =>
          m.role === "you" ? (
            <div key={m.id} className={`${styles.bubble} ${styles.you}`} data-role="you">
              <span className={styles.who}>{s.you}</span>
              <p lang={language}>{m.text}</p>
              {m.redacted && <p className={styles.hidden}>{s.hiddenNumbers}</p>}
            </div>
          ) : (
            <div key={m.id} className={`${styles.bubble} ${styles.samjho} ${styles[m.turn.kind] ?? ""}`} data-role="samjho" data-kind={m.turn.kind}>
              <span className={styles.who}>
                {s.samjho}
                {m.turn.safety && (
                  <span className={`${styles.level} ${styles[`level_${m.turn.safety.level}`]}`}>
                    <ShieldAlert size={14} aria-hidden="true" />
                    {levelLabel(m.turn.safety.level, safetyStrings)}
                  </span>
                )}
              </span>
              <p lang={lang} className={styles.turnText}>{m.turn.text}</p>
              {m.turn.safety?.showReporting && (
                <div className={styles.report}>
                  <a href="tel:1930" className="btn btn--danger-outline btn--sm"><Phone size={16} aria-hidden="true" /> 1930</a>
                  <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="btn btn--secondary btn--sm">cybercrime.gov.in</a>
                </div>
              )}
              {live && (
                <button type="button" className={styles.listen} onClick={() => onReplay(m.turn.text)} disabled={busy}>
                  <Volume2 size={16} aria-hidden="true" /> {s.listen}
                </button>
              )}
            </div>
          ),
        )}
        {(voice === "PROCESSING" || voice === "RESPONDING") && (
          <div className={`${styles.bubble} ${styles.samjho} ${styles.pending}`} aria-hidden="true">
            <Loader2 size={18} className="spin" /> {s.states[voice]}
          </div>
        )}
        <div ref={logEndRef} />
      </section>

      {mode === "idle" && (
        <section className={styles.starters} aria-label={s.startTitle}>
          <h2 className={styles.smallTitle}>{s.startTitle}</h2>
          <div className={styles.chips}>
            {CONCEPTS.map((c) => (
              <button key={c.id} type="button" className="chip" onClick={() => apply(startLesson(ctxRef.current, c.id))} disabled={busy}>
                {s.learnTopic}: {c.text[lang].title}
              </button>
            ))}
            {due.length > 0 && (
              <button type="button" className={`chip ${styles.chipAccent}`} onClick={() => apply(startRevision(ctxRef.current, due))} disabled={busy}>
                <RotateCcw size={16} aria-hidden="true" /> {s.reviseNow} ({due.length})
              </button>
            )}
            <button type="button" className="chip" onClick={() => apply(startSafety(ctxRef.current))} disabled={busy}>
              <ShieldAlert size={16} aria-hidden="true" /> {s.checkSituation}
            </button>
          </div>
        </section>
      )}

      {(mode === "learning" || mode === "revision") && (
        <section className={styles.starters} aria-label={s.quickTitle}>
          <h2 className={styles.smallTitle}>{s.quickTitle}</h2>
          <div className={styles.chips}>
            {s.quick.map((q) => (
              <button key={q.say} type="button" className="chip" onClick={() => handleUtterance(q.say)} disabled={busy}>
                “{q.label}”
              </button>
            ))}
          </div>
        </section>
      )}

      <section className={`${styles.dock} ${styles[`dock_${voice}`] ?? ""}`} data-voice-state={voice}>
        <Waveform analyser={analyser} tone="dark" className={styles.wave} />
        <p className={`${styles.status}${voice === "ERROR" ? ` ${styles.error}` : ""}`} aria-live="assertive">
          {voice === "ERROR" && <AlertCircle size={18} aria-hidden="true" />}
          {live ? statusText : s.demoNote.split(":")[0]}
        </p>
        <div className={styles.dockRow}>
          <button
            type="button"
            className={styles.ctrl}
            data-testid="talk-pause"
            onClick={() => (playback.state === "paused" ? resumeAudio() : pauseAudio())}
            disabled={!live || (playback.state !== "playing" && playback.state !== "paused")}
            aria-label={playback.state === "paused" ? s.resume : s.pause}
          >
            {playback.state === "paused" ? <Play size={22} aria-hidden="true" /> : <Pause size={22} aria-hidden="true" />}
            <span>{playback.state === "paused" ? s.resume : s.pause}</span>
          </button>

          {live ? (
            <button
              type="button"
              data-testid="talk-mic"
              className={`${styles.mic} ${styles[`mic_${voice}`] ?? ""}`}
              onClick={onMic}
              disabled={busy}
              aria-label={voice === "LISTENING" ? s.tapToFinish : speaking ? s.tapToInterrupt : s.tapToSpeak}
            >
              {busy ? (
                <Loader2 size={44} className="spin" aria-hidden="true" />
              ) : voice === "LISTENING" ? (
                <Square size={36} fill="currentColor" aria-hidden="true" />
              ) : (
                <Mic size={46} aria-hidden="true" />
              )}
            </button>
          ) : (
            <div className={`${styles.mic} ${styles.micDemo}`} aria-hidden="true"><Mic size={46} /></div>
          )}

          {speaking || voice === "LISTENING" ? (
            <button type="button" data-testid="talk-stop" className={`${styles.ctrl} ${styles.ctrlStop}`} onClick={onStop} aria-label={s.stop}>
              <Square size={20} fill="currentColor" aria-hidden="true" />
              <span>{s.stop}</span>
            </button>
          ) : (
            <button type="button" className={styles.ctrl} onClick={() => onReplay()} disabled={!live || !messages.some((m) => m.role === "samjho") || busy} aria-label={s.replay}>
              <RotateCcw size={22} aria-hidden="true" />
              <span>{s.replay}</span>
            </button>
          )}
        </div>
        {live && <p className={styles.micLabel}>{voice === "LISTENING" ? s.tapToFinish : speaking ? s.tapToInterrupt : s.tapToSpeak}</p>}
        <p className={styles.secret}>{t.dontSaySecrets}</p>
      </section>

      <section className={styles.typeRow}>
        <label htmlFor="talk-typed" className={styles.smallTitle}>
          <Keyboard size={18} aria-hidden="true" /> {s.typeInstead}
        </label>
        <div className="type-card__row">
          <input
            id="talk-typed"
            className="text-input"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onTyped()}
            placeholder={s.typePlaceholder}
            maxLength={400}
            lang={language}
            disabled={busy || voice === "LISTENING"}
          />
          <button type="button" className="btn btn--primary" onClick={onTyped} disabled={busy || !typed.trim()} aria-label={s.send}>
            <Send size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="row">
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => begin()}>
            <RotateCcw size={16} aria-hidden="true" /> {s.newConversation}
          </button>
          <Link href="/learn" className="btn btn--secondary btn--sm">{t.learn}</Link>
        </div>
      </section>
    </main>
  );
}

function levelLabel(level: string, s: (typeof SAFETY_STRINGS)["gu"]) {
  if (level === "high_risk") return s.levelHigh;
  if (level === "suspicious") return s.levelSuspicious;
  if (level === "likely_safe") return s.levelSafe;
  return s.levelUnclear;
}
