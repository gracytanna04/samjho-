"use client";

import { visibleConcepts } from "@/content/visible";
import { getMetricsStrings } from "@/i18n/metrics";
import Link from "next/link";
import { BarChart3, Banknote, BookOpen, ChevronRight, CreditCard, HandCoins, Headset, KeyRound, Link2Off, Lock, MessageSquareLock, MonitorSmartphone, QrCode, ShieldAlert, SignalZero, UserCheck } from "lucide-react";
import type { ReactNode } from "react";
import { useSettings } from "../SettingsProvider";
import { useLearning } from "../LearningProvider";
import { ScreenHeader } from "../ui/ScreenHeader";
import { WeeklyLessonCard } from "../check/WeeklyLessonCard";
import { ConceptArt } from "../illustrations";
import { contentLanguage, type ConceptId } from "@/content/concepts";
import { getPack } from "@/content/packs";
import { getLearningStrings } from "@/i18n/learning";
import { useCompanion } from "../CompanionProvider";
import { getCompanionStrings } from "@/i18n/companion";
import { storyOfTheWeek } from "@/content/stories";

export const CONCEPT_ICONS: Record<ConceptId, ReactNode> = {
  otp: <MessageSquareLock size={26} />,
  "upi-pin": <KeyRound size={26} />,
  kyc: <UserCheck size={26} />,
  cvv: <CreditCard size={26} />,
  "account-blocked": <Lock size={26} />,
  "upi-collect": <HandCoins size={26} />,
  "qr-scam": <QrCode size={26} />,
  "screen-share": <MonitorSmartphone size={26} />,
  "fake-loan-app": <Banknote size={26} />,
  "sim-swap": <SignalZero size={26} />,
  "fake-customer-care": <Headset size={26} />,
  "digital-arrest": <ShieldAlert size={26} />,
  "fake-kyc-link": <Link2Off size={26} />,
};

export function LearnScreen() {
  const { t, settings } = useSettings();
  const lang = contentLanguage(settings.language);
  const l = getLearningStrings(settings.language);
  const { progress, now } = useLearning();
  const cs = getCompanionStrings(settings.language);
  const { companion } = useCompanion();
  // This week's story is always reachable here, even if lessons come first on Home.
  const story = storyOfTheWeek(now(), []) ?? null;
  const storyDone = story ? companion.storiesDone.includes(story.id) : false;

  return (
    <main className="page">
      <ScreenHeader title={t.learnTitle} subtitle={t.learnSubtitle} icon={<BookOpen size={28} />} />
      {story && (
        <Link href={`/today?story=${story.id}`} className="story-link" data-testid="story-link">
          <span className="story-link__body">
            <span className="today-card__eyebrow">{cs.storyOfWeek}{storyDone ? " ✓" : ""}</span>
            <span className="story-link__title">{story.text[lang].title}</span>
            <span className="muted small">{cs.storyOfWeekHint}</span>
          </span>
          <ChevronRight size={22} aria-hidden="true" />
        </Link>
      )}
      <LearnSummary learned={visibleConcepts(lang).filter((c) => progress.concepts[c.id]?.status === "learned").length} total={visibleConcepts(lang).length} label={t.progressLearned} />
      <WeeklyLessonCard lang={settings.language} />
      <ul className="concept-grid">
        {visibleConcepts(lang).map((c, i) => {
          const pack = getPack(c.id, lang, { request: false });
          const status = progress.concepts[c.id]?.status;
          return (
            <li key={c.id} className={i === 0 ? "concept-grid__feature" : undefined}>
              <Link href={`/learn/${c.id}`} className="concept-card">
                <span className="concept-card__art"><ConceptArt conceptId={c.id} /></span>
                <span className="concept-card__body">
                  <span className={`status-pill status-pill--${status ?? "new"}`}>
                    {status === "learned" ? l.statusLearned : status ? l.statusInProgress : l.statusNew}
                  </span>
                  <span className="concept-card__title">{pack.title}</span>
                  <span className="concept-card__text">{pack.tagline}</span>
                </span>
                <ChevronRight size={22} aria-hidden="true" className="concept-card__chevron" />
              </Link>
            </li>
          );
        })}
      </ul>
      <Link href="/my-learning" className="story-link" data-testid="learn-my-learning">
        <BarChart3 size={24} aria-hidden="true" />
        <span className="story-link__title">{getMetricsStrings(settings.language).title}</span>
        <ChevronRight size={22} aria-hidden="true" />
      </Link>
    </main>
  );
}

/** "2 / 13 Concepts learned" with a bar. Uses only words the app already translates. */
function LearnSummary({ learned, total, label }: { learned: number; total: number; label: string }) {
  const pct = total ? Math.round((learned / total) * 100) : 0;
  return (
    <section className="learn-summary" data-testid="learn-summary" aria-label={`${learned} / ${total} ${label}`}>
      <p className="learn-summary__count" aria-hidden="true"><strong>{learned} / {total}</strong> {label}</p>
      <div className="lesson-progress" aria-hidden="true"><span style={{ width: `${pct}%` }} /></div>
    </section>
  );
}
