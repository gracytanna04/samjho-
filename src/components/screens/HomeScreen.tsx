"use client";

// Home: speak first. One giant mic, one "Today" card, three entry points.
// Nothing else above the fold on a 360px phone.

import Link from "next/link";
import { BookOpen, CheckCircle2, ChevronRight, HeartHandshake, Mic, RotateCcw, ShieldAlert, ShieldCheck } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { useLearning } from "../LearningProvider";
import { ConceptArt } from "../illustrations";
import { CONCEPTS, contentLanguage } from "@/content/concepts";
import { summariseProgress } from "@/lib/progress";

function TodayCard() {
  const { t, settings } = useSettings();
  const lang = contentLanguage(settings.language);
  const { progress, loaded, now } = useLearning();
  if (!loaded) return <div className="today-card today-card--loading" aria-hidden="true" />;

  const s = summariseProgress(progress, now());
  if (s.due > 0) {
    const first = CONCEPTS.find((c) => c.id === s.dueIds[0])!;
    return (
      <Link href="/talk?mode=revise" className="today-card today-card--due">
        <span className="today-card__icon"><RotateCcw size={26} aria-hidden="true" /></span>
        <span className="today-card__body">
          <span className="today-card__eyebrow">{t.todayTitle}</span>
          <span className="today-card__title">{t.todayReviseTitle}</span>
          <span className="today-card__text">
            {first.text[lang].title}
            {s.due > 1 ? ` +${s.due - 1}` : ""} · {t.todayReviseBody}
          </span>
        </span>
        <ChevronRight size={24} aria-hidden="true" className="today-card__chevron" />
      </Link>
    );
  }

  const next = CONCEPTS.find((c) => progress.concepts[c.id]?.status !== "learned");
  if (next) {
    return (
      <Link href={`/talk?learn=${next.id}`} className="today-card">
        <span className="today-card__art"><ConceptArt conceptId={next.id} /></span>
        <span className="today-card__body">
          <span className="today-card__eyebrow">{t.todayTitle} · {t.todayNextTitle}</span>
          <span className="today-card__title">{next.text[lang].title}</span>
          <span className="today-card__text">{t.todayNextBody}</span>
        </span>
        <ChevronRight size={24} aria-hidden="true" className="today-card__chevron" />
      </Link>
    );
  }

  return (
    <div className="today-card today-card--done">
      <span className="today-card__icon"><CheckCircle2 size={26} aria-hidden="true" /></span>
      <span className="today-card__body">
        <span className="today-card__eyebrow">{t.todayTitle}</span>
        <span className="today-card__title">{t.todayDoneTitle}</span>
        <span className="today-card__text">{t.todayDoneBody}</span>
      </span>
    </div>
  );
}

export function HomeScreen() {
  const { t } = useSettings();
  return (
    <main className="page page--home">
      <section className="home-hero" aria-labelledby="home-title">
        <h1 id="home-title" className="home-hero__title">{t.heroTitle}</h1>
        <Link href="/talk" className="home-mic" aria-describedby="home-mic-hint">
          <span className="home-mic__button"><Mic size={52} aria-hidden="true" /></span>
          <span className="home-mic__label">{t.talkCta}</span>
          <span id="home-mic-hint" className="home-mic__hint">{t.talkHint}</span>
        </Link>
      </section>

      <TodayCard />

      <nav className="entry-row" aria-label={t.appName}>
        <Link href="/learn" className="entry">
          <span className="entry__icon"><BookOpen size={26} aria-hidden="true" /></span>
          <span className="entry__label">{t.learn}</span>
          <span className="entry__hint">{t.learnShortHint}</span>
        </Link>
        <Link href="/check" className="entry entry--safety">
          <span className="entry__icon"><ShieldAlert size={26} aria-hidden="true" /></span>
          <span className="entry__label">{t.checkShort}</span>
          <span className="entry__hint">{t.checkShortHint}</span>
        </Link>
        <Link href="/family" className="entry">
          <span className="entry__icon"><HeartHandshake size={26} aria-hidden="true" /></span>
          <span className="entry__label">{t.family}</span>
          <span className="entry__hint">{t.familyShortHint}</span>
        </Link>
      </nav>

      <p className="home-privacy">
        <ShieldCheck size={20} aria-hidden="true" />
        {t.homePrivacy}
      </p>
    </main>
  );
}
