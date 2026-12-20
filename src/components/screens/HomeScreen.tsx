"use client";

// Home: "ghar jevu" (like home). Greeting with the person's name, the Today
// card (one 60-second item), one giant mic, three entry points, and kind
// progress (a tulsi plant, never a streak). Samjho's promise sits below.

import { useEffect } from "react";
import Link from "next/link";
import { BookOpen, Camera, ChevronRight, HeartHandshake, Mic, ShieldAlert } from "lucide-react";
import { getScanStrings } from "@/i18n/scan";
import { useSettings } from "../SettingsProvider";
import { useLearning } from "../LearningProvider";
import { useCompanion } from "../CompanionProvider";
import { ChaiPassbookScene, JhulaScene } from "../scenes";
import { PromiseCard } from "../companion/PromiseCard";
import { TulsiProgress } from "../companion/TulsiProgress";
import { WelcomeBack } from "../companion/WelcomeBack";
import { FamilyNoteCard } from "../companion/FamilyNoteCard";
import { FirstHello } from "../companion/FirstHello";
import { TrustStrip } from "../companion/TrustStrip";
import { CONCEPTS, contentLanguage } from "@/content/concepts";
import { getStory } from "@/content/stories";
import { getCompanionStrings } from "@/i18n/companion";
import { greetingSlot, learnedToday } from "@/lib/companion";
import { pickToday, todayHref } from "@/lib/today";
import { CONVERSATION_STRINGS } from "@/i18n/conversation";
import { withName } from "@/engine/conversation";
import { useSpokenHello } from "@/voice/hello";

function Greeting() {
  const { settings, t } = useSettings();
  const c = getCompanionStrings(settings.language);
  const { companion, loaded } = useCompanion();
  const { now, loaded: learningLoaded } = useLearning();
  const slot = learningLoaded ? greetingSlot(now()) : "day";
  const word = slot === "morning" ? c.greetMorning : slot === "evening" ? c.greetEvening : c.greetDay;
  const name = loaded ? companion.name : "";
  return (
    <header className="home-greeting">
      <h1 id="home-title" className="home-greeting__title" data-testid="greeting">
        {word}{name ? `, ${name}` : ""}
      </h1>
      <p className="home-greeting__sub sr-only">{t.heroTitle}</p>
    </header>
  );
}

function TodayCard() {
  const { settings } = useSettings();
  const c = getCompanionStrings(settings.language);
  const lang = contentLanguage(settings.language);
  const { progress, loaded, now } = useLearning();
  const { companion, loaded: cLoaded } = useCompanion();
  if (!loaded || !cLoaded) return <div className="today-card today-card--loading" aria-hidden="true" />;

  const item = pickToday(progress, now(), companion.storiesDone);
  const doneToday = learnedToday(companion, now());
  let kind = "";
  let title = "";
  if (item.kind === "revise") {
    kind = c.todayRevise;
    title = CONCEPTS.find((x) => x.id === item.conceptId)!.text[lang].title;
  } else if (item.kind === "lesson") {
    kind = c.todayLesson;
    title = CONCEPTS.find((x) => x.id === item.conceptId)!.text[lang].title;
  } else if (item.kind === "story") {
    kind = c.todayStory;
    title = getStory(item.storyId)!.text[lang].title;
  } else {
    kind = c.todayAllDone;
    title = c.todayAllDoneBody;
  }

  return (
    <section className="today-card" aria-labelledby="today-title" data-testid="today-card" data-kind={item.kind}>
      <ChaiPassbookScene alt="" className="today-card__scene" />
      <div className="today-card__body">
        <p className="today-card__eyebrow"><span className="sr-only">{c.todayEyebrow} · </span>{kind}</p>
        <h2 id="today-title" className="today-card__title">{title}</h2>
        {doneToday && <p className="today-card__text">{c.todayDoneToday}</p>}
      </div>
      {item.kind !== "allDone" && (
        <Link href={todayHref(item)} className="today-card__listen" data-testid="today-listen">
          <span>{doneToday ? c.oneMore : c.todayListen}</span>
          <ChevronRight size={22} aria-hidden="true" />
        </Link>
      )}
    </section>
  );
}

