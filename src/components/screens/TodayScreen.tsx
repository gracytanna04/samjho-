"use client";

// Today's Talk (આજની વાત) player: one ~60-second item.
//   ?learn=<id>   a short lesson + teach-back (conversation engine)
//   ?revise=<id>  one recall question (conversation engine)
//   ?story=<id>   Scam of the week: story, yes/no question (tap or speak), safe action
// Big illustration, Listen / Pause / Replay, answer by voice or by tapping,
// a small celebration, then a "See you tomorrow" card with an optional reminder.

import { htmlLang } from "@/i18n/languages";
import { toEngineText } from "@/lib/engineText";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowLeft, BookOpenText, ChevronDown, Home, Loader2, Mic, Pause, Play, RotateCcw, Square, ThumbsDown, ThumbsUp, Volume2 } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { useCompanion } from "../CompanionProvider";
import { useLearning } from "../LearningProvider";
import { pickToday, todayHref } from "@/lib/today";
import { AnswerInput } from "../AnswerInput";
import { ChaiPassbookScene, GrandmaGrandchildScene } from "../scenes";
import { SourcesList } from "../companion/SourcesList";
import { ReminderToggle } from "../companion/ReminderToggle";
import { TulsiProgress } from "../companion/TulsiProgress";
import { FamilyShare } from "../companion/FamilyShare";
import { MicStatus } from "../companion/MicStatus";
import { celebrate } from "../companion/Celebration";
import { useConversationEffects } from "@/hooks/useConversationEffects";
import { useAudioPlayback } from "@/hooks/useAudioPlayback";
import { useRecorder } from "@/hooks/useRecorder";
import { HttpSpeechInput } from "@/providers/browser/httpSpeech";
import { pauseAudio, resumeAudio, stopAudio } from "@/lib/audioPlayer";
import { speakText } from "@/voice/speak";
import { CONCEPTS, contentLanguage, type ConceptId } from "@/content/concepts";
import { getStory, parseYesNo, type Story } from "@/content/stories";
import { CONCEPT_SOURCES, sourcesFor } from "@/content/sources";
import { getCompanionStrings } from "@/i18n/companion";
import { TALK_STRINGS } from "@/i18n/talk";
import { initialContext, respond, startLesson, startRevision, type ConvContext, type Turn } from "@/engine/conversation";
import { SpeechError, speechErrorMessage, type SpeechErrorCode } from "@/lib/speechErrors";

const stt = new HttpSpeechInput();
const isConcept = (id: string | null): id is ConceptId => !!id && CONCEPTS.some((c) => c.id === id);

// ---------- shared: Listen / Pause / Replay for one piece of text ----------

function PlayBar({ text, autoPlay }: { text: string; autoPlay: boolean }) {
  const { settings, voiceMode } = useSettings();
  const c = getCompanionStrings(settings.language);
  const playback = useAudioPlayback();
  const ctrl = useRef<AbortController | null>(null);
  const [error, setError] = useState<SpeechErrorCode | null>(null);
  const { t } = useSettings();

  const play = useCallback(() => {
    ctrl.current?.abort();
    stopAudio();
    setError(null);
    const controller = new AbortController();
    ctrl.current = controller;
    speakText(text, settings.language, controller.signal).catch((err) => {
      if (!(err instanceof DOMException && err.name === "AbortError")) setError(err instanceof SpeechError ? err.code : "provider_error");
    });
  }, [text, settings.language]);

  useEffect(() => {
    const id = autoPlay && voiceMode === "live" ? setTimeout(play, 0) : undefined;
    return () => {
      clearTimeout(id);
      ctrl.current?.abort();
      stopAudio();
    };
  }, [autoPlay, voiceMode, play]);

  if (voiceMode !== "live") return voiceMode === "demo" ? <p className="label-demo">{c.readOnly}</p> : null;

  return (
    <div className="playbar" role="group" aria-label={c.listen} data-testid="today-playbar">
      {playback.state === "buffering" && <Loader2 size={20} className="spin" aria-hidden="true" />}
      {playback.state === "playing" && (
        <button type="button" className="btn btn--secondary" onClick={pauseAudio} data-speak><Pause size={18} aria-hidden="true" /> {c.pause}</button>
      )}
      {playback.state === "paused" && (
        <button type="button" className="btn btn--secondary" onClick={resumeAudio} data-speak><Play size={18} aria-hidden="true" /> {c.resume}</button>
      )}
      {playback.state === "idle" ? (
        <button type="button" className="btn btn--secondary" onClick={play} data-speak>
          {error ? <RotateCcw size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />} {error ? c.replay : c.listen}
        </button>
      ) : (
        <button type="button" className="btn btn--ghost" onClick={() => { ctrl.current?.abort(); stopAudio(); }} data-speak>
          <Square size={16} fill="currentColor" aria-hidden="true" /> {t.stop}
        </button>
      )}
      {playback.state === "idle" && !error && (
        <button type="button" className="btn btn--ghost" onClick={play}><RotateCcw size={18} aria-hidden="true" /> {c.replay}</button>
      )}
      {error && <p className="error-text small" role="alert">{speechErrorMessage(error, t)}</p>}
    </div>
  );
}

