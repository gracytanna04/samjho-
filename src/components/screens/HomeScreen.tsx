"use client";

// Home: "ghar jevu" (like home). A greeting and one line on what Samjho does,
// then the three jobs people come for: ask (the mic), check a call or message,
// and get help now (RUKO steps or 1930). Learning sits below: the Today card,
// lessons, family and kind progress (a tulsi plant, never a streak).

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, HeartHandshake, LifeBuoy, Phone } from "lucide-react";
import { getScanStrings } from "@/i18n/scan";
import { getPersonalStrings } from "@/i18n/personal";
import { getEasyStrings } from "@/i18n/easy";
import { usePeople } from "@/lib/usePeople";
import { SamjhoGuide } from "../guide/SamjhoGuide";
import { CheckArt, LearnArt } from "../guide/TileArt";
import { PeopleSetup } from "../lesson/PeopleSetup";
import { PersonAvatar } from "../lesson/PersonAvatar";
import { useSettings } from "../SettingsProvider";
import { ListenButton } from "../ListenButton";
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
import { useLlmEnabled } from "@/providers/browser/llmEnabled";
import { withName } from "@/lib/withName";
import { useSpokenHello } from "@/voice/hello";

function Greeting({ lede }: { lede?: string }) {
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
      {lede ? <p className="home-greeting__lede">{lede}</p> : <p className="home-greeting__sub sr-only">{t.heroTitle}</p>}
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
  const canReadPictures = useLlmEnabled();
  const easy = getEasyStrings(settings.language);
  const hello = withName(CONVERSATION_STRINGS[contentLanguage(settings.language)].greeting, companion.name);
  useSpokenHello(hello, settings.language, voiceMode === "live" && loaded && companion.onboarded);
  return (
    <>
      {/* The journey starts with a call: Samjho's face, a hello, and one big button,
          like ringing someone you trust. Everything else is a second choice below. */}
      <section className="hx-call" aria-labelledby="home-call-title">
        <SamjhoGuide size={120} mood="happy" className="hx-call__guide" />
        <div className="hx-call__hello">
          <Greeting lede={t.homeLede} />
        </div>
        <Link href="/talk" className="hx-call__btn" aria-describedby="home-mic-hint" data-testid="home-mic">
          <span className="hx-call__ring" aria-hidden="true"><Phone size={44} /></span>
          <span id="home-call-title" className="hx-call__label">{easy.callBtn}</span>
        </Link>
        <p id="home-mic-hint" className="hx-call__hint">{easy.callHint}</p>
        <HomeTour />
      </section>
      <WelcomeBack />
      <FamilyNoteCard />
      {/* Phone: the three jobs first (ask, check, get help), then learning.
          Desktop: the jobs on the left, learning on the right. */}
      <div className="home-layout">
        <section className="home-jobs" aria-label={t.appName}>
          <h2 className="home-section-title hx-or">{easy.orDo}</h2>

          <div className="hx-tiles">
            {/* 2. Check a call, a message or a screenshot. */}
            <Link href="/check" className="hx-tile hx-tile--check" data-testid="home-safety">
              <CheckArt className="hx-tile__art" />
              <span className="hx-tile__label">{t.checkShort}</span>
              <span className="hx-tile__hint">{canReadPictures ? `${t.homeCheckPaste} · ${getScanStrings(settings.language).cardTitle}` : t.homeCheckPaste}</span>
            </Link>
            <Link href="/learn" className="hx-tile hx-tile--learn" data-testid="home-learn">
              <LearnArt className="hx-tile__art" />
              <span className="hx-tile__label">{t.learn}</span>
              <span className="hx-tile__hint">{t.learnShortHint}</span>
            </Link>
          </div>

          {/* 3. Already in trouble: the steps, or call 1930 straight away. */}
          <div className="home-help" data-testid="home-help">
            <Link href="/ruko" className="home-help__main">
              <span className="home-help__icon"><LifeBuoy size={24} aria-hidden="true" /></span>
              <span className="home-help__body">
                <span className="home-help__title">{t.homeHelpTitle}</span>
                <span className="home-help__hint">{t.homeHelpHint}</span>
              </span>
            </Link>
            <a href="tel:1930" className="home-help__call" aria-label={t.homeHelpCallLabel}>
              <Phone size={20} aria-hidden="true" /> 1930
            </a>
          </div>
        </section>

        <section className="home-learning" aria-labelledby="home-learning-title">
          <h2 id="home-learning-title" className="home-section-title">{t.homeLearnTitle}</h2>
          <HomePeople />
          <TodayCard />
          <Link href="/family" className="hx-family">
            <span className="entry__icon"><HeartHandshake size={24} aria-hidden="true" /></span>
            <span className="hx-family__text">
              <span className="entry__label">{t.family}</span>
              <span className="entry__hint">{t.familyShortHint}</span>
            </span>
            <ChevronRight size={22} aria-hidden="true" />
          </Link>
          <div className="home-plant"><TulsiProgress /></div>
        </section>
      </div>

      <div className="home-bottom">
        <PromiseCard compact />
        <JhulaScene alt="" className="home-scene" />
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

/** "Your people" on Home: their initials, or a friendly invitation to add them. */
function HomePeople() {
  const { settings } = useSettings();
  const p = getPersonalStrings(settings.language);
  const [people] = usePeople();
  const [open, setOpen] = useState(false);
  if (open) return <PeopleSetup compact onDone={() => setOpen(false)} />;
  return (
    <button type="button" className="hx-people" onClick={() => setOpen(true)} data-testid="home-people">
      <span className="hx-people__faces" aria-hidden="true">
        {people.length ? people.map((person, i) => <PersonAvatar key={`${person.name}-${i}`} person={person} index={i} size="md" />) : <><PersonAvatar person={null} index={0} /><PersonAvatar person={null} index={1} /></>}
      </span>
      <span className="hx-people__text">
        <span className="entry__label">{p.peopleTitle}</span>
        <span className="entry__hint">{people.length ? people.map((x) => x.name).join(", ") : p.addPeopleCta}</span>
      </span>
      <ChevronRight size={22} aria-hidden="true" />
    </button>
  );
}

/**
 * One tap reads the whole screen aloud, tile by tile, for people who find
 * reading hard. Live voice only; in demo mode there is no audio, so no button.
 */
function HomeTour() {
  const { settings, voiceMode } = useSettings();
  const easy = getEasyStrings(settings.language);
  if (voiceMode !== "live") return null;
  return (
    <div className="hx-tour" data-testid="home-tour">
      <ListenButton text={easy.tourSpoken} label={easy.tourBtn} />
    </div>
  );
}
