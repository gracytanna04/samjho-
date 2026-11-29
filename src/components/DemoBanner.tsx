"use client";

import { Info } from "lucide-react";
import { getLanguage } from "@/i18n/languages";
import { useSettings } from "./SettingsProvider";

/** Visible notice so nobody mistakes demo features for real ones. */
export function DemoBanner() {
  const { settings, t, voiceMode } = useSettings();
  const reviewed = getLanguage(settings.language).nativeReviewed;
  if (voiceMode !== "demo" && reviewed) return null;
  return (
    <div className="notice-bar" role="status">
      <Info size={18} aria-hidden="true" />
      <p>
        {voiceMode === "demo" && <strong>{t.demoBanner}</strong>}
        {voiceMode === "demo" && !reviewed && " "}
        {!reviewed && <span>{t.reviewPending}</span>}
      </p>
    </div>
  );
}
