"use client";

// About Samjho: who built it, why, what it can and cannot do, draft vs
// reviewed content, contact. Honest about itself; no stock photos.
// RULE: never claim RBI/NPCI/bank endorsement.

import { Info } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { ScreenHeader } from "../ui/ScreenHeader";
import { BRAND } from "@/config/brand";
import { getScanStrings } from "@/i18n/scan";
import { GrandmaGrandchildScene } from "../scenes";
import { getCompanionStrings } from "@/i18n/companion";
import { fullyNativeReviewed, GU_CLEARANCE } from "@/content/contentGate";
import { SourcesList } from "../companion/SourcesList";
import { SOURCES } from "@/content/sources";
import maker from "@/content/maker.json";

type Maker = { name: string; photo: string; email: string; why: { en: string; gu: string } };
const MAKER = maker as Maker;

export function AboutScreen() {
  const { settings } = useSettings();
  const c = getCompanionStrings(settings.language);
  return (
    <main className="page page--narrow" data-testid="about">
      <ScreenHeader title={c.aboutTitle} icon={<Info size={28} />} />
      <GrandmaGrandchildScene alt="" className="page-scene" />
      <section className="card">
        <h2 className="card__title">{c.aboutWho}</h2>
        <div className="maker" data-testid="maker">
          {MAKER.photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- a small local photo; no optimisation service needed
            <img src={MAKER.photo} alt={MAKER.name} className="maker__photo" width={72} height={72} loading="lazy" decoding="async" />
          ) : (
            <span className="maker__initials" aria-hidden="true">{(MAKER.name || "S").charAt(0)}</span>
          )}
          <div>
            {MAKER.name ? <p><strong data-testid="maker-name">{MAKER.name}</strong></p> : null}
            <p>{c.aboutWhoBody}</p>
            {!MAKER.name && <p className="muted small">{c.aboutMakerPlaceholder}</p>}
          </div>
        </div>
      </section>
      <section className="card">
        <h2 className="card__title">{c.aboutWhy}</h2>
        <p>{(settings.language === "gu" ? MAKER.why.gu : MAKER.why.en) || c.aboutWhyBody}</p>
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
        <p className="muted small" data-testid="review-count">{GU_CLEARANCE.reviewedRows} / {GU_CLEARANCE.totalRows}</p>
      </section>
      <section className="card">
        <h2 className="card__title">{c.aboutContact}</h2>
        {MAKER.email ? (
          <p><a href={`mailto:${MAKER.email}`} data-testid="maker-email">{MAKER.email}</a></p>
        ) : (
          <p className="muted">{c.aboutContactBody}</p>
        )}
      </section>
      <section className="card">
        <SourcesList sources={Object.values(SOURCES)} />
      </section>
      <p className="note"><Info size={18} aria-hidden="true" /><span>{c.aboutEndorse}</span></p>
      {BRAND.partner && (
        <section className="card" data-testid="partner">
          <p className="muted small">{getScanStrings(settings.language).partner.offeredBy}</p>
          <p><strong>{BRAND.partner.url ? <a href={BRAND.partner.url} target="_blank" rel="noopener noreferrer">{BRAND.partner.name}</a> : BRAND.partner.name}</strong></p>
          {BRAND.partner.helpline && <a className="report-link" href={`tel:${BRAND.partner.helpline}`}>{getScanStrings(settings.language).partner.call} {BRAND.partner.name}</a>}
        </section>
      )}
    </main>
  );
}
