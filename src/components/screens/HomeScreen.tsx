"use client";

import Link from "next/link";
import { BookOpen, ChevronRight, HeartHandshake, Mic, RotateCcw, ShieldAlert, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { useSettings } from "../SettingsProvider";
import { StaticWave } from "../ui/Waveform";
import { useProgressSummary } from "@/hooks/useProgress";

function ActionCard({
  href,
  icon,
  title,
  body,
  variant,
  badge,
}: {
  href: string;
  icon: ReactNode;
  title: string;
  body: string;
  variant: "learn" | "check" | "revise" | "family";
  badge?: string;
}) {
  const primary = variant === "learn" || variant === "check";
  return (
    <Link href={href} className={`action-card action-card--${variant}${primary ? " action-card--primary" : ""}`}>
      <span className="action-card__icon">{icon}</span>
      <span className="action-card__body">
        <span className="action-card__title">
          {title}
          {badge && <span className="pill">{badge}</span>}
        </span>
        <span className="action-card__text">{body}</span>
      </span>
      <ChevronRight className="action-card__chevron" size={24} aria-hidden="true" />
    </Link>
  );
}

function ProgressCard() {
  const { t } = useSettings();
  const summary = useProgressSummary();
  const pct = summary ? Math.round((summary.learned / summary.total) * 100) : 0;
  return (
    <section className="card progress-card" aria-labelledby="progress-title">
      <h2 id="progress-title" className="card__title">{t.progressTitle}</h2>
      {summary && summary.learned === 0 ? (
        <p className="muted">{t.progressEmpty}</p>
      ) : (
        <dl className="stats">
          <div>
            <dt>{t.progressLearned}</dt>
            <dd>{summary ? `${summary.learned}/${summary.total}` : "–"}</dd>
          </div>
          <div>
            <dt>{t.progressDue}</dt>
            <dd>{summary ? summary.due : "–"}</dd>
          </div>
        </dl>
      )}
      <div className="meter" role="progressbar" aria-label={t.progressOverall} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
        <span className="meter__fill" style={{ width: `${pct}%` }} />
      </div>
      <p className="meter__label">{t.progressOverall}: {pct}%</p>
    </section>
  );
}

export function HomeScreen() {
  const { t } = useSettings();
  return (
    <main className="page page--home">
      <section className="hero">
        <div className="hero__content">
          <h1 className="hero__title">{t.heroTitle}</h1>
          <p className="hero__body">{t.heroBody}</p>
        </div>
        <Link href="/talk" className="talk-cta">
          <span className="talk-cta__mic">
            <Mic size={34} aria-hidden="true" />
          </span>
          <span className="talk-cta__text">
            <span className="talk-cta__title">{t.talkCta}</span>
            <span className="talk-cta__hint">{t.talkHint}</span>
          </span>
          <StaticWave className="talk-cta__wave" />
        </Link>
      </section>

      <nav className="actions" aria-label={t.appName}>
        <ActionCard href="/learn" variant="learn" icon={<BookOpen size={30} />} title={t.learn} body={t.learnHint} />
        <ActionCard href="/check" variant="check" icon={<ShieldAlert size={30} />} title={t.check} body={t.checkHint} />
        <ActionCard href="/revise" variant="revise" icon={<RotateCcw size={26} />} title={t.revise} body={t.reviseHint} />
        <ActionCard href="/family" variant="family" icon={<HeartHandshake size={26} />} title={t.family} body={t.familyHint} badge={t.optional} />
      </nav>

      <div className="home-bottom">
        <ProgressCard />
        <section className="card trust-card">
          <span className="trust-card__icon">
            <ShieldCheck size={32} aria-hidden="true" />
          </span>
          <div>
            <h2 className="card__title">{t.trustTitle}</h2>
            <p>{t.trustBody}</p>
          </div>
        </section>
      </div>
    </main>
  );
}