/** The written words, folded away when voice is available (opened automatically when it isn't). */
function WordsReveal({ open, label, children }: { open: boolean; label: string; children: ReactNode }) {
  if (open) return <>{children}</>;
  return (
    <details className="disclosure words-reveal">
      <summary>
        <span><BookOpenText size={20} aria-hidden="true" /> {label}</span>
        <ChevronDown size={20} aria-hidden="true" />
      </summary>
      {children}
    </details>
  );
}

// ---------- end card ----------

function SeeYouTomorrow({ topic }: { topic: string }) {
  const { settings } = useSettings();
  const c = getCompanionStrings(settings.language);
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <section className="see-you" aria-labelledby="see-you-title" data-testid="see-you">
      <GrandmaGrandchildScene alt="" className="see-you__scene" />
      <h2 id="see-you-title" ref={ref} tabIndex={-1}>{c.seeYouTitle}</h2>
      <p>{c.seeYouBody}</p>
      <TulsiProgress />
      <FamilyShare topic={topic} />
      <ReminderToggle />
      <div className="row row--center">
        <Link href="/" className="btn btn--primary btn--lg" data-testid="see-you-home"><Home size={20} aria-hidden="true" /> {c.backHome}</Link>
      </div>
    </section>
  );
}

// ---------- Scam of the week ----------

function StoryTalk({ story }: { story: Story }) {
  const { settings, voiceMode, t } = useSettings();
  const c = getCompanionStrings(settings.language);
  const lang = contentLanguage(settings.language);
  const s = story.text[lang];
  const { markLearningDay, markStoryDone } = useCompanion();
  const [answer, setAnswer] = useState<"yes" | "no" | null>(null);
  const [heard, setHeard] = useState<string | null>(null);
  const [voiceUi, setVoiceUi] = useState<"idle" | "recording" | "transcribing">("idle");
  const [error, setError] = useState<SpeechErrorCode | null>(null);
  const [done, setDone] = useState(false);

  const choose = useCallback(
    (a: "yes" | "no") => {
      setAnswer(a);
      markLearningDay();
      markStoryDone(story.id);
      const right = a === story.answer;
      if (right) celebrate({ speak: false });
      if (voiceMode === "live") {
        void speakText([right ? s.rightFeedback : s.wrongFeedback, `${c.safeAction}: ${s.safeAction}`], settings.language).catch(() => {});
      }
    },
    [markLearningDay, markStoryDone, story, s, c.safeAction, voiceMode, settings.language],
  );

  const handleAudio = useCallback(
    async (blob: Blob) => {
      setVoiceUi("transcribing");
      try {
        if (blob.size < 1024) throw new SpeechError("empty_audio");
        const res = await stt.transcribe(blob, settings.language);
        setHeard(res.text);
        const yn = parseYesNo(res.text) ?? parseYesNo(await toEngineText(res.text, settings.language));
        if (yn) choose(yn);
      } catch (err) {
        setError(err instanceof SpeechError ? err.code : "provider_error");
      }
      setVoiceUi("idle");
    },
    [settings.language, choose],
  );
  const recorder = useRecorder({ onAutoStop: (b) => void handleAudio(b), endOfSpeech: true, maxMs: 15_000 });

  async function onMic() {
    setError(null);
    if (voiceUi === "recording") {
      await handleAudio(await recorder.stop());
      return;
    }
    stopAudio();
    try {
      await recorder.start();
      setVoiceUi("recording");
    } catch (err) {
      setError(err instanceof SpeechError ? err.code : "mic_unavailable");
    }
  }

  if (done) return <SeeYouTomorrow topic={s.title} />;

  const right = answer === story.answer;
  return (
    <article className="talk-item" data-testid="today-story">
      <p className="today-card__eyebrow">{c.storyOfWeek}{story.reviewStatus === "draft" && lang === "gu" ? ` · ${c.draft}` : ""}</p>
      <h1>{s.title}</h1>
      <ChaiPassbookScene alt="" className="talk-item__scene" />
      <PlayBar text={`${s.title}. ${s.story} ${s.question}`} autoPlay />
      <WordsReveal open={voiceMode === "demo"} label={c.readWords}>
        <p className="talk-item__story" lang={htmlLang(lang)}>{s.story}</p>
      </WordsReveal>

      <section className="talk-item__question" aria-labelledby="q-title">
        <h2 id="q-title" className="talk-item__qlabel">{c.questionLabel}</h2>
        <p className="talk-item__qtext">{s.question}</p>
        {answer === null ? (
          <>
            <div className="yesno">
              <button type="button" className="yesno__btn" onClick={() => choose("yes")} data-testid="answer-yes">
                <ThumbsUp size={22} aria-hidden="true" /> {c.yes}
              </button>
              <button type="button" className="yesno__btn" onClick={() => choose("no")} data-testid="answer-no">
                <ThumbsDown size={22} aria-hidden="true" /> {c.no}
              </button>
            </div>
            {voiceMode === "live" && (
              <div className="talk-item__voice">
                <button type="button" className={`btn ${voiceUi === "recording" ? "btn--danger" : "btn--secondary"}`} onClick={() => void onMic()} disabled={voiceUi === "transcribing"} aria-pressed={voiceUi === "recording"}>
                  {voiceUi === "transcribing" ? <Loader2 size={18} className="spin" aria-hidden="true" /> : voiceUi === "recording" ? <Square size={16} fill="currentColor" aria-hidden="true" /> : <Mic size={18} aria-hidden="true" />}
                  {voiceUi === "recording" ? c.stopAnswer : c.answerByVoice}
                </button>
                <MicStatus listening={voiceUi === "recording"} analyser={recorder.analyser} />
              </div>
            )}
            {heard !== null && !parseYesNo(heard) && <p className="note small" role="status">{c.heardYou}: “{heard}”. {c.notSure}</p>}
            {error && <p className="error-text small" role="alert">{speechErrorMessage(error, t)}</p>}
          </>
        ) : (
          <div className={`talk-item__feedback${right ? " talk-item__feedback--right" : ""}`} role="status" data-testid="story-feedback" data-right={right}>
            <p>{right ? s.rightFeedback : s.wrongFeedback}</p>
            <p className="talk-item__action"><strong>{c.safeAction}:</strong> {s.safeAction}</p>
            <SourcesList sources={sourcesFor(story.sources)} />
            <button type="button" className="btn btn--primary btn--lg" onClick={() => { stopAudio(); setDone(true); }} data-testid="today-finish">
              {c.seeYouTitle}
            </button>
          </div>
        )}
      </section>
    </article>
  );
}

