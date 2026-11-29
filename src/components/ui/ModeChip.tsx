"use client";

import { useSettings } from "../SettingsProvider";

/** The one place that always shows whether speech is real (Live voice) or simulated (Demo). */
export function ModeChip() {
  const { t, voiceMode } = useSettings();
  if (voiceMode === "checking") return null;
  const explain = voiceMode === "live" ? t.voiceModeLive : t.demoBanner;
  return (
    <span className={`mode-chip mode-chip--${voiceMode}`} title={explain}>
      <span className="mode-chip__dot" aria-hidden="true" />
      {voiceMode === "live" ? t.liveLabel : t.demoLabel}
      <span className="sr-only">: {explain}</span>
    </span>
  );
}
