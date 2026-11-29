"use client";

// "Samjho's promise": a fixed, tested string shown on onboarding, Home and
// Settings, written and (in live mode) spoken.
// RULE: Samjho never asks for OTP, UPI PIN, CVV, passwords or card numbers.

import { ShieldCheck } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { ListenButton } from "../ListenButton";
import { getCompanionStrings } from "@/i18n/companion";

export function PromiseCard({ compact = false }: { compact?: boolean }) {
  const { settings } = useSettings();
  const c = getCompanionStrings(settings.language);
  return (
    <section className={`promise-card${compact ? " promise-card--compact" : ""}`} data-testid="promise-card" aria-labelledby="promise-title">
      <span className="promise-card__icon"><ShieldCheck size={compact ? 24 : 30} aria-hidden="true" /></span>
      <div className="promise-card__body">
        <h2 id="promise-title" className="promise-card__title">{c.promiseTitle}</h2>
        <p className="promise-card__text" data-testid="promise-text">{c.promiseBody}</p>
        <ListenButton text={`${c.promiseTitle}. ${c.promiseBody}`} compact />
      </div>
    </section>
  );
}
