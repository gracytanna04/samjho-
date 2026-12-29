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

import { htmlLang } from "@/i18n/languages";
import { toEngineText } from "@/lib/engineText";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle, Check, Keyboard, Pencil, Loader2, Mic, Pause, Phone, Play, RotateCcw, Send, ShieldAlert, Square, Volume2,
} from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { getElderStrings } from "@/i18n/elder";
import { useLearning } from "../LearningProvider";
import { useCompanion } from "../CompanionProvider";
import { Waveform } from "../ui/Waveform";
import { MicStatus } from "../companion/MicStatus";
import { getCompanionStrings } from "@/i18n/companion";
import { RUKO_EVENT, triggerRuko } from "../GlobalRuko";
import { isLoaded } from "@/i18n/extra/registry";
import { useRecorder } from "@/hooks/useRecorder";
import { useConversationEffects } from "@/hooks/useConversationEffects";
import { useAudioPlayback } from "@/hooks/useAudioPlayback";
import { pauseAudio, resumeAudio, stopAudio } from "@/lib/audioPlayer";
import { SpeechError, speechErrorMessage, type SpeechErrorCode } from "@/lib/speechErrors";
import { HttpSpeechInput } from "@/providers/browser/httpSpeech";
import { speakText } from "@/voice/speak";
import { helloSpokenRecently, markHelloSpoken } from "@/voice/hello";
import { getUnderstandingHint, understand, type RecentLine } from "@/providers/browser/llmUnderstanding";
import { markDone, markMicStop, markText } from "@/voice/timing";
import { nextVoiceState, type VoiceState } from "@/voice/conversationState";
import {
  askOnceMore, correctSafety, detectCommand, greet, initialContext, respond, startFromCheck, startLesson, startRevision, startSafety,
  type ConvContext, type Result, type Turn,
} from "@/engine/conversation";
import { contentLanguage, getConcept, type ConceptId } from "@/content/concepts";
import { visibleConcepts } from "@/content/visible";
import { summariseProgress } from "@/lib/progress";
import { redactSecrets } from "@/lib/redact";
import { takeCheckedMessage } from "@/lib/checkHandoff";
import { AiNote } from "../companion/AiNote";
import { SourcesList } from "../companion/SourcesList";
import { getTalkStrings } from "@/i18n/talk";
import { SAFETY_STRINGS } from "@/i18n/safety";
import styles from "./TalkScreen.module.css";
import { SamjhoGuide } from "../guide/SamjhoGuide";
import { getEasyStrings } from "@/i18n/easy";
import { ConceptArt } from "../illustrations";

type Message =
  | { id: number; role: "you"; text: string; redacted: boolean }
  | { id: number; role: "samjho"; turn: Turn };

const stt = new HttpSpeechInput();
let nextId = 1;

