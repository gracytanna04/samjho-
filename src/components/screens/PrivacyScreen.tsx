"use client";

// Plain-language privacy page with a 30-second audio version (live mode).

import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useSettings } from "../SettingsProvider";
import { ScreenHeader } from "../ui/ScreenHeader";
import { ListenButton } from "../ListenButton";
import { PromiseCard } from "../companion/PromiseCard";
import { JhulaScene } from "../scenes";
import { getCompanionStrings } from "@/i18n/companion";
import { getPersonalStrings } from "@/i18n/personal";

export function PrivacyScreen() {
  const { settings } = useSettings();
  const c = getCompanionStrings(settings.language);
  const p = getPersonalStrings(settings.language);
  return (
    <main className="page page--narrow" data-testid="privacy">
      <ScreenHeader title={c.privacyTitle} icon={<ShieldCheck size={28} />} />
      <JhulaScene alt="" className="page-scene" />
      <section className="card" aria-labelledby="privacy-audio">
        <h2 id="privacy-audio" className="card__title">{c.privacyAudioTitle}</h2>
        <p>{c.privacyAudio}</p>
        <ListenButton text={c.privacyAudio} />
      </section>
      <section className="card">
        <p>{c.privacyIntro}</p>
        <ul className="simple-list">
          {c.privacyPoints.map((p) => <li key={p}>{p}</li>)}
        </ul>
        <p className="muted small"><Link href="/settings" className="text-link">{c.deleteHow}</Link></p>
      </section>
      {/* Family names used in lessons: where they live and that they never leave the phone. */}
      <section className="card" aria-labelledby="privacy-people" data-testid="privacy-people">
        <h2 id="privacy-people" className="card__title">{p.privacyPeopleTitle}</h2>
        <p>{p.privacyPeople}</p>
      </section>
      <PromiseCard />
    </main>
  );
}
