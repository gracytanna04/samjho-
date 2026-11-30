"use client";

// Spaced repetition: due concepts come back on day 1, 3, 7 and 21.
// Pass → next interval. Fail → short re-explanation, another question, review tomorrow.

import { htmlLang } from "@/i18n/languages";
import { toEngineText } from "@/lib/engineText";
import { useState } from "react";
import Link from "next/link";
import { Mic, CalendarClock, CheckCircle2, Clock, Lightbulb, PlayCircle, RotateCcw } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { useLearning } from "../LearningProvider";
import { ScreenHeader } from "../ui/ScreenHeader";
import { RevisionTimeline } from "../ui/RevisionTimeline";
import { AnswerInput } from "../AnswerInput";
import { ListenButton } from "../ListenButton";
import { CONCEPT_ICONS } from "./LearnScreen";
import { contentLanguage, type ConceptId } from "@/content/concepts";
import { getPack } from "@/content/packs";
import { type Evaluation } from "@/engine/evaluate";
import { gradeAnswer } from "@/engine/grader";
import { daysSinceLearned, recallPassed, recordRecall, summariseProgress, REVIEW_INTERVAL_DAYS } from "@/lib/progress";
import { trackLearning } from "@/lib/learningEvents";
import { getLearningStrings } from "@/i18n/learning";
import { daysBetween, formatDate } from "@/lib/format";

function RecallSession({ conceptId, onClose }: { conceptId: ConceptId; onClose: () => void }) {
  const { settings } = useSettings();
  const lang = contentLanguage(settings.language);
  const l = getLearningStrings(settings.language);
  const pack = getPack(conceptId, lang);
  const { progress, update, now } = useLearning();
  const history = progress.concepts[conceptId]?.reviewHistory.length ?? 0;

  const [qIndex, setQIndex] = useState(history % pack.recall.length);
  const [phase, setPhase] = useState<"ask" | "passed" | "failed" | "retry" | "retry_done">("ask");
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const q = pack.recall[qIndex];

  async function onAnswer(raw: string) {
    const answer = await toEngineText(raw, lang);
    // The full grader (unsafe statements, trusted-party exceptions), not the bare keyword rubric.
    const result = gradeAnswer(answer, pack.teachBack.rubric, pack.teachBack.misconceptions, {
      conceptId,
      lang,
      onlyPointIds: q.rubricPointIds,
      isFollowUp: true,
    });
    setEvaluation(result);
    if (phase === "retry") {
      // The schedule was already moved earlier; this is extra practice.
      setPhase("retry_done");
      return;
    }
    const passed = recallPassed(result);
    trackLearning({ type: "recall", conceptId, passed, intervalDays: REVIEW_INTERVAL_DAYS[progress.concepts[conceptId]?.intervalIndex ?? 0] ?? 1, daysSinceLearned: daysSinceLearned(progress, conceptId, now()) });
    update((p, at) => recordRecall(p, conceptId, passed, at));
    setPhase(passed ? "passed" : "failed");
  }

  const entry = progress.concepts[conceptId];
  const daysToNext = entry?.nextReviewAt ? Math.max(1, daysBetween(now(), entry.nextReviewAt)) : null;

  return (
    <section className="lesson-card recall" aria-live="polite">
      <p className="muted small">{l.recallTitle}</p>
      <h2 className="lesson-card__title">{pack.title}</h2>
      <p className="teachback__question" lang={htmlLang(lang)}>{q.question}</p>
      <ListenButton text={q.question} compact />

      {(phase === "ask" || phase === "retry") && (
        <AnswerInput key={`${qIndex}-${phase}`} id="recall-answer" label={l.recallTitle} onSubmit={onAnswer} />
      )}

      {phase === "passed" && (
        <div className="feedback">
          <p className="feedback__headline feedback__headline--understood"><CheckCircle2 size={20} aria-hidden="true" /> {l.recallPassed}</p>
          {daysToNext && <p className="next-review">{l.nextReviewIn(daysToNext)}</p>}
          <button type="button" className="btn btn--primary" onClick={onClose}>{l.next}</button>
        </div>
      )}

      {phase === "failed" && evaluation && (
        <div className="feedback">
          <p className="feedback__headline feedback__headline--partial">{l.recallFailed}</p>
          <div className="feedback__block">
            <h3><Lightbulb size={18} aria-hidden="true" /> {l.recallReexplain}</h3>
            <p lang={htmlLang(lang)}>{pack.simple}</p>
            {evaluation.misconceptions.map((m) => <p key={m.id} lang={htmlLang(lang)}>{m.correction}</p>)}
            {evaluation.missing.map((p) => <p key={p.id} lang={htmlLang(lang)}><strong>{p.label}:</strong> {p.explainIfMissing}</p>)}
          </div>
          {daysToNext && <p className="next-review">{l.nextReviewIn(daysToNext)}</p>}
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              setQIndex((i) => (i + 1) % pack.recall.length);
              setEvaluation(null);
              setPhase("retry");
            }}
          >
            {l.recallAnother}
          </button>
        </div>
      )}

      {phase === "retry_done" && evaluation && (
        <div className="feedback">
          <p className={`feedback__headline feedback__headline--${evaluation.verdict}`}>
            {evaluation.verdict === "understood" ? l.resultUnderstood : l.resultPartial}
          </p>
          {evaluation.verdict !== "understood" &&
            evaluation.missing.map((p) => <p key={p.id} lang={htmlLang(lang)}><strong>{p.label}:</strong> {p.explainIfMissing}</p>)}
          <button type="button" className="btn btn--primary" onClick={onClose}>{l.next}</button>
        </div>
      )}
    </section>
  );
}