export function TalkScreen() {
  const { t, settings, voiceMode } = useSettings();
  const elder = getElderStrings(settings.language);
  const easy = getEasyStrings(settings.language);
  const learning = useLearning();
  const { companion, loaded: companionLoaded } = useCompanion();
  const nameRef = useRef("");
  nameRef.current = companionLoaded ? companion.name ?? "" : "";
  // The spoken hello was blocked by the browser (no tap yet): show "Tap to hear".
  const [needsTap, setNeedsTap] = useState(false);
  const language = settings.language;
  const lang = contentLanguage(language);
  const s = getTalkStrings(lang);
  const [showAllTopics, setShowAllTopics] = useState(false);
  // Like a call: only the latest lines show; earlier ones fold away until asked for.
  const [showWhole, setShowWhole] = useState(false);
  const cs = getCompanionStrings(lang);
  const safetyStrings = SAFETY_STRINGS[lang];
  const live = voiceMode === "live";
  // Hindi (and other extra languages) load their text first; start talking only once it's here.
  const langReady = isLoaded(language);

  const [voice, dispatch] = useReducer(nextVoiceState, "IDLE" as VoiceState);
  const [errorCode, setErrorCode] = useState<SpeechErrorCode | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [mode, setMode] = useState<ConvContext["mode"]>("idle");
  /** True while a lesson waits on "Want an example?" / "Shall I ask you a question?". */
  const [offer, setOffer] = useState(false);
  const [typed, setTyped] = useState("");
  const [fixing, setFixing] = useState<string | null>(null);
  const ctxRef = useRef<ConvContext>(initialContext(lang));
  /** The last few lines (redacted), so the AI can understand "it" and "that man". Kept in memory only. */
  const recentRef = useRef<RecentLine[]>([]);
  const remember = (who: RecentLine["who"], text: string) => {
    recentRef.current = [...recentRef.current, { who, text }].slice(-6);
  };
  const abortRef = useRef<AbortController | null>(null);
  const lastSpokenRef = useRef("");
  const logEndRef = useRef<HTMLDivElement>(null);

  const playback = useAudioPlayback();
  const sendRef = useRef<(blob: Blob) => void>(() => {});
  // Earlier pieces of a long recording, already being transcribed.
  const segmentsRef = useRef<Promise<{ text: string; redacted: boolean }>[]>([]);
  const segmentAbortRef = useRef<AbortController | null>(null);
  const segmentRef = useRef<(blob: Blob) => void>(() => {});
  const recorder = useRecorder({
    maxMs: 60_000, // up to a minute, sent as ≤25 s pieces
    endOfSpeech: true, // stops ~0.7 s after the user goes quiet; tapping still works
    segmentMs: 25_000,
    onSegment: (blob) => segmentRef.current(blob),
    onAutoStop: (blob) => sendRef.current(blob),
  });

  // Keep the latest learning state reachable from async callbacks.
  const learningRef = useRef(learning);
  useEffect(() => {
    learningRef.current = learning;
  });
  /** What this person has learnt already, so answers start from there. It stays on the phone. */
  const deps = () => ({ dueIds: dueIds(), known: learningRef.current.progress.concepts });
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

  const applyEffects = useConversationEffects();

  /** Shows (and in live mode speaks) an engine result. */
  const apply = useCallback(
    (r: Result, { speakIt = true }: { speakIt?: boolean } = {}) => {
      ctxRef.current = r.ctx;
      setMode(r.ctx.mode);
      setOffer(r.ctx.mode === "learning" && (r.ctx.step === "offer_example" || r.ctx.step === "offer_question"));
      setMessages((m) => [...m, ...r.turns.map((turn) => ({ id: nextId++, role: "samjho" as const, turn }))]);
      remember("samjho", r.turns.map((turn) => turn.text).join(" "));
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
      const ctx = ctxRef.current;
      const recent = recentRef.current;
      if (text) remember("person", text);
      const moved = () => ctxRef.current !== ctx; // the conversation moved on (RUKO, restart)
      void (async () => {
        const engineText = await toEngineText(text, lang);
        if (moved()) return;
        const input = { text: engineText, lowConfidence: opts.lowConfidence };
        // 1. The rules, at once. An emergency, a command, a repeated question or a clear answer never waits for the AI.
        const byRules = respond(ctx, input, deps());
        const urgent = byRules.turns.some((x) => x.safety?.level === "high_risk" || x.safety?.postIncident);
        const { openQuestion, gradable } = byRules;
        if (opts.lowConfidence || urgent || byRules.settled || (detectCommand(engineText) && !openQuestion && !gradable)) return apply(byRules);
        // 2. Optional AI, one call, ≤ 5 s: what the person means. For a lesson answer, which ideas are in it and a warm sentence about it;
        //    otherwise an answer to what they asked, a warning sign, or that they are lost.
        if (openQuestion || gradable) {
          const offering = ctx.step === "offer_example" || ctx.step === "offer_question"; // no lesson question was asked yet
          const more = await understand(text, lang, { recent, topic: ctx.conceptId, ...(offering ? {} : { question: ctx.question?.text, pointIds: ctx.question?.pointIds }) });
          if (moved()) return;
          if (!more) return apply(byRules);
          const { llmGrade, reaction, missed } = more;
          const told = respond(ctx, { ...input, llmGrade, reaction, ...(openQuestion ? { hint: more.hint, answer: more.answer } : {}) }, deps());
          return apply(missed ? askOnceMore(told, lang) : told);
        }
        const hint = await getUnderstandingHint(text, lang, { mode: ctx.mode, question: ctx.question?.text, recent });
        if (moved()) return;
        apply(hint ? respond(ctx, { ...input, hint }, deps()) : byRules);
      })();
    },
    [apply, lang, language],
  );

  /** Starts (or restarts) the conversation in the current language. */
  const begin = useCallback(
    (start?: { learn?: ConceptId; mode?: string; fromCheck?: boolean }) => {
      abortRef.current?.abort();
      stopAudio();
      setMessages([]);
      recentRef.current = [];
      setErrorCode(null);
      dispatch({ type: "RESET" });
      const ctx = initialContext(lang);
      const checked = start?.fromCheck ? takeCheckedMessage() : null;
      // Opening lines are shown but not spoken automatically: audio only
      // starts after the user does something.
      if (checked) {
        setMessages([{ id: nextId++, role: "you", text: checked.text, redacted: false }]);
        remember("person", checked.text);
        apply(startFromCheck(ctx, checked), { speakIt: false });
      } else if (start?.learn) apply(startLesson(ctx, start.learn, undefined, deps()), { speakIt: false });
      else if (start?.mode === "revise") apply(startRevision(ctx, dueIds()), { speakIt: false });
      else if (start?.mode === "safety") apply(startSafety(ctx), { speakIt: false });
      else {
        const r = greet(ctx, { dueIds: dueIds(), name: nameRef.current });
        apply(r, { speakIt: false });
        // Say hello out loud as soon as the page opens (just the greeting line, not the long help).
        void sayHello(r.turns[0]?.text ?? "");
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sayHello only reads refs
    [lang, apply],
  );

  /** Speak the hello. If the browser blocks sound before a tap, wait for the first tap anywhere. */
  async function sayHello(text: string) {
    lastSpokenRef.current = text;
    if (!live || !text || helloSpokenRecently()) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      dispatch({ type: "TRANSCRIBED" });
      await speakText(text, language, controller.signal);
      markHelloSpoken();
      if (!controller.signal.aborted) dispatch({ type: "AUDIO_DONE" });
    } catch (err) {
      if (controller.signal.aborted || (err instanceof DOMException && err.name === "AbortError")) return;
      dispatch({ type: "RESET" });
      if (err instanceof SpeechError && err.code === "playback_failed") {
        setNeedsTap(true);
        return;
      }
      fail(err);
    }
  }

  // Autoplay blocked: the first tap anywhere on the page plays the hello.
  useEffect(() => {
    if (!needsTap) return;
    const onTap = (e: Event) => {
      setNeedsTap(false);
      const target = e.target as HTMLElement | null;
      // Pressing the mic itself should start listening, not talking.
      if (target?.closest("[data-testid='talk-mic'], input, textarea, a")) return;
      onReplay();
    };
    window.addEventListener("pointerdown", onTap, { once: true });
    return () => window.removeEventListener("pointerdown", onTap);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onReplay reads refs only
  }, [needsTap]);

  // Start once progress is loaded; restart when the language changes.
  // Deep links: /talk?learn=otp, /talk?mode=revise, /talk?mode=safety
  useEffect(() => {
    if (!learning.loaded || !companionLoaded || !langReady) return;
    const q = new URLSearchParams(window.location.search);
    const learn = q.get("learn");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- starts the conversation once data is ready
    begin({ learn: learn && getConcept(learn) ? (learn as ConceptId) : undefined, mode: q.get("mode") ?? undefined, fromCheck: q.get("from") === "check" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run on load and on language change only
  }, [learning.loaded, companionLoaded, lang, langReady]);

  // Global RUKO: cancel recording, requests and speech.
  useEffect(() => {
    const onRuko = () => {
      segmentAbortRef.current?.abort();
      segmentsRef.current = [];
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
    // Scroll inside the conversation box only, so the page itself doesn't jump on load.
    const box = logEndRef.current?.parentElement;
    if (box) box.scrollTo({ top: box.scrollHeight, behavior: messages.length > 2 ? "smooth" : "auto" });
    // After the first exchange, also bring the newest reply into view on the page if it is hidden
    // (for example under the mic dock after typing). "nearest" does nothing when it is already visible.
    if (messages.length > 2) logEndRef.current?.previousElementSibling?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [messages.length]);

  function resetSegments() {
    segmentAbortRef.current?.abort();
    segmentAbortRef.current = null;
    segmentsRef.current = [];
  }

  async function sendRecording(blob: Blob) {
    markMicStop();
    dispatch({ type: "STOP_LISTENING" });
    const earlier = segmentsRef.current;
    segmentsRef.current = [];
    if (blob.size < 1024 && earlier.length === 0) {
      fail(new SpeechError("empty_audio"));
      return;
    }
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const last = blob.size >= 1024 ? stt.transcribe(blob, language, controller.signal) : Promise.resolve({ text: "", redacted: false });
      const parts = await Promise.all([...earlier, last]);
      // Saaras gives no confidence score in transcribe mode, so very short or
      // empty transcripts count as "not sure": Samjho asks again, never guesses.
      const text = parts.map((p) => p.text.trim()).filter(Boolean).join(" ");
      const redacted = parts.some((p) => p.redacted);
      handleUtterance(text, { lowConfidence: text.replace(/\s/g, "").length < 2, redacted, fromVoice: true });
    } catch (err) {
      fail(err);
    }
  }
  useEffect(() => {
    sendRef.current = (blob) => void sendRecording(blob);
    segmentRef.current = (blob) => {
      if (blob.size < 1024) return;
      segmentAbortRef.current ??= new AbortController();
      const p = stt.transcribe(blob, language, segmentAbortRef.current.signal);
      p.catch(() => {}); // surfaced when awaited in sendRecording
      segmentsRef.current.push(p);
    };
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
    resetSegments();
    dispatch({ type: "MIC_PRESSED" });
    try {
      await recorder.start();
      dispatch({ type: "PERMISSION_GRANTED" });
    } catch (err) {
      fail(err);
    }
  }

  function onStop() {
    resetSegments();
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

  /** "Fix": the user corrects the description Samjho read back. */
  function onFix() {
    if (fixing === null || !fixing.trim()) return;
    const { text, redacted } = redactSecrets(fixing.trim());
    setFixing(null);
    setMessages((m) => [...m, { id: nextId++, role: "you", text, redacted }]);
    markText("typed");
    dispatch({ type: "TRANSCRIBED" });
    apply(correctSafety(ctxRef.current, text));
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
  const lastSamjhoId = [...messages].reverse().find((m) => m.role === "samjho")?.id;
  // Samjho just judged what you described as HIGH RISK: the whole screen turns red with a big RUKO.
  // Stays red until you say something new (or start a new conversation).
  const lastYouIdx = messages.map((m) => m.role).lastIndexOf("you");
  // During the call you see your last words and everything Samjho said after them.
  const hiddenCount = Math.max(0, lastYouIdx);
  const highRisk = messages.slice(lastYouIdx + 1).some((m) => m.role === "samjho" && m.turn.safety?.level === "high_risk");
  const due = learning.loaded ? summariseProgress(learning.progress, learning.now()).dueIds : [];

  return (
    // Safety talk stays calm and light, like Check: a clear red banner on high risk, never a red screen.
    <div className={mode === "safety" || highRisk ? "safety-zone safety-zone--calm safety-zone--talk" : undefined} data-mode={mode} data-alert={highRisk ? "high" : undefined}>
    <main className={`page page--narrow ${styles.page}`}>
      {(mode === "safety" || highRisk) && <p className="safety-calm" data-testid="safety-calm">{cs.safetyCalm}</p>}
      {highRisk && (
        <Link href="/ruko" className={styles.alertRuko} data-testid="talk-alert-ruko" onClick={() => triggerRuko()}>
          <ShieldAlert size={30} aria-hidden="true" />
          <span>
            <strong>{safetyStrings.levelHigh}</strong>
            <span className={styles.alertSub}>{safetyStrings.ruko} · {safetyStrings.rukoTitle}</span>
          </span>
        </Link>
      )}
      {/* The call: Samjho's face in the middle, one plain line saying whose turn it is. */}
      <header className={`${styles.head} ${styles.stage}`}>
        <span className={`${styles.orb} ${styles.stageOrb} ${speaking ? styles.orbTalking : ""} ${voice === "LISTENING" ? styles.orbListening : ""}`} aria-hidden="true">
          <SamjhoGuide size={132} mood={voice === "LISTENING" ? "listening" : speaking ? "talking" : busy ? "thinking" : "happy"} />
        </span>
        <h1 className={styles.title} data-testid="talk-hello">
          {companionLoaded && companion.name ? `${t.greeting}, ${companion.name}` : s.title}
        </h1>
        <p className={styles.turnLine} data-testid="talk-turn" aria-hidden="true">
          {!live ? s.intro : voice === "LISTENING" ? easy.stateListening : speaking ? easy.stateSpeaking : busy ? easy.stateThinking : easy.stateYourTurn}
        </p>
        <div className={styles.headMeta}>
          <span className={`mode-chip mode-chip--${live ? "live" : "demo"}`}>
            <span className="mode-chip__dot" aria-hidden="true" />
            {voiceMode === "checking" ? t.checkingVoice : live ? t.liveLabel : t.demoLabel}
          </span>
          <span className={styles.modeTag}>{s.modeLabels[mode]}</span>
        </div>
      </header>

      {!live && voiceMode !== "checking" && <p className={styles.demoNote}>{s.demoNote}</p>}

      {hiddenCount > 0 && (
        <button type="button" className={styles.wholeToggle} aria-expanded={showWhole} data-testid="talk-show-whole" onClick={() => setShowWhole((v) => !v)}>
          {showWhole ? easy.hideWhole : easy.showWhole(hiddenCount)}
        </button>
      )}
      <section className={styles.log} role="log" aria-live="polite" aria-label={s.title}>
        {(showWhole ? messages : messages.slice(hiddenCount)).map((m) =>
          m.role === "you" ? (
            <div key={m.id} className={`${styles.bubble} ${styles.you}`} data-role="you">
              <span className={styles.who}>{s.you}</span>
              <p lang={htmlLang(language)}>{m.text}</p>
              {m.redacted && <p className={styles.hidden}>{s.hiddenNumbers}</p>}
            </div>
          ) : (
            <div key={m.id} className={`${styles.bubble} ${styles.samjho} ${styles[m.turn.kind] ?? ""} ${m.turn.readback ? styles.heardBubble : ""}`} data-role="samjho" data-kind={m.turn.kind}>
              <span className={styles.who}>
                {s.samjho}
                {m.turn.safety && (
                  <span className={`${styles.level} ${styles[`level_${m.turn.safety.level}`]}`}>
                    <ShieldAlert size={14} aria-hidden="true" />
                    {levelLabel(m.turn.safety.level, safetyStrings)}
                  </span>
                )}
              </span>
              {live ? (
                // Tap the bubble: stop while Samjho is speaking, hear it again when quiet.
                <button
                  type="button"
                  className="bubble-tap"
                  onClick={() => (playback.state === "playing" ? onStop() : onReplay(m.turn.text))}
                  aria-label={`${m.turn.text}. ${playback.state === "playing" ? elder.bubbleTapStop : elder.bubbleTapReplay}`}
                  data-testid="bubble-tap"
                >
                  <span lang={htmlLang(lang)} className={`${styles.turnText} bubble-tap__text`}>{m.turn.text}</span>
                  <span className="bubble-tap__hint" aria-hidden="true">{playback.state === "playing" ? elder.bubbleTapStop : elder.bubbleTapReplay}</span>
                </button>
              ) : (
                <p lang={htmlLang(lang)} className={styles.turnText}>{m.turn.text}</p>
              )}
              {m.turn.aiWritten && <AiNote />}
              {m.turn.sources && <SourcesList sources={m.turn.sources} />}
              {m.turn.safety?.showReporting && (
                <div className={styles.report}>
                  <a href="tel:1930" className="btn btn--danger-outline btn--sm"><Phone size={16} aria-hidden="true" /> 1930</a>
                  <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="btn btn--secondary btn--sm">cybercrime.gov.in</a>
                </div>
              )}
              {m.turn.readback && m.id === lastSamjhoId && mode === "safety" && (
                <div className={styles.heardActions}>
                  {fixing === null ? (
                    <>
                      <button type="button" className={styles.yesBtn} data-testid="readback-yes" onClick={() => handleUtterance(s.yesWord)} disabled={busy}>
                        <Check size={18} aria-hidden="true" /> {s.yes}
                      </button>
                      <button type="button" className={styles.fixBtn} data-testid="readback-fix" onClick={() => setFixing(ctxRef.current.safetyText ?? "")} disabled={busy}>
                        <Pencil size={18} aria-hidden="true" /> {s.fix}
                      </button>
                    </>
                  ) : (
                    <form
                      className={styles.heardActions}
                      onSubmit={(e) => {
                        e.preventDefault();
                        onFix();
                      }}
                    >
                      <label htmlFor="readback-edit" className={styles.smallTitle}>{s.fixLabel}</label>
                      <textarea id="readback-edit" className={styles.heardEdit} value={fixing} onChange={(e) => setFixing(e.target.value)} maxLength={500} lang={htmlLang(language)} />
                      <button type="submit" className={styles.yesBtn} disabled={!fixing.trim()}>{s.saveFix}</button>
                      <button type="button" className={styles.fixBtn} onClick={() => setFixing(null)}>{s.cancel}</button>
                    </form>
                  )}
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
            {visibleConcepts(lang).slice(0, showAllTopics ? undefined : 3).map((c) => (
              <button key={c.id} type="button" className={`chip ${styles.topicCard}`} onClick={() => apply(startLesson(ctxRef.current, c.id))} disabled={busy}>
                <span className={styles.topicArt} aria-hidden="true"><ConceptArt conceptId={c.id} /></span>
                <span>{s.learnTopic}: {c.text[lang].title}</span>
              </button>
            ))}
            {visibleConcepts(lang).length > 3 && (
              <button type="button" className="chip chip--quiet" aria-expanded={showAllTopics} data-testid="more-topics" onClick={() => setShowAllTopics((v) => !v)}>
                {showAllTopics ? s.fewerTopics : s.moreTopics}
              </button>
            )}
            {due.length > 0 && (
              <button type="button" className={`chip ${styles.chipAccent}`} onClick={() => apply(startRevision(ctxRef.current, due))} disabled={busy}>
                <RotateCcw size={16} aria-hidden="true" /> {s.reviseNow} ({due.length})
              </button>
            )}
            <button type="button" className={`chip ${styles.safetyCard}`} onClick={() => apply(startSafety(ctxRef.current))} disabled={busy}>
              <ShieldAlert size={22} aria-hidden="true" /> {s.checkSituation}
            </button>
          </div>
        </section>
      )}

      {(mode === "learning" || mode === "revision") && (
        <section className={styles.starters} aria-label={s.quickTitle}>
          <h2 className={styles.smallTitle}>{s.quickTitle}</h2>
          <div className={`${styles.chips} ${styles.quickRow}`}>
            {offer && (
              <>
                <button type="button" className={`chip ${styles.chipAccent}`} onClick={() => handleUtterance(s.yesWord)} disabled={busy} data-testid="offer-yes">
                  {s.yesChip}
                </button>
                <button type="button" className={`chip ${styles.chipAccent}`} onClick={() => handleUtterance(s.noWord)} disabled={busy} data-testid="offer-no">
                  {s.noChip}
                </button>
              </>
            )}
            {s.quick.map((q) => (
              <button key={q.say} type="button" className="chip" onClick={() => handleUtterance(q.say)} disabled={busy}>
                “{q.label}”
              </button>
            ))}
          </div>
        </section>
      )}

      {/* The voice dock only shows when voice can work. Without it, typing is the main way in. */}
      {(live || voiceMode === "checking") && (
      <section className={`${styles.dock} ${styles[`dock_${voice}`] ?? ""}`} data-voice-state={voice}>
        <Waveform analyser={analyser} tone="dark" className={styles.wave} />
        {live && <MicStatus listening={voice === "LISTENING"} tone="dark" />}
        <p className={`${styles.status}${voice === "ERROR" ? ` ${styles.error}` : ""}`} aria-live="assertive">
          {voice === "ERROR" && <AlertCircle size={18} aria-hidden="true" />}
          {live ? statusText : s.demoNote.split(":")[0]}
        </p>
        {needsTap && live && (
          <button type="button" className={styles.hearHello} data-testid="talk-hear-hello">
            <Volume2 size={22} aria-hidden="true" /> {elder.helloListen}
          </button>
        )}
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
      )}

      <section className={`${styles.typeRow}${live ? "" : ` ${styles.typeMain}`}`}>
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
            lang={htmlLang(language)}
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
    </div>
  );
}

function levelLabel(level: string, s: (typeof SAFETY_STRINGS)["gu"]) {
  if (level === "high_risk") return s.levelHigh;
  if (level === "suspicious") return s.levelSuspicious;
  if (level === "likely_safe") return s.levelSafe;
  return s.levelUnclear;
}