export function HomeScreen() {
  const { companion, loaded } = useCompanion();
  const returning = <ReturningHome />;

  // First visit: hear Samjho in one tap, then one giant mic. No forced onboarding.
  // Before local data is read (server HTML and first paint) both views are in the
  // page and a tiny script in <head> (data-first-open) shows the right one, so the
  // first screen paints at once with no jump when the app wakes up.
  useEffect(() => {
    if (!loaded) return;
    if (companion.onboarded) delete document.documentElement.dataset.firstOpen;
    else document.documentElement.dataset.firstOpen = "1";
  }, [loaded, companion.onboarded]);

  const first = (
    <>
      <FirstHello />
      <div className="home-trust"><TrustStrip /></div>
    </>
  );
  if (loaded && !companion.onboarded) return <main className="page page--home">{first}</main>;
  if (!loaded) {
    return (
      <main className="page page--home">
        <div className="home-first">{first}</div>
        <div className="home-returning">{returning}</div>
      </main>
    );
  }
  return <main className="page page--home">{returning}</main>;
}

function ReturningHome() {
  const { t, settings, voiceMode } = useSettings();
  const c = getCompanionStrings(settings.language);
  const { companion, loaded } = useCompanion();
  // Say hello by name as soon as you land (same line as Talk, so the audio is shared).
  const hello = withName(CONVERSATION_STRINGS[contentLanguage(settings.language)].greeting, companion.name);
  useSpokenHello(hello, settings.language, voiceMode === "live" && loaded && companion.onboarded);
  return (
    <>
      <Greeting />
      <WelcomeBack />
      <FamilyNoteCard />
      {/* Phone: Today → mic → safety → learn/family → plant (Today and the mic stay above the fold at 360 px).
          Desktop: mic and actions on the left, Today and the plant on the right (CSS grid areas). */}
      <div className="home-grid">
        <TodayCard />
        {/* The voice hero: Samjho is voice-first, so the mic is the biggest thing to tap. */}
        <section className="home-hero" aria-label={t.talkCta}>
          <Link href="/talk" className="home-mic" aria-describedby="home-mic-hint" data-testid="home-mic">
            <span className="home-mic__button"><Mic size={52} aria-hidden="true" /></span>
            <span className="home-mic__label">{t.talkCta}</span>
            <span id="home-mic-hint" className="home-mic__hint">{t.talkHint}</span>
          </Link>
        </section>

        {/* The urgent job comes first: checking a call, a message or a screenshot. */}
        <Link href="/check" className="home-safety entry--safety" data-testid="home-safety">
          <span className="home-safety__icon"><ShieldAlert size={30} aria-hidden="true" /></span>
          <span className="home-safety__body">
            <span className="home-safety__label">{t.checkShort}</span>
            <span className="home-safety__hint">{t.checkShortHint}</span>
            <span className="home-safety__chip"><Camera size={18} aria-hidden="true" /> {getScanStrings(settings.language).cardTitle}</span>
          </span>
          <ChevronRight size={26} aria-hidden="true" />
        </Link>

        <nav className="entry-row entry-row--two" aria-label={t.appName}>
          <Link href="/learn" className="entry">
            <span className="entry__icon"><BookOpen size={26} aria-hidden="true" /></span>
            <span className="entry__label">{t.learn}</span>
            <span className="entry__hint">{t.learnShortHint}</span>
          </Link>
          <Link href="/family" className="entry">
            <span className="entry__icon"><HeartHandshake size={26} aria-hidden="true" /></span>
            <span className="entry__label">{t.family}</span>
            <span className="entry__hint">{t.familyShortHint}</span>
          </Link>
        </nav>
        <div className="home-plant"><TulsiProgress /></div>
      </div>

      <div className="home-bottom">
        <JhulaScene alt="" className="home-scene" />
        <PromiseCard compact />
      </div>
      <div className="home-trust"><TrustStrip /></div>
      <p className="home-links">
        <Link href="/privacy">{c.privacyTitle}</Link>
        <span aria-hidden="true"> · </span>
        <Link href="/about">{c.aboutTitle}</Link>
      </p>
    </>
  );
}
