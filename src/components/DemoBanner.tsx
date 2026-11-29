"use client";

import { useSettings } from "./SettingsProvider";
import { getLanguage } from "@/i18n/languages";

/** Always-visible notice so nobody mistakes demo features for real ones. */
export function DemoBanner() {
  const { settings, t } = useSettings();
  if (settings.mode !== "demo") return null;
  const reviewed = getLanguage(settings.language).nativeReviewed;
  return (
    <div className="demo-banner" role="status">
      <strong>{t.demoBanner}</strong>
      {!reviewed && <span>{t.reviewPending}</span>}
    </div>
  );
}
