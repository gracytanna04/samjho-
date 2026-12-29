"use client";

// The case journey (Passbook redesign): one box, the agent's steps written as
// passbook lines while they really happen, at most one skippable question, then
// the answer first with one main action, then reasons and sources, then (when
// money is gone) the three complaint papers. Nothing is sent anywhere by Samjho.

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import {
  ClipboardPaste,
  Phone,
  Square,
  Volume2,
  Pencil,
  RotateCcw,
  Plus,
  Mic,
  Camera,
  Loader2,
  FolderOpen,
} from "lucide-react";
import { useSettings } from "../SettingsProvider";
import {
  availableLanguages,
  htmlLang,
  type LanguageCode,
} from "@/i18n/languages";
import { getCaseStrings, type CaseStepKind } from "@/i18n/caseStrings";
import { SAFETY_STRINGS, type SafetyLang } from "@/i18n/safety";
import { getScanStrings } from "@/i18n/scan";
import { toEngineText } from "@/lib/engineText";
import { llmEnabled, useLlmEnabled } from "@/providers/browser/llmEnabled";
import { getUnderstandingHint } from "@/providers/browser/llmUnderstanding";
import { decideHybrid, type HybridResult } from "@/engine/hybrid";
import type { Turn } from "@/engine/conversation";
import {
  runCase,
  CaseStopped,
  ANSWER_WORDS,
  type CaseEvent,
  type PhotoInput,
} from "@/lib/caseAgent";
import { findFacts, lostWhen, type FoundFacts } from "@/lib/caseFacts";
import { loadCase, type SavedCase } from "@/lib/caseStore";
import { daysLeft } from "@/lib/casePapers";
import { useRecorder } from "@/hooks/useRecorder";
import { HttpSpeechInput } from "@/providers/browser/httpSpeech";
import {
  precheckFile,
  scanScreenshotFile,
  ACCEPT_ATTR,
} from "@/providers/browser/scan";
import { opinionFromExtraction } from "@/engine/aiOutput";
import { stepSources } from "@/content/sources";
import { SourcesList } from "../companion/SourcesList";
import { speakText } from "@/voice/speak";
import { stopAudio } from "@/lib/audioPlayer";
import { useAudioPlayback } from "@/hooks/useAudioPlayback";
import { trackLearning } from "@/lib/learningEvents";
import { SamjhoGuide } from "../guide/SamjhoGuide";
import { CasePapers } from "./CasePapers";
import { SAMPLES, type SampleId } from "./samples";
import styles from "./case.module.css";

type Phase =
  | "box"
  | "running"
  | "ask"
  | "result"
  | "answer"
  | "stopped"
  | "error";
type Lost = "today" | "days" | "older" | null;

const noSubscribe = () => () => {};
const onlineSubscribe = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
};

const stt = new HttpSpeechInput();

const ORDER: CaseStepKind[] = [
  "read",
  "hide",
  "links",
  "rules",
  "ai",
  "decide",
];

