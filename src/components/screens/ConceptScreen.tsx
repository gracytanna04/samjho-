"use client";

// A full lesson: explanation ladder → teach-back → adaptive re-explanation → saved progress.

import { htmlLang } from "@/i18n/languages";
import { toEngineText } from "@/lib/engineText";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Mic, ArrowLeft, ArrowRight, BookOpenCheck, CheckCircle2, ChevronDown, CircleAlert, Lightbulb, RefreshCw, ScrollText, ShieldCheck, Sparkles, Users } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { useLearning } from "../LearningProvider";
import { ScreenHeader } from "../ui/ScreenHeader";
import { ListenButton } from "../ListenButton";
import { AnswerInput } from "../AnswerInput";
import { ConceptArt } from "../illustrations";
import { PersonalStory } from "../lesson/PersonalStory";
import { TrueFalse } from "../lesson/TrueFalse";
import { CONCEPT_ICONS } from "./LearnScreen";
import { contentLanguage, type ConceptId } from "@/content/concepts";
import { getPack } from "@/content/packs";
import type { Evaluation } from "@/engine/evaluate";
import { answerTeachBack, askOnceMore, lessonContext, type ConvContext, type Turn } from "@/engine/conversation";
import { understand } from "@/providers/browser/llmUnderstanding";
import { SideAnswer } from "../SideAnswer";
import { useConversationEffects } from "@/hooks/useConversationEffects";
import { SourcesList } from "../companion/SourcesList";
import { CONCEPT_SOURCES, sourcesFor } from "@/content/sources";
import { recordLevelSeen, type ExplanationStyle } from "@/lib/progress";
import { getLearningStrings } from "@/i18n/learning";
import { formatDate } from "@/lib/format";


