"use client";

// First open: Samjho speaks its welcome line in Gujarati within one tap, then
// one giant mic. Browsers block sound before the first tap, so the first thing
// on screen is a huge "Listen" button (the audio is fetched in advance in live
// mode so it starts at once). Setting a name and language is optional and can
// be done later, also by voice.

import Link from "next/link";
import { htmlLang } from "@/i18n/languages";
import { useEffect, useState } from "react";
import { Mic, Play, Square } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { useCompanion } from "../CompanionProvider";
import { getElderStrings } from "@/i18n/elder";
import { prefetchSpeech, speakText } from "@/voice/speak";
import { stopAudio } from "@/lib/audioPlayer";
import { feedbackTick } from "@/lib/feedback";

export function FirstHello() {
  const { settings, voiceMode } = useSettings();
  const e = getElderStrings(settings.language);
  const { finishOnboarding } = useCompanion();
  const [playing, setPlaying] = useState(false);
  const [heard, setHeard] = useState(false);

  // Fetch the welcome audio in the background so the first tap plays instantly.
  useEffect(() => {
    if (voiceMode === "live") void prefetchSpeech(e.helloLine, settings.language);
  }, [voiceMode, e.helloLine, settings.language]);

  async function listen() {
    if (playing) {
      stopAudio();
      setPlaying(false);
      return;
    }
    setHeard(true);
    if (voiceMode !== "live") return;
    setPlaying(true);
    try {
      await speakText(e.helloLine, settings.language);
    } catch {
      // Voice unavailable: the line is on screen.
    } finally {
      setPlaying(false);
    }
  }

  return (
    <section className="hello-card" aria-labelledby="hello-title" data-testid="first-hello">
      <h1 id="hello-title">{e.helloTitle}</h1>
      <button type="button" className="hello-listen" onClick={listen} aria-pressed={playing} data-testid="hello-listen">
        {playing ? <Square size={30} aria-hidden="true" /> : <Play size={34} aria-hidden="true" />}
        <span>{playing ? e.helloPlaying : e.helloListen}</span>
      </button>
      {/* Always on screen (no jump when the voice check finishes); reading is optional. */}
      <p className="hello-line" lang={htmlLang(settings.language)}>{e.helloLine}</p>
      {heard && voiceMode !== "live" && <p className="muted small">{e.helloDemoNote}</p>}
      <Link
        href="/talk"
        className="home-mic"
        data-testid="hello-mic"
        onClick={() => {
          stopAudio();
          feedbackTick("start", settings.sounds);
          finishOnboarding();
        }}
      >
        <span className="home-mic__button"><Mic size={52} aria-hidden="true" /></span>
        <span className="home-mic__label">{e.helloMicCta}</span>
      </Link>
      <div className="hello-actions">
        <Link href="/welcome" className="btn btn--ghost" data-testid="hello-setup">{e.helloSetup}</Link>
        <button type="button" className="btn btn--ghost" onClick={() => { stopAudio(); finishOnboarding(); }} data-testid="hello-later">
          {e.helloLater}
        </button>
      </div>
    </section>
  );
}