export function CaseScreen() {
  const { settings, setLanguage, previewLangs, voiceMode } = useSettings();
  const lang: SafetyLang = settings.language;
  const k = getCaseStrings(lang);
  const s = SAFETY_STRINGS[lang];
  const sc = getScanStrings(lang);
  const playback = useAudioPlayback();

  const [text, setText] = useState("");
  const [phase, setPhase] = useState<Phase>("box");
  const [events, setEvents] = useState<
    Partial<Record<CaseStepKind, CaseEvent>>
  >({});
  const [hybrid, setHybrid] = useState<HybridResult | null>(null);
  const [engineText, setEngineText] = useState("");
  const [turn, setTurn] = useState<Turn | null>(null);
  const [sample, setSample] = useState<SampleId | null>(null);
  const [lost, setLost] = useState<Lost>(null);
  const [found, setFound] = useState<FoundFacts>({});
  const [inputNote, setInputNote] = useState<string | null>(null);
  const [voice, setVoice] = useState<"idle" | "recording" | "transcribing">(
    "idle",
  );
  const [photoBusy, setPhotoBusy] = useState(false);
  const [kept, setKept] = useState<SavedCase | null>(null);
  const canReadPictures = useLlmEnabled();
  const photoRef = useRef<HTMLInputElement>(null);
  const [boxError, setBoxError] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const stepsRef = useRef<HTMLHeadingElement>(null);
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const askRef = useRef<HTMLHeadingElement>(null);

  const online = useSyncExternalStore(
    onlineSubscribe,
    () => navigator.onLine,
    () => true,
  );
  const canPaste = useSyncExternalStore(
    noSubscribe,
    () => !!navigator.clipboard?.readText,
    () => false,
  );
  const langs = availableLanguages().filter(
    (l) =>
      l.code !== "hi" ||
      previewLangs.includes("hi") ||
      settings.language === "hi",
  );

  useEffect(() => () => abortRef.current?.abort(), []);

  const focusLater = (el: React.RefObject<HTMLElement | null>) =>
    requestAnimationFrame(() => el.current?.focus());

  const start = useCallback(
    async (words: string, from: SampleId | null, photo?: PhotoInput) => {
      const clean = words.trim();
      if (!clean) {
        setBoxError(true);
        boxRef.current?.focus();
        return;
      }
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setBoxError(false);
      setSample(from);
      setEvents({});
      setHybrid(null);
      setTurn(null);
      setLost(null);
      setFound({});
      setPhase("running");
      focusLater(stepsRef);
      try {
        const out = await runCase(
          clean.slice(0, 1500),
          lang,
          {
            toEngineText: (t, l) => toEngineText(t, l),
            llmEnabled,
            getHint: (t, l) =>
              getUnderstandingHint(t, l === "gu" ? "gu" : "en", {
                mode: "safety",
              }),
            online: () => navigator.onLine,
          },
          (e) => setEvents((prev) => ({ ...prev, [e.kind]: e })),
          controller.signal,
          photo,
        );
        if (controller.signal.aborted) return;
        if (out.type === "answer") {
          setTurn(out.turn);
          setPhase("answer");
          focusLater(resultRef);
          return;
        }
        setHybrid(out.hybrid);
        setEngineText(out.engineText);
        setText(out.redactedText);
        trackLearning({
          type: "safetyCheck",
          level: out.hybrid.assessment.level,
        });
        // Facts already in the words (amount, date, UTR) fill the papers, and a date answers the question.
        const facts =
          out.hybrid.assessment.postIncident === "money_lost"
            ? findFacts(clean)
            : {};
        setFound(facts);
        const knownWhen = lostWhen(facts.when);
        if (knownWhen) setLost(knownWhen);
        const needsAsk =
          (out.hybrid.assessment.postIncident === "money_lost" && !knownWhen) ||
          out.hybrid.verdict === "cant_tell";
        setPhase(needsAsk && !from ? "ask" : "result");
        focusLater(needsAsk && !from ? askRef : resultRef);
      } catch (err) {
        if (err instanceof CaseStopped) setPhase("stopped");
        else setPhase("error");
      }
    },
    [lang],
  );

  // A message handed over in the link's #text= part (never sent to the server) is checked at once.
  // An open case kept on this phone is offered on the first screen.
  useEffect(() => {
    const timer = setTimeout(() => {
      const hash = new URLSearchParams(window.location.hash.slice(1)).get(
        "text",
      );
      if (hash && hash.trim()) {
        history.replaceState(null, "", window.location.pathname);
        setInputNote(k.sharedIn);
        setText(hash.slice(0, 1500));
        void start(hash, null);
        return;
      }
      setKept(loadCase());
    }, 0);
    return () => clearTimeout(timer);
    // Runs once on open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function stop() {
    abortRef.current?.abort();
    stopAudio();
    setPhase("stopped");
  }

  function edit() {
    abortRef.current?.abort();
    stopAudio();
    setPhase("box");
    requestAnimationFrame(() => boxRef.current?.focus());
  }

  function fresh() {
    edit();
    setText("");
    setSample(null);
  }

  /** The one question. Answering only adds words for the rules; skipping keeps the answer as it is. */
  function answerWhat(key: keyof typeof ANSWER_WORDS | null) {
    if (key && ANSWER_WORDS[key] && hybrid) {
      const more = `${engineText}\n${ANSWER_WORDS[key]}`;
      const next = decideHybrid({
        text: `${text}\n${ANSWER_WORDS[key]}`,
        engineText: more,
        lang,
        ai: undefined,
      });
      // Never lower: keep the stronger of the two.
      if (rank(next) >= rank(hybrid))
        setHybrid({
          ...next,
          assessment: {
            ...next.assessment,
            redactedText: hybrid.assessment.redactedText,
          },
        });
    }
    setPhase("result");
    focusLater(resultRef);
  }

  function answerWhen(v: Lost) {
    setLost(v);
    setPhase("result");
    focusLater(resultRef);
  }

  async function pasteFromClipboard() {
    try {
      const clip = (await navigator.clipboard.readText()).trim();
      if (clip) {
        // Pasting is the whole job: check straight away, no second tap.
        setText(clip.slice(0, 1500));
        void start(clip, null);
        return;
      }
    } catch {
      /* permission refused: long-press paste still works */
    }
    boxRef.current?.focus();
  }

  const recorder = useRecorder({
    endOfSpeech: true,
    onAutoStop: (blob) => void heardAudio(blob),
  });

  async function heardAudio(blob: Blob) {
    if (blob.size < 1024) {
      setVoice("idle");
      setInputNote(k.micError);
      return;
    }
    setVoice("transcribing");
    try {
      const res = await stt.transcribe(blob, settings.language);
      setVoice("idle");
      if (!res.text.trim()) {
        setInputNote(k.micError);
        return;
      }
      // Saying it is the whole job: the words show at the top of the steps, with "Change my words".
      setText(res.text);
      void start(res.text, null);
    } catch {
      setVoice("idle");
      setInputNote(k.micError);
    }
  }

  async function onMic() {
    setInputNote(null);
    if (voice === "recording") {
      await heardAudio(await recorder.stop());
      return;
    }
    if (voice === "transcribing") return;
    stopAudio();
    try {
      await recorder.start();
      setVoice("recording");
    } catch {
      setInputNote(k.micError);
    }
  }

  async function onPhoto(file: File | undefined) {
    setInputNote(null);
    if (!file) return;
    if (precheckFile(file)) {
      setInputNote(k.photoError);
      return;
    }
    setPhotoBusy(true);
    const res = await scanScreenshotFile(file, settings.language).catch(
      () => null,
    );
    setPhotoBusy(false);
    if (!res || !res.ok || !res.extraction.extractedText.trim()) {
      setInputNote(k.photoError);
      return;
    }
    const words = res.extraction.extractedText;
    setText(words);
    void start(words, null, {
      englishText: res.extraction.englishText,
      links: res.links,
      ai: opinionFromExtraction(res.extraction),
    });
  }

  async function readAloud() {
    if (playback.state !== "idle") {
      stopAudio();
      return;
    }
    if (!hybrid) return;
    const a = hybrid.assessment;
    const lines = [
      sc.verdict[hybrid.verdict] + ".",
      sc.verdictLine[hybrid.verdict],
      ...a.safeSteps.slice(0, 3),
    ];
    try {
      await speakText(lines, settings.language);
    } catch {
      /* the words are on screen */
    }
  }

  const a = hybrid?.assessment;
  const moneyLost = a?.postIncident === "money_lost";
  const secretShared = a?.postIncident === "secret_shared";
  const shownSteps = ORDER.filter((kind) => events[kind]);
  const busy = phase === "running";
  const settled = phase === "result" || phase === "answer" || phase === "ask";

  const ledger = (
    <section className={styles.ledger} aria-labelledby="case-steps">
      <div className={styles.ledgerHead}>
        <h2
          id="case-steps"
          ref={stepsRef}
          tabIndex={-1}
          className={styles.ledgerTitle}
        >
          {k.stepsTitle}
        </h2>
        {busy ? (
          <button
            type="button"
            className={styles.ghost}
            onClick={stop}
            data-testid="case-stop"
          >
            <Square size={18} aria-hidden="true" /> {k.stop}
          </button>
        ) : (
          <button
            type="button"
            className={styles.ghost}
            onClick={edit}
            data-testid="case-edit"
          >
            <Pencil size={18} aria-hidden="true" /> {k.edit}
          </button>
        )}
      </div>
      <blockquote className={styles.quote} data-testid="case-quote">
        {text}
      </blockquote>
      <ol className={styles.lines} aria-live="polite" data-testid="case-lines">
        {shownSteps.map((kind) => {
          const e = events[kind]!;
          return (
            <li
              key={kind}
              className={styles.line}
              data-state={e.state}
              data-testid={`case-line-${kind}`}
            >
              <time
                className={styles.lineTime}
                dateTime={new Date(e.at).toISOString()}
              >
                {clock(e.at)}
              </time>
              <span className={styles.lineBody}>
                <span className={styles.lineName}>{k.step[kind]}</span>
                <span className={styles.lineNote}>
                  {e.state === "running" ? k.running : e.note}
                </span>
              </span>
              <span className={styles.lineMark} aria-hidden="true">
                {mark(e.state)}
              </span>
            </li>
          );
        })}
      </ol>
      {(phase === "stopped" || phase === "error") && (
        <div
          className={styles.stateBox}
          role={phase === "error" ? "alert" : "status"}
        >
          <p>{phase === "error" ? k.failed : k.stopped}</p>
          <button
            type="button"
            className={styles.primary}
            onClick={() => void start(text, sample)}
            data-testid="case-retry"
          >
            <RotateCcw size={20} aria-hidden="true" /> {k.retry}
          </button>
        </div>
      )}
    </section>
  );

  return (
    <main
      className={styles.page}
      lang={htmlLang(lang)}
      data-testid="case-screen"
      data-phase={phase}
    >
      {phase === "box" && (
        <section className={styles.landing} aria-labelledby="case-promise">
          <div
            className={styles.langs}
            role="group"
            aria-label="ભાષા · भाषा · Language"
          >
            {langs.map((l) => (
              <button
                key={l.code}
                type="button"
                lang={htmlLang(l.code as LanguageCode)}
                className={styles.lang}
                aria-pressed={settings.language === l.code}
                onClick={() => void setLanguage(l.code as LanguageCode)}
                data-testid={`case-lang-${l.code}`}
              >
                {l.nativeName}
              </button>
            ))}
          </div>

          <div className={styles.hero}>
            <SamjhoGuide mood="listening" size={64} />
            <div>
              <h1 id="case-promise" className={styles.promise}>
                {k.promise}
              </h1>
              <p className={styles.sub}>{k.promiseSub}</p>
            </div>
          </div>

          <form
            className={styles.box}
            onSubmit={(e) => {
              e.preventDefault();
              void start(text, null);
            }}
          >
            <label htmlFor="case-text" className={styles.boxLabel}>
              {k.boxLabel}
            </label>
            <textarea
              id="case-text"
              ref={boxRef}
              className={styles.textarea}
              value={text}
              rows={4}
              maxLength={1500}
              placeholder={k.boxPlaceholder}
              aria-invalid={boxError || undefined}
              aria-describedby={boxError ? "case-text-error" : undefined}
              onChange={(e) => {
                setText(e.target.value);
                if (boxError) setBoxError(false);
              }}
              data-testid="case-text"
            />
            {boxError && (
              <p id="case-text-error" className={styles.boxError} role="alert">
                {k.emptyBox}
              </p>
            )}
            <div className={styles.boxRow}>
              {voiceMode === "live" && (
                <button
                  type="button"
                  className={
                    voice === "recording" ? styles.secondary : styles.ghost
                  }
                  onClick={() => void onMic()}
                  aria-pressed={voice === "recording"}
                  disabled={voice === "transcribing"}
                  data-testid="case-mic"
                >
                  {voice === "transcribing" ? (
                    <Loader2 size={20} aria-hidden="true" className="spin" />
                  ) : (
                    <Mic size={20} aria-hidden="true" />
                  )}
                  {voice === "recording"
                    ? k.doneSpeaking
                    : voice === "transcribing"
                      ? k.hearing
                      : k.speak}
                </button>
              )}
              {canReadPictures && (
                <>
                  <button
                    type="button"
                    className={styles.ghost}
                    onClick={() => photoRef.current?.click()}
                    disabled={photoBusy}
                    data-testid="case-photo"
                  >
                    {photoBusy ? (
                      <Loader2 size={20} aria-hidden="true" className="spin" />
                    ) : (
                      <Camera size={20} aria-hidden="true" />
                    )}
                    {photoBusy ? k.readingPhoto : k.photo}
                  </button>
                  <input
                    ref={photoRef}
                    type="file"
                    accept={ACCEPT_ATTR}
                    hidden
                    onChange={(e) => {
                      void onPhoto(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </>
              )}
              {canPaste && (
                <button
                  type="button"
                  className={styles.ghost}
                  onClick={() => void pasteFromClipboard()}
                  data-testid="case-paste"
                >
                  <ClipboardPaste size={20} aria-hidden="true" /> {k.paste}
                </button>
              )}
              <button
                type="submit"
                className={styles.primary}
                data-testid="case-check"
              >
                {k.check}
              </button>
            </div>
          </form>

          {voice === "recording" && (
            <p className={styles.offline} role="status">
              {k.listening}
            </p>
          )}
          {inputNote && (
            <p
              className={styles.offline}
              role="status"
              data-testid="case-input-note"
            >
              {inputNote}
            </p>
          )}
          {!online && (
            <p className={styles.offline} role="status">
              {k.offline}
            </p>
          )}

          {kept && (
            <section
              className={styles.clock}
              aria-labelledby="case-kept"
              data-testid="case-kept"
            >
              <h2 id="case-kept" className={styles.clockBig}>
                {k.savedTitle}
              </h2>
              {(() => {
                const left = daysLeft(kept.facts.when, new Date());
                return left === null ? null : (
                  <p>{left < 0 ? k.clockLate : k.clock(left)}</p>
                );
              })()}
              <button
                type="button"
                className={styles.secondary}
                onClick={() => {
                  setText(kept.facts.story);
                  void start(kept.facts.story, null);
                }}
                data-testid="case-kept-open"
              >
                <FolderOpen size={20} aria-hidden="true" /> {k.openCase}
              </button>
            </section>
          )}

          <section aria-labelledby="case-samples" className={styles.samples}>
            <h2 id="case-samples" className={styles.samplesTitle}>
              {k.samplesTitle}
            </h2>
            <ul className={styles.sampleList}>
              {(Object.keys(SAMPLES) as SampleId[]).map((id) => (
                <li key={id}>
                  <button
                    type="button"
                    className={styles.sample}
                    onClick={() => {
                      const words = SAMPLES[id].text(lang);
                      setText(words);
                      void start(words, id);
                    }}
                    data-testid={`case-sample-${id}`}
                  >
                    <span className={styles.sampleTag}>{k.sampleTag}</span>
                    <span className={styles.sampleName}>{k.samples[id]}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <div className={styles.limits}>
            <p>{k.canDo}</p>
            <p>{k.cantDo}</p>
          </div>

          <nav className={styles.more} aria-label="More">
            <Link href="/talk">{getMoreLabel(lang, "talk")}</Link>
            <Link href="/learn">{getMoreLabel(lang, "learn")}</Link>
          </nav>
        </section>
      )}

      {phase !== "box" && (
        <>
          {phase === "ask" && hybrid && (
            <section
              className={styles.ask}
              aria-labelledby="case-ask"
              data-testid="case-ask"
            >
              <p className={styles.askTag}>{k.askTitle}</p>
              {moneyLost ? (
                <>
                  <h2
                    id="case-ask"
                    ref={askRef}
                    tabIndex={-1}
                    className={styles.askQ}
                  >
                    {k.whenLost}
                  </h2>
                  <div className={styles.choices}>
                    {(["today", "days", "older"] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        className={styles.choice}
                        onClick={() => answerWhen(v)}
                        data-testid={`case-when-${v}`}
                      >
                        {k.whenOptions[v]}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <h2
                    id="case-ask"
                    ref={askRef}
                    tabIndex={-1}
                    className={styles.askQ}
                  >
                    {k.whatAsked}
                  </h2>
                  <div className={styles.choices}>
                    {(["code", "link", "money", "nothing"] as const).map(
                      (v) => (
                        <button
                          key={v}
                          type="button"
                          className={styles.choice}
                          onClick={() => answerWhat(v)}
                          data-testid={`case-what-${v}`}
                        >
                          {k.whatOptions[v]}
                        </button>
                      ),
                    )}
                  </div>
                </>
              )}
              <button
                type="button"
                className={styles.skip}
                onClick={() =>
                  moneyLost ? answerWhen(null) : answerWhat(null)
                }
                data-testid="case-skip"
              >
                {k.skip}
              </button>
            </section>
          )}

          {phase === "answer" && turn && (
            <section className={styles.answer} aria-labelledby="case-answer">
              <h2
                id="case-answer"
                ref={resultRef}
                tabIndex={-1}
                className={styles.answerTitle}
              >
                {k.answerTitle}
              </h2>
              <p className={styles.answerText} data-testid="case-answer-text">
                {turn.text}
              </p>
              <button
                type="button"
                className={styles.primary}
                onClick={fresh}
                data-testid="case-new"
              >
                <Plus size={20} aria-hidden="true" /> {k.newCase}
              </button>
            </section>
          )}

          {phase === "result" && hybrid && a && (
            <section
              className={styles.answer}
              aria-labelledby="case-answer"
              data-testid="case-result"
              data-verdict={hybrid.verdict}
            >
              <h2
                id="case-answer"
                ref={resultRef}
                tabIndex={-1}
                className="sr-only"
              >
                {k.answerTitle}
              </h2>
              <div className={styles.stampRow}>
                <p
                  className={styles.stamp}
                  data-verdict={hybrid.verdict}
                  data-testid="case-stamp"
                >
                  {sc.verdict[hybrid.verdict]}
                </p>
                <p
                  className={styles.verdictLine}
                  data-testid="case-verdict-line"
                >
                  {hybrid.notice
                    ? sc.noticeLine[hybrid.notice]
                    : sc.verdictLine[hybrid.verdict]}
                </p>
              </div>

              {moneyLost || secretShared ? (
                <a
                  className={`${styles.primary} ${styles.primaryBig}`}
                  href="tel:1930"
                  data-testid="case-primary"
                >
                  <Phone size={24} aria-hidden="true" /> {k.call1930}
                </a>
              ) : null}

              {inputNote === k.sharedIn && (
                <p className={styles.sampleNote}>{k.sharedIn}</p>
              )}
              {sample && (
                <p className={styles.sampleNote} data-testid="case-sample-note">
                  {k.sampleResult}
                </p>
              )}

              <h3 className={styles.h3}>{k.doTitle}</h3>
              <ol className={styles.todo} data-testid="case-steps-todo">
                {a.safeSteps.map((step, i) => (
                  <li key={a.stepIds[i] ?? i}>{step}</li>
                ))}
              </ol>

              {a.warningSigns.length > 0 && (
                <>
                  <h3 className={styles.h3}>{k.signsTitle}</h3>
                  <ul className={styles.signs}>
                    {a.warningSigns.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </>
              )}

              <h3 className={styles.h3}>{k.whyTitle}</h3>
              <p>{a.whyItMatters}</p>
              <p className={styles.small}>
                {hybrid.ai === "used" ? k.aiUsed : k.aiNotUsed}
              </p>
              <p className={styles.small}>{s.uncertainty}</p>
              <SourcesList sources={stepSources(a.stepIds)} />

              <div className={styles.resultRow}>
                {voiceMode === "live" && (
                  <button
                    type="button"
                    className={styles.ghost}
                    onClick={() => void readAloud()}
                    data-testid="case-read"
                  >
                    {playback.state !== "idle" ? (
                      <Square size={18} aria-hidden="true" />
                    ) : (
                      <Volume2 size={18} aria-hidden="true" />
                    )}
                    {playback.state !== "idle" ? k.stopReading : k.readAloud}
                  </button>
                )}
                <button
                  type="button"
                  className={styles.ghost}
                  onClick={fresh}
                  data-testid="case-new"
                >
                  <Plus size={18} aria-hidden="true" /> {k.newCase}
                </button>
              </div>

              {moneyLost && (
                <CasePapers
                  story={a.redactedText}
                  lost={lost}
                  sample={!!sample}
                  found={found}
                />
              )}
            </section>
          )}
          {settled ? (
            <details
              className={styles.ledgerFold}
              data-testid="case-ledger-fold"
            >
              <summary>{k.howChecked(shownSteps.length)}</summary>
              {ledger}
            </details>
          ) : (
            ledger
          )}
        </>
      )}
    </main>
  );
}

function rank(h: HybridResult): number {
  return { likely_safe: 0, unclear: 1, suspicious: 2, high_risk: 3 }[
    h.assessment.level
  ];
}

function clock(at: number): string {
  const d = new Date(at);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

function mark(state: CaseEvent["state"]): string {
  return state === "done"
    ? "✓"
    : state === "running"
      ? "…"
      : state === "failed"
        ? "!"
        : "–";
}

function getMoreLabel(lang: string, which: "talk" | "learn"): string {
  const t = {
    talk: {
      en: "Talk to Samjho",
      gu: "સમજો સાથે વાત કરો",
      hi: "Samjho से बात करें",
    },
    learn: { en: "Short lessons", gu: "નાના પાઠ", hi: "छोटे पाठ" },
  }[which];
  return lang === "gu" ? t.gu : lang === "hi" ? t.hi : t.en;
}
