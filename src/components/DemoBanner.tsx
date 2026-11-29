"use client";

import { getLanguage } from "@/i18n/languages";
import { useSettings } from "./SettingsProvider";
import { useDevMode } from "./ui/useDevMode";

/**
 * Demo vs live is shown once, by the mode chip in the header (and explained in
 * Settings). This slim line only appears in developer mode (?dev=1), to flag
 * draft translations while testing.
 */
export function DemoBanner() {
  const { settings, t } = useSettings();
  const dev = useDevMode();
  const reviewed = getLanguage(settings.language).nativeReviewed;
  if (!dev || reviewed || settings.language === "en") return null;
  return (
    <div className="notice-bar notice-bar--slim" role="status">
      <p>
        <span className="draft-pill">{t.draftPill}</span> {t.draftNote}
      </p>
    </div>
  );
}