// ---------- Lesson / revision (conversation engine) ----------

function EngineTalk({ mode, conceptId }: { mode: "learn" | "revise"; conceptId: ConceptId }) {
  const { settings, voiceMode } = useSettings();
  const c = getCompanionStrings(settings.language);
  const lang = contentLanguage(settings.language);
  const talk = TALK_STRINGS[lang];
  const concept = CONCEPTS.find((x) => x.id === conceptId)!;
  const applyEffects = useConversationEffects({ speakCelebration: true });

  const first = useMemo(() => {
    const base = initialContext(lang);
    return mode === "learn" ? startLesson(base, conceptId) : startRevision(base, [conceptId]);
  }, [lang, mode, conceptId]);

  const [ctx, setCtx] = useState<ConvContext>(first.ctx);
  const [turns, setTurns] = useState<Turn[]>(first.turns);
  const [finished, setFinished] = useState(false);
  const [success, setSuccess] = useState(false);
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const appliedFirst = useRef(false);

  // Language change restarts the item in the new language.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- reset when the item or language changes */
    setCtx(first.ctx);
    setTurns(first.turns);
    setFinished(false);
    setSuccess(false);
    setTries(0);
    /* eslint-enable react-hooks/set-state-in-effect */
    if (!appliedFirst.current) {
      appliedFirst.current = true;
      applyEffects(first.effects);
    }
  }, [first, applyEffects]);

  async function onAnswer(raw: string) {
    const text = await toEngineText(raw, lang);
    const r = respond(ctx, { text }, { dueIds: [] });
    applyEffects(r.effects);
    const good = r.effects.some((e) => (e.type === "teachBack" && e.verdict === "understood") || (e.type === "recall" && e.passed));
    const attempt = r.effects.some((e) => e.type === "teachBack" || e.type === "recall");
    const nextTries = attempt ? tries + 1 : tries;
    setTries(nextTries);
    setCtx(r.ctx);
    setTurns(r.turns);
    if (good) setSuccess(true);
    // One minute a day: after success, or after two kind tries, the talk ends for today.
    if (good || nextTries >= 2 || r.ctx.mode === "idle") setFinished(true);
    // Speak the reply, except praise (the celebration already says "Bahu saras!").
    if (voiceMode === "live" && !good) void speakText(r.turns.map((t) => t.text), settings.language).catch(() => {});
  }

  if (done) return <SeeYouTomorrow topic={concept.text[lang].title} />;

  const explanation = turns.filter((t) => t.kind !== "question");
  const question = [...turns].reverse().find((t) => t.kind === "question");
  const spoken = turns.map((t) => t.text).join(" ");
  // "Want an example?" and "Ready for one question?" are answered with yes or no, as in Talk.
  const offer = ctx.step === "offer_example" || ctx.step === "offer_question" ? turns.at(-1) : undefined;
  const inTrouble = ctx.mode === "safety";

  return (
    <article className="talk-item" data-testid={mode === "learn" ? "today-lesson" : "today-revise"}>
      <p className="today-card__eyebrow"><span className="sr-only">{c.todayEyebrow} · </span>{mode === "learn" ? c.todayLesson : c.todayRevise}</p>
      <h1>{concept.text[lang].title}</h1>
      <ChaiPassbookScene alt="" className="talk-item__scene" />
      {/* Voice first ("read nothing", Part A2): Listen comes first; the words are one tap away. */}
      {!finished && <PlayBar text={spoken} autoPlay={tries === 0} />}
      <WordsReveal open={voiceMode === "demo" || finished || inTrouble} label={c.readWords}>
        {explanation.filter((t) => t !== offer).map((t, i) => (
          <p key={`${i}-${t.text.slice(0, 12)}`} className={`talk-item__story${t.kind === "feedback" ? " talk-item__feedbackline" : ""}`} lang={htmlLang(lang)} data-kind={t.kind}>{t.text}</p>
        ))}
      </WordsReveal>

      {!finished && offer && (
        <section className="talk-item__question" aria-labelledby="offer-title">
          <h2 id="offer-title" className="talk-item__qtext">{offer.text}</h2>
          <div className="lesson-nav">
            <button type="button" className="btn btn--primary btn--lg" onClick={() => void onAnswer(talk.yesWord)} data-testid="today-yes">{talk.yesChip}</button>
            <button type="button" className="btn btn--secondary btn--lg" onClick={() => void onAnswer(talk.noWord)} data-testid="today-no">{talk.noChip}</button>
          </div>
        </section>
      )}

      {!finished && question && (
        <section className="talk-item__question" aria-labelledby="q-title">
          <h2 id="q-title" className="talk-item__qlabel">{c.questionLabel}</h2>
          <p className="talk-item__qtext">{question.text}</p>
          <AnswerInput key={tries} id="today-answer" label={c.yourAnswer} onSubmit={onAnswer} submitLabel={c.checkAnswer} />
        </section>
      )}

      {finished && (
        <div className={`talk-item__feedback${success ? " talk-item__feedback--right" : ""}`} role="status" data-testid="lesson-feedback" data-right={success}>
          {success ? <p>{c.celebrate}</p> : <p>{c.tryAgainKind}</p>}
          <SourcesList sources={sourcesFor(CONCEPT_SOURCES[conceptId])} />
          <button type="button" className="btn btn--primary btn--lg" onClick={() => { stopAudio(); setDone(true); }} data-testid="today-finish">
            {c.seeYouTitle}
          </button>
        </div>
      )}
    </article>
  );
}

