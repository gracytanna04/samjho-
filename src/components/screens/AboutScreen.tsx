"use client";

// About Samjho: who built it, why, what it can and cannot do, draft vs
// reviewed content, contact. Honest about itself; no stock photos.
// RULE: never claim RBI/NPCI/bank endorsement.

import { Info } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { ScreenHeader } from "../ui/ScreenHeader";
import { GrandmaGrandchildScene } from "../scenes";
import { getCompanionStrings } from "@/i18n/companion";
import { fullyNativeReviewed } from "@/content/contentGate";

/** The maker's initials. Replace with a real photo/name when the maker provides one. */
const MAKER_INITIALS = "S";

export function AboutScreen() {
  const { settings } = useSettings();
  const c = getCompanionStrings(settings.language);
  return (
    <main className="page page--narrow" data-testid="about">
      <ScreenHeader title={c.aboutTitle} icon={<Info size={28} />} />
      <GrandmaGrandchildScene alt="" className="page-scene" />
      <section className="card">
        <h2 className="card__title">{c.aboutWho}</h2>
        <div className="maker">
          <span className="maker__initials" aria-hidden="true">{MAKER_INITIALS}</span>
          <div>
            <p>{c.aboutWhoBody}</p>
            <p className="muted small">{c.aboutMakerPlaceholder}</p>
          </div>
        </div>
      </section>
      <section className="card">
        <h2 className="card__title">{c.aboutWhy}</h2>
        <p>{c.aboutWhyBody}</p>
      </section>
      <section className="card">
        <h2 className="card__title">{c.aboutCan}</h2>
        <ul className="simple-list">{c.aboutCanList.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
      <section className="card">
        <h2 className="card__title">{c.aboutCannot}</h2>
        <ul className="simple-list">{c.aboutCannotList.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
      <section className="card">
        <h2 className="card__title">{c.aboutDraft}</h2>
        {/* Shown ONLY when every Gujarati string and lesson is approved in review-clearance.json. */}
        {fullyNativeReviewed() ? <p data-testid="reviewed-line"><strong>{c.aboutReviewed}</strong></p> : <p>{c.aboutDraftBody}</p>}
      </section>
      <section className="card">
        <h2 className="card__title">{c.aboutContact}</h2>
        <p className="muted">{c.aboutContactBody}</p>
      </section>
      <p className="note"><Info size={18} aria-hidden="true" /><span>{c.aboutEndorse}</span></p>
    </main>
  );
}
