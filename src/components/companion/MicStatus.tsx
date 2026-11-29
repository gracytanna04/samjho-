"use client";

// Mic transparency: grey, crossed mic when the microphone is off; a clear
// "Listening…" with a live waveform when on. Recording only starts on a tap.

import { Mic, MicOff } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { Waveform } from "../ui/Waveform";
import { getCompanionStrings } from "@/i18n/companion";

export function MicStatus({ listening, analyser, tone = "light" }: { listening: boolean; analyser?: AnalyserNode | null; tone?: "light" | "dark" }) {
  const { settings } = useSettings();
  const c = getCompanionStrings(settings.language);
  return (
    <p className={`mic-status mic-status--${tone}${listening ? " mic-status--on" : ""}`} data-testid="mic-status" data-on={listening}>
      {listening ? <Mic size={18} aria-hidden="true" /> : <MicOff size={18} aria-hidden="true" />}
      <span>{listening ? c.micOn : c.micOff}</span>
      {listening && analyser ? <Waveform analyser={analyser} tone={tone} className="mic-status__wave" /> : null}
    </p>
  );
}