export function TodayScreen() {
  const { t } = useSettings();
  const params = useSearchParams();
  const learn = params.get("learn");
  const revise = params.get("revise");
  const storyId = params.get("story");
  const story = storyId ? getStory(storyId) : undefined;

  return (
    <main className="page page--narrow page--today">
      <Link href="/" className="back-link"><ArrowLeft size={20} aria-hidden="true" /> {t.back}</Link>
      {isConcept(learn) ? (
        <EngineTalk key={`l-${learn}`} mode="learn" conceptId={learn} />
      ) : isConcept(revise) ? (
        <EngineTalk key={`r-${revise}`} mode="revise" conceptId={revise} />
      ) : story ? (
        <StoryTalk key={story.id} story={story} />
      ) : (
        <TodayFallback />
      )}
    </main>
  );
}

/** /today with no item (e.g. opened from a reminder): open today's item. */
function TodayFallback() {
  const { settings } = useSettings();
  const c = getCompanionStrings(settings.language);
  const { progress, loaded, now } = useLearning();
  const { companion, loaded: cLoaded } = useCompanion();
  const router = useRouter();
  const item = loaded && cLoaded ? pickToday(progress, now(), companion.storiesDone) : null;
  useEffect(() => {
    if (item && item.kind !== "allDone") router.replace(todayHref(item));
  }, [item, router]);
  if (!item || item.kind !== "allDone") return <div className="today-card today-card--loading" aria-hidden="true" />;
  return (
    <section className="empty-state">
      <ChaiPassbookScene alt="" className="talk-item__scene" />
      <p>{c.todayAllDoneBody}</p>
      <Link href="/learn" className="btn btn--primary">{c.backHome}</Link>
    </section>
  );
}
