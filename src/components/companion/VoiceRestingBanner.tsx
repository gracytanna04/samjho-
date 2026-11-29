"use client";

// Calm, one-line notice while voice is resting after a failure (service down,
// budget used up). Samjho keeps working as text; cached lessons still play.

import { useSyncExternalStore } from "react";
import { VolumeX } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { isVoiceResting, subscribeVoiceHealth } from "@/voice/voiceHealth";

export function VoiceRestingBanner() {
  const { t } = useSettings();
  const resting = useSyncExternalStore(subscribeVoiceHealth, () => isVoiceResting(), () => false);
  if (!resting) return null;
  return (
    <p className="offline-banner" role="status" data-testid="voice-resting-banner">
      <VolumeX size={18} aria-hidden="true" />
      <span><strong>{t.voiceResting}</strong> {t.voiceRestingBody}</span>
    </p>
  );
}
