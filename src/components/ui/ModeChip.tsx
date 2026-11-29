"use client";

import { useSettings } from "../SettingsProvider";

/** Small badge that always shows whether speech is real (Live) or simulated (Demo). */
export function ModeChip() {
  const { t, voiceMode } = useSettings();
  if (voiceMode === "checking") return null;
  return (
    <span className={`mode-chip mode-chip--${voiceMode}`}>
      <span className="mode-chip__dot" aria-hidden="true" />
      {voiceMode === "live" ? t.liveLabel : t.demoLabel}
    </span>
  );
}