export function ConceptScreen({ conceptId }: { conceptId: ConceptId }) {
  const { settings } = useSettings();
  const lang = contentLanguage(settings.language);
  const l = getLearningStrings(settings.language);
  const pack = getPack(conceptId, lang);
  const { progress, update } = useLearning();
  const entry = progress.concepts[conceptId];

  const [step, setStep] = useState(0); // 0 simple, 1 analogy, 2 story, 3 teach-back, 4 done
  const [altIndex, setAltIndex] = useState<number | null>(null);
  const [lastStyle, setLastStyle] = useState<ExplanationStyle>("simple");
  // The teach-back runs on the SAME conversation engine as the voice lesson:
  // same scoring, feedback, next question, give-up rule and progress effects.
  const [lesson, setLesson] = useState<ConvContext>(() => lessonContext(lang, conceptId));
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  /** The person typed their own question or an emergency instead of an answer. */
  const [aside, setAside] = useState<Turn | null>(null);
  const [gaveUp, setGaveUp] = useState<string | null>(null);
  const applyEffects = useConversationEffects({ speakCelebration: true });
  // Settings load after the first render: rebuild the lesson in the right language.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- follows the language setting */
    setLesson(lessonContext(lang, conceptId));
    setEvaluation(null);
    setGaveUp(null);
    setAside(null);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [lang, conceptId]);
  const attempt = lesson.attempt;
  const question = lesson.question ?? { text: pack.teachBack.question };
  const [inputKey, setInputKey] = useState(0);

  const ladder = useMemo(
    () => [
      { style: "simple" as const, label: l.level1, text: pack.simple, icon: <Lightbulb size={20} /> },
      { style: "analogy" as const, label: l.level2, text: pack.analogy, icon: <Users size={20} /> },
      { style: "story" as const, label: l.level3, text: pack.story, icon: <ScrollText size={20} /> },
    ],
    [l, pack],
  );

  function goTo(next: number) {
    const current = step <= 2 ? ladder[step].style : null;
    const target = next <= 2 ? ladder[next].style : null;
    setAltIndex(null);
    setStep(next);
    if (target) setLastStyle(target);
    // The level the user just read, and the one they move to, count as seen.
    update((p, now) => {
      let out = current ? recordLevelSeen(p, conceptId, current, now) : p;
      if (target) out = recordLevelSeen(out, conceptId, target, now);
      return out;
    });
  }

  function explainDifferently() {
    const nextAlt = altIndex === null ? attempt % pack.alternatives.length : (altIndex + 1) % pack.alternatives.length;
    setAltIndex(nextAlt);
    setLastStyle("alternative");
    update((p, now) => recordLevelSeen(p, conceptId, "alternative", now));
  }

  async function onAnswer(raw: string) {
    const answer = await toEngineText(raw, lang);
    let r = answerTeachBack(lesson, answer, lastStyle);
    if (r.openQuestion || r.gradable) {
      const more = await understand(raw, settings.language, { question: lesson.question?.text, topic: conceptId, pointIds: lesson.question?.pointIds });
      if (more) r = answerTeachBack(lesson, answer, lastStyle, r.openQuestion ? more.answer : null, more);
      if (more?.missed) r = askOnceMore(r, lang);
    }
    setAside(r.aside ?? null);
    if (r.aside) {
      setInputKey((k) => k + 1); // empty the box; the same question keeps waiting
      return;
    }
    const result = r.turns.find((t) => t.evaluation)?.evaluation ?? null;
    applyEffects(r.effects);
    if (r.ctx.followUp && r.ctx.question) {
      // Samjho was unsure: one short yes/no question instead of guessing.
      setLesson({ ...r.ctx, question: { ...r.ctx.question, text: r.turns.at(-1)?.text ?? r.ctx.question.text } });
      setEvaluation(null);
      setInputKey((k) => k + 1);
      return;
    }
    setEvaluation(result);
    if (result?.verdict === "understood") {
      setStep(4);
      return;
    }
    if (r.ctx.mode !== "learning") {
      // Too many tries for now: the engine ended the lesson gently.
      setGaveUp(r.turns.at(-1)?.text ?? "");
      return;
    }
    setPendingNext(r.ctx);
  }

  // The engine already chose the next (different) question; show it after feedback.
  const [pendingNext, setPendingNext] = useState<ConvContext | null>(null);
  function tryNextQuestion() {
    if (pendingNext) setLesson(pendingNext);
    setPendingNext(null);
    setEvaluation(null);
    setInputKey((k) => k + 1);
  }

  // Steps are counted from 0; the label says "Step 1 of 4" on the first, so the bar fills a quarter there (audit A21).
  const progressPct = Math.round((Math.min(step + 1, 4) / 4) * 100);
  const nextReview = entry?.nextReviewAt ? formatDate(entry.nextReviewAt, settings.language) : null;

  return (
    <main className="page page--narrow lesson">
      <ScreenHeader title={pack.title} subtitle={pack.tagline} icon={CONCEPT_ICONS[conceptId]} backHref="/learn" />
      <Link href={`/talk?learn=${conceptId}`} className="voice-lesson-cta">
        <span className="voice-lesson-cta__mic"><Mic size={28} aria-hidden="true" /></span>
        <span>
          <strong>{l.learnByVoice}</strong>
          <span className="voice-lesson-cta__hint sr-only">{l.learnByVoiceHint}</span>
        </span>
      </Link>

      <div className="lesson__meta">
        <span className={`status-pill status-pill--${entry?.status ?? "new"}`}>
          {entry?.status === "learned" ? l.statusLearned : entry ? l.statusInProgress : l.statusNew}
        </span>
        {entry?.status === "learned" && nextReview && <span className="muted small">{l.dueOn(nextReview)}</span>}
        <span className="muted small">
          {pack.lastChecked ? l.factsChecked(formatDate(pack.lastChecked, settings.language)) : l.factsNotChecked}
        </span>
      </div>

      <div className="lesson-progress" aria-hidden="true">
        <span style={{ width: `${progressPct}%` }} />
      </div>

      {step <= 2 && (
        <section className="lesson-card" aria-live="polite">
          <div className="lesson-card__art">
            <ConceptArt conceptId={conceptId} />
          </div>
          <ol className="ladder" aria-label={l.levelHint}>
            {ladder.map((s, i) => (
              <li key={s.style}>
                <button
                  type="button"
                  className={`ladder__step${i === step ? " is-current" : ""}${i < step ? " is-done" : ""}`}
                  onClick={() => goTo(i)}
                  aria-current={i === step ? "step" : undefined}
                >
                  <span className="ladder__icon">{i < step ? <CheckCircle2 size={18} /> : s.icon}</span>
                  <span>{s.label}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="muted small">{l.stepOf(step + 1, 4)}</p>
          <h2 className="lesson-card__title">{ladder[step].label}</h2>
          <p className="lesson-card__text" lang={htmlLang(lang)}>{ladder[step].text}</p>
          <div className="row">
            <ListenButton text={ladder[step].text} />
            <button type="button" className="btn btn--ghost" onClick={explainDifferently}>
              <RefreshCw size={18} aria-hidden="true" />
              {l.explainDifferently}
            </button>
          </div>
          {/* The everyday-example step is told with one of your own people. */}
          {step === 1 && <PersonalStory conceptId={conceptId} />}
          {altIndex !== null && (
            <div className="alt-explanation" aria-live="polite">
              <p className="alt-explanation__label"><Sparkles size={16} aria-hidden="true" /> {l.anotherWay}</p>
              <p lang={htmlLang(lang)}>{pack.alternatives[altIndex]}</p>
              <ListenButton text={pack.alternatives[altIndex]} compact />
            </div>
          )}
          <div className="lesson-nav">
            {step > 0 && (
              <button type="button" className="btn btn--secondary" onClick={() => goTo(step - 1)}>
                <ArrowLeft size={18} aria-hidden="true" /> {l.previous}
              </button>
            )}
            {step < 2 ? (
              <button type="button" className="btn btn--primary" onClick={() => goTo(step + 1)}>
                {l.next} <ArrowRight size={18} aria-hidden="true" />
              </button>
            ) : (
              <button type="button" className="btn btn--accent" onClick={() => goTo(3)}>
                <BookOpenCheck size={18} aria-hidden="true" /> {l.checkUnderstanding}
              </button>
            )}
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="lesson-card teachback">
          <p className="muted small">{l.stepOf(4, 4)}</p>
          {/* Warm-up with no typing: true or false, from the lesson's own facts and myths. */}
          {!evaluation && <TrueFalse facts={pack.facts} myths={pack.misunderstandings} />}
          <h2 className="lesson-card__title">{l.teachBackTitle}</h2>
          <p className="muted">{l.teachBackIntro}</p>
          <p className="teachback__question" lang={htmlLang(lang)}>{question.text}</p>
          <ListenButton text={question.text} compact />

          {aside && <SideAnswer turn={aside} lessonContinues />}
          {!evaluation && (
            <AnswerInput key={inputKey} id="teachback-answer" label={l.teachBackTitle} onSubmit={onAnswer} />
          )}

          {evaluation && evaluation.verdict !== "understood" && (
            <div className="feedback" aria-live="polite">
              <p className={`feedback__headline feedback__headline--${evaluation.verdict}`}>
                {evaluation.verdict === "partial" ? l.resultPartial : l.resultNotYet}
              </p>
              {evaluation.covered.length > 0 && (
                <div className="feedback__block feedback__block--good">
                  <h3><CheckCircle2 size={18} aria-hidden="true" /> {l.youGotRight}</h3>
                  <ul>{evaluation.covered.map((p) => <li key={p.id}>{p.label}</li>)}</ul>
                </div>
              )}
              {evaluation.misconceptions.length > 0 && (
                <div className="feedback__block feedback__block--warn">
                  <h3><CircleAlert size={18} aria-hidden="true" /> {l.letsFix}</h3>
                  {evaluation.misconceptions.map((m) => <p key={m.id} lang={htmlLang(lang)}>{m.correction}</p>)}
                </div>
              )}
              {evaluation.missing.filter((p) => p.required).length > 0 && (
                <div className="feedback__block">
                  <h3><Lightbulb size={18} aria-hidden="true" /> {l.stillMissing}</h3>
                  {evaluation.missing
                    .filter((p) => p.required)
                    .map((p) => (
                      <div key={p.id} className="feedback__missing">
                        <strong>{p.label}</strong>
                        <p lang={htmlLang(lang)}>{p.explainIfMissing}</p>
                        <ListenButton text={p.explainIfMissing} compact />
                      </div>
                    ))}
                </div>
              )}
              <div className="alt-explanation">
                <p className="alt-explanation__label"><Sparkles size={16} aria-hidden="true" /> {l.anotherWay}</p>
                <p lang={htmlLang(lang)}>{pack.alternatives[attempt % pack.alternatives.length]}</p>
              </div>
              {gaveUp ? (
                <>
                  <p lang={htmlLang(lang)}>{gaveUp}</p>
                  <Link href="/learn" className="btn btn--primary">{l.backToTopics}</Link>
                </>
              ) : (
                <button type="button" className="btn btn--primary" onClick={tryNextQuestion}>
                  <ArrowRight size={18} aria-hidden="true" /> {l.tryQuestion}
                </button>
              )}
            </div>
          )}
        </section>
      )}

      {step === 4 && (
        <section className="lesson-card lesson-done" aria-live="polite">
          <CheckCircle2 size={56} className="lesson-done__icon" aria-hidden="true" />
          <h2 className="lesson-card__title">{l.lessonDone}</h2>
          <p>{l.resultUnderstood}</p>
          {evaluation && evaluation.covered.length > 0 && (
            <ul className="check-list">{evaluation.covered.map((p) => <li key={p.id}><CheckCircle2 size={18} aria-hidden="true" /> {p.label}</li>)}</ul>
          )}
          <p className="muted">{l.lessonDoneBody}</p>
          {nextReview && <p className="next-review">{l.nextReview}: <strong>{nextReview}</strong></p>}
          <div className="row">
            <Link href="/learn" className="btn btn--primary">{l.backToTopics}</Link>
          </div>
        </section>
      )}

      <section className="lesson-extras">
        <details className="disclosure">
          <summary>{l.keyFacts}<ChevronDown size={20} aria-hidden="true" /></summary>
          <ul>{pack.facts.map((f) => <li key={f} lang={htmlLang(lang)}>{f}</li>)}</ul>
        </details>
        <details className="disclosure">
          <summary>{l.myths}<ChevronDown size={20} aria-hidden="true" /></summary>
          {pack.misunderstandings.map((m) => (
            <div key={m.myth} className="myth">
              <p lang={htmlLang(lang)}><span className="myth__tag myth__tag--myth">{l.myth}</span> {m.myth}</p>
              <p lang={htmlLang(lang)}><span className="myth__tag myth__tag--truth">{l.truth}</span> {m.truth}</p>
            </div>
          ))}
        </details>
        <details className="disclosure">
          <summary>{l.scenario}<ChevronDown size={20} aria-hidden="true" /></summary>
          <p lang={htmlLang(lang)}>{pack.scenario.situation}</p>
          <p lang={htmlLang(lang)}><strong>{pack.scenario.question}</strong></p>
          <details className="reveal">
            <summary>{l.showSafeAnswer}</summary>
            <p lang={htmlLang(lang)}>{pack.scenario.safeAnswer}</p>
          </details>
        </details>
        <details className="disclosure">
          <summary><span><ShieldCheck size={18} aria-hidden="true" /> {l.safetyNotes}</span><ChevronDown size={20} aria-hidden="true" /></summary>
          <ul>{pack.safetyNotes.map((n) => <li key={n} lang={htmlLang(lang)}>{n}</li>)}</ul>
          <SourcesList sources={sourcesFor(CONCEPT_SOURCES[pack.id])} />
        </details>
        {!pack.reviewed && <p className="note small">{l.reviewedDraft}</p>}
      </section>
    </main>
  );
}