export function ReviseScreen() {
  const { t, settings } = useSettings();
  const lang = contentLanguage(settings.language);
  const l = getLearningStrings(settings.language);
  const { progress, loaded, now, dayOffset } = useLearning();
  const [active, setActive] = useState<ConceptId | null>(null);
  const summary = summariseProgress(progress, now());
  const title = (id: ConceptId) => getPack(id, lang, { request: false }).title;
  const focusId = summary.dueIds[0] ?? summary.upcomingIds[0];
  const currentInterval = focusId ? (progress.concepts[focusId]?.intervalIndex ?? 0) : null;
  const nextDate = (id: ConceptId) => {
    const iso = progress.concepts[id]?.nextReviewAt;
    return iso ? formatDate(iso, settings.language) : "";
  };

  return (
    <main className="page page--narrow">
      <ScreenHeader title={t.reviseTitle} subtitle={t.reviseSubtitle} icon={<RotateCcw size={28} />} />
      {dayOffset > 0 && <p className="test-mode-banner" role="status">{l.testModeBanner(dayOffset)}</p>}

      {loaded && summary.due > 0 && !active && (
        <section className="card revise-today" aria-labelledby="revise-today-title">
          <h2 id="revise-today-title" className="card__title">
            <Clock size={22} aria-hidden="true" /> {t.reviseTodayTitle}
          </h2>
          <p className="muted">{title(summary.dueIds[0])}{summary.due > 1 ? ` +${summary.due - 1}` : ""} · {t.reviseTodayBody}</p>
          <Link href="/talk?mode=revise" className="voice-lesson-cta">
            <span className="voice-lesson-cta__mic"><Mic size={28} aria-hidden="true" /></span>
            <span>
              <strong>{t.answerByVoice}</strong>
              <span className="voice-lesson-cta__hint sr-only">{l.learnByVoiceHint}</span>
            </span>
          </Link>
        </section>
      )}

      {loaded && summary.learned > 0 && (
        <RevisionTimeline currentIndex={currentInterval} label={t.timelineLabel} nowLabel={t.timelineNow} />
      )}

      {active && <RecallSession conceptId={active} onClose={() => setActive(null)} />}

      {loaded && summary.learned === 0 && summary.inProgress === 0 && (
        <section className="card empty-state">
          <CalendarClock size={40} aria-hidden="true" />
          <p>{t.reviseEmpty}</p>
          <Link href="/learn" className="btn btn--primary">{t.learn}</Link>
        </section>
      )}

      {summary.due > 0 && (
        <section className="card">
          <h2 className="card__title"><Clock size={20} aria-hidden="true" /> {t.reviseDue}</h2>
          <p className="muted small">{t.orTypeAnswer}</p>
          <ul className="topic-list">
            {summary.dueIds.map((id) => (
              <li key={id}>
                <span className="topic-list__icon">{CONCEPT_ICONS[id]}</span>
                <span className="topic-list__name">{title(id)}</span>
                <button type="button" className="btn btn--secondary btn--sm" onClick={() => setActive(id)} disabled={active === id}>
                  <PlayCircle size={18} aria-hidden="true" /> {l.reviseStart}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {summary.upcomingIds.length > 0 && (
        <section className="card">
          <h2 className="card__title"><CheckCircle2 size={20} aria-hidden="true" /> {l.previouslyLearned}</h2>
          <ul className="topic-list">
            {summary.upcomingIds.map((id) => (
              <li key={id}>
                <span className="topic-list__icon">{CONCEPT_ICONS[id]}</span>
                <span className="topic-list__name">{title(id)}</span>
                <span className="muted small">{l.dueOn(nextDate(id))}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {summary.inProgressIds.length > 0 && (
        <section className="card">
          <h2 className="card__title">{l.inProgress}</h2>
          <ul className="topic-list">
            {summary.inProgressIds.map((id) => (
              <li key={id}>
                <span className="topic-list__icon">{CONCEPT_ICONS[id]}</span>
                <span className="topic-list__name">{title(id)}</span>
                <Link href={`/learn/${id}`} className="btn btn--secondary btn--sm">{l.next}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
