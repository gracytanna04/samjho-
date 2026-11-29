"use client";

// Speaks a piece of text with the server's text-to-speech (live mode only).
// The audio always matches the text passed in. In demo mode it says so.

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Loader2, Square, Volume2 } from "lucide-react";
import { useSettings } from "./SettingsProvider";
import { HttpSpeechOutput } from "@/providers/browser/httpSpeech";
import { playAudio, stopAudio } from "@/lib/audioPlayer";
import { useAudioPlayback } from "@/hooks/useAudioPlayback";
import { getLearningStrings } from "@/i18n/learning";
import { SpeechError, speechErrorMessage, type SpeechErrorCode } from "@/lib/speechErrors";

const tts = new HttpSpeechOutput();

export function ListenButton({ text, compact = false }: { text: string; compact?: boolean }) {
  const { t, settings, voiceMode } = useSettings();
  const l = getLearningStrings(settings.language);
  const playback = useAudioPlayback();
  const [state, setState] = useState<"idle" | "loading" | "playing">("idle");
  const [error, setError] = useState<SpeechErrorCode | null>(null);
  const cache = useRef<{ text: string; blob: Blob } | null>(null);

  // If something else stops the audio (e.g. RUKO), go back to idle.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mirrors the shared audio player
    if (!playback.playing) setState((s) => (s === "playing" ? "idle" : s));
  }, [playback.playing]);

  // Stop if the text changes (e.g. user moves to the next step).
  useEffect(() => () => stopAudio(), [text]);

  if (voiceMode !== "live") {
    // In demo mode, say once (not on every small button) that no audio exists.
    return voiceMode === "demo" && !compact ? <span className="label-demo">{t.demoNoAudio}</span> : null;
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
      const blob = cache.current?.text === text ? cache.current.blob : await tts.speak(text, settings.language);
      cache.current = { text, blob };
      setState("playing");
      await playAudio(blob);
      setState("idle");
    } catch (err) {
      setState("idle");
      setError(err instanceof SpeechError ? err.code : "provider_error");
    }
  }

  return (
    <span className="listen">
      <button
        type="button"
        className={`btn ${state === "playing" ? "btn--danger" : "btn--secondary"}${compact ? " btn--sm" : ""}`}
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
        {state === "loading" ? l.loadingAudio : state === "playing" ? l.stopListening : l.listen}
      </button>
      {error && (
        <span className="error-text small" role="alert">
          <AlertCircle size={16} aria-hidden="true" /> {speechErrorMessage(error, t)}
        </span>
      )}
    </span>
  );
}
