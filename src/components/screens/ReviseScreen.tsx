"use client";

import Link from "next/link";
import { CalendarClock, RotateCcw } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { ScreenHeader } from "../ui/ScreenHeader";
import { useProgressSummary } from "@/hooks/useProgress";
import { CONCEPTS, contentLanguage, type ConceptId } from "@/content/concepts";

export function ReviseScreen() {
  const { t, settings } = useSettings();
  const summary = useProgressSummary();
  const lang = contentLanguage(settings.language);
  const title = (id: ConceptId) => CONCEPTS.find((c) => c.id === id)!.text[lang].title;

  return (
    <main className="page page--narrow">
      <ScreenHeader title={t.reviseTitle} subtitle={t.reviseSubtitle} icon={<RotateCcw size={28} />} />
      <div className="schedule" aria-hidden="true">
        {[1, 3, 7, 21].map((d) => (
          <span key={d} className="schedule__dot">{d}</span>
        ))}
      </div>
      {summary && summary.learned === 0 && (
        <section className="card empty-state">
          <CalendarClock size={40} aria-hidden="true" />
          <p>{t.reviseEmpty}</p>
          <Link href="/learn" className="btn btn--primary">{t.learn}</Link>
        </section>
      )}
      {summary && summary.due > 0 && (
        <section className="card">
          <h2 className="card__title">{t.reviseDue}</h2>
          <ul className="simple-list">{summary.dueIds.map((id) => <li key={id}>{title(id)}</li>)}</ul>
        </section>
      )}
      {summary && summary.upcomingIds.length > 0 && (
        <section className="card">
          <h2 className="card__title">{t.reviseUpcoming}</h2>
          <ul className="simple-list">{summary.upcomingIds.map((id) => <li key={id}>{title(id)}</li>)}</ul>
        </section>
      )}
    </main>
  );
}
