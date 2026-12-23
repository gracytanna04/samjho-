"use client";

// Speaks a piece of text with the server's text-to-speech (live mode only).
// The audio always matches the text passed in. In demo mode it says so.

import { useEffect, useState } from "react";
import { AlertCircle, Loader2, Square, Volume2 } from "lucide-react";
import { useSettings } from "./SettingsProvider";
import { stopAudio } from "@/lib/audioPlayer";
import { speakText } from "@/voice/speak";
import { useAudioPlayback } from "@/hooks/useAudioPlayback";
import { getLearningStrings } from "@/i18n/learning";
import { SpeechError, speechErrorMessage, type SpeechErrorCode } from "@/lib/speechErrors";

/**
 * iconOnly: a round speaker button with no visible words ("read nothing" screens, Part A2):
 * one tap reads the block aloud. `label` names it for screen readers;
 * on the full button it replaces the word "Listen".
 */
export function ListenButton({ text, compact = false, iconOnly = false, label }: { text: string; compact?: boolean; iconOnly?: boolean; label?: string }) {
  const { t, settings, voiceMode } = useSettings();
  const l = getLearningStrings(settings.language);
  const playback = useAudioPlayback();
  const [state, setState] = useState<"idle" | "loading" | "playing">("idle");
  const [error, setError] = useState<SpeechErrorCode | null>(null);

  // If something else stops the audio (e.g. RUKO), go back to idle.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mirrors the shared audio player
    if (!playback.playing) setState((s) => (s === "playing" ? "idle" : s));
  }, [playback.playing]);

  // Stop if the text changes (e.g. user moves to the next step).
  useEffect(() => () => stopAudio(), [text]);

  if (voiceMode !== "live") {
    // In demo mode, say once (not on every small button) that no audio exists.
    return voiceMode === "demo" && !compact && !iconOnly ? <span className="label-demo">{t.demoNoAudio}</span> : null;
  }

  async function onClick() {
    if (state === "playing") {
      stopAudio();
      setState("idle");
      return;
    }
    setError(null);
    setState("loading");
    try {
      // Shared path: sentence chunks, cached lesson audio first, and no provider
      // calls while voice is resting after a failure (graceful degradation).
      const done = speakText(text, settings.language);
      setState("playing");
      await done;
      setState("idle");
    } catch (err) {
      setState("idle");
      setError(err instanceof SpeechError ? err.code : "provider_error");
    }
  }

  if (iconOnly) {
    const name = state === "playing" ? l.stopListening : (label ?? l.listen);
    return (
      <button type="button" className={`speak-icon${state === "playing" ? " is-playing" : ""}`} data-speak onClick={onClick} disabled={state === "loading"} aria-label={name} title={name}>
        {state === "loading" ? <Loader2 size={22} className="spin" aria-hidden="true" /> : state === "playing" ? <Square size={18} fill="currentColor" aria-hidden="true" /> : <Volume2 size={24} aria-hidden="true" />}
      </button>
    );
  }

  return (
    <span className="listen">
      <button
        type="button"
        className={`btn ${state === "playing" ? "btn--danger" : "btn--secondary"}${compact ? " btn--sm" : ""}`}
        data-speak
        onClick={onClick}
        disabled={state === "loading"}
        aria-live="polite"
      >
        {state === "loading" ? (
          <Loader2 size={18} className="spin" aria-hidden="true" />
        ) : state === "playing" ? (
          <Square size={16} fill="currentColor" aria-hidden="true" />
        ) : (
          <Volume2 size={18} aria-hidden="true" />
        )}
        {state === "loading" ? l.loadingAudio : state === "playing" ? l.stopListening : (label ?? l.listen)}
      </button>
      {error && (
        <span className="error-text small" role="alert">
          <AlertCircle size={16} aria-hidden="true" /> {speechErrorMessage(error, t)}
        </span>
      )}
    </span>
  );
}
