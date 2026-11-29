"use client";

import Link from "next/link";
import { ArrowUpRight, BookOpen, HeartHandshake, Mic, RotateCcw, ShieldAlert, ShieldCheck } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { useLearning } from "../LearningProvider";
import { HeroArt, SafetyArt, FamilyArt, ConceptArt } from "../illustrations";
import { CONCEPTS } from "@/content/concepts";
import { summariseProgress } from "@/lib/progress";
import { getTalkStrings } from "@/i18n/talk";

function ProgressTile() {
  const { t } = useSettings();
  const { progress, loaded, now } = useLearning();
  const s = summariseProgress(progress, now());
  const pct = Math.round((s.learned / s.total) * 100);
  const circumference = 2 * Math.PI * 34;

  return (
    <section className="bento__tile tile-progress" aria-labelledby="progress-title">
      <div className="tile-progress__head">
        <h2 id="progress-title" className="tile__title">{t.progressTitle}</h2>
        <RotateCcw size={22} aria-hidden="true" />
      </div>
      {loaded && s.learned === 0 && s.inProgress === 0 ? (
        <p className="tile__text">{t.progressEmpty}</p>
      ) : (
        <div className="tile-progress__body">
          <svg className="ring" viewBox="0 0 80 80" role="img" aria-label={`${t.progressOverall}: ${pct}%`}>
            <circle cx="40" cy="40" r="34" className="ring__track" />
            <circle
              cx="40"
              cy="40"
              r="34"
              className="ring__fill"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - pct / 100)}
            />
            <text x="40" y="45" textAnchor="middle" className="ring__text">{pct}%</text>
          </svg>
          <dl className="stats">
            <div><dt>{t.progressLearned}</dt><dd>{s.learned}/{s.total}</dd></div>
            <div><dt>{t.progressDue}</dt><dd>{s.due}</dd></div>
            <div><dt>{t.inProgressLabel}</dt><dd>{s.inProgress}</dd></div>
          </dl>
        </div>
      )}
      <Link href="/revise" className={`btn ${s.due > 0 ? "btn--primary" : "btn--secondary"} btn--sm`}>
        {s.due > 0 ? t.startRevision : t.revise}
      </Link>
      {loaded && s.learned > 0 && s.due === 0 && <p className="tile__text small">{t.allCaughtUp}</p>}
    </section>
  );
}

/** One-tap ways into a spoken conversation. */
function VoiceStarters() {
  const { settings } = useSettings();
  const s = getTalkStrings(settings.language);
  const { progress, loaded, now } = useLearning();
  const due = loaded ? summariseProgress(progress, now()).due : 0;
  return (
    <nav className="voice-starters" aria-label={s.startTitle}>
      {due > 0 && (
        <Link href="/talk?mode=revise" className="voice-starter voice-starter--accent">
          <RotateCcw size={18} aria-hidden="true" /> {s.reviseNow} ({due})
        </Link>
      )}
      <Link href="/talk?learn=otp" className="voice-starter">
        <BookOpen size={18} aria-hidden="true" /> {s.learnTopic}: OTP
      </Link>
      <Link href="/talk?mode=safety" className="voice-starter">
        <ShieldAlert size={18} aria-hidden="true" /> {s.checkSituation}
      </Link>
    </nav>
  );
}

export function HomeScreen() {
  const { t } = useSettings();
  return (
    <main className="page page--home">
      <div className="bento">
        <section className="bento__tile tile-hero">
          <div className="tile-hero__copy">
            <p className="eyebrow">{t.greeting} · {t.tagline}</p>
            <h1 className="tile-hero__title">{t.heroTitle}</h1>
            <p className="tile-hero__body">{t.heroBody}</p>
            <Link href="/talk" className="talk-cta">
              <span className="talk-cta__mic"><Mic size={36} aria-hidden="true" /></span>
              <span className="talk-cta__text">
                <span className="talk-cta__title">{t.talkCta}</span>
                <span className="talk-cta__hint">{t.talkHint}</span>
              </span>
            </Link>
            <VoiceStarters />
          </div>
          <HeroArt className="tile-hero__art" />
        </section>

        <Link href="/learn" className="bento__tile tile-learn">
          <div className="tile__row">
            <span className="tile__icon"><BookOpen size={26} aria-hidden="true" /></span>
            <ArrowUpRight size={24} aria-hidden="true" className="tile__arrow" />
          </div>
          <h2 className="tile__title tile__title--lg">{t.learn}</h2>
          <p className="tile__text">{t.learnHint}</p>
          <div className="topic-strip" aria-hidden="true">
            {CONCEPTS.map((c) => <ConceptArt key={c.id} conceptId={c.id} className="topic-strip__art" />)}
          </div>
        </Link>

        <Link href="/check" className="bento__tile tile-check">
          <div className="tile__row">
            <span className="tile__icon tile__icon--dark"><ShieldAlert size={26} aria-hidden="true" /></span>
            <ArrowUpRight size={24} aria-hidden="true" className="tile__arrow" />
          </div>
          <h2 className="tile__title tile__title--lg">{t.check}</h2>
          <p className="tile__text">{t.checkHint}</p>
          <p className="ruko-hint">RUKO · {t.rukoHint}</p>
          <SafetyArt className="tile-check__art" />
        </Link>

        <ProgressTile />

        <Link href="/family" className="bento__tile tile-family">
          <div className="tile__row">
            <span className="tile__icon tile__icon--warm"><HeartHandshake size={24} aria-hidden="true" /></span>
            <span className="pill">{t.optional}</span>
          </div>
          <h2 className="tile__title">{t.family}</h2>
          <p className="tile__text">{t.familyHint}</p>
          <FamilyArt className="tile-family__art" />
        </Link>

        <section className="bento__tile tile-trust">
          <span className="tile-trust__icon"><ShieldCheck size={30} aria-hidden="true" /></span>
          <h2 className="tile__title">{t.trustTitle}</h2>
          <p className="tile__text">{t.trustBody}</p>
        </section>
      </div>
    </main>
  );
}
