"use client";

// First open: pick a language in one tap (Gujarati, Hindi or English, each
// written in its own script), meet Samjho the little diya, hear its welcome,
// then one big round green mic. Browsers block sound before the first tap, so
// "Listen" is a big button (the audio is fetched in advance in live mode so it
// starts at once). Samjho says plainly that it is an AI helper, not a bank.
// Setting a name is optional and can be done later.

import Link from "next/link";
import { availableLanguages, htmlLang } from "@/i18n/languages";
import { getEasyStrings, LANGUAGE_PROMPT } from "@/i18n/easy";
import { SamjhoGuide } from "../guide/SamjhoGuide";
import { useEffect, useState } from "react";
import { Mic, Play, Square } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { useCompanion } from "../CompanionProvider";
import { getElderStrings } from "@/i18n/elder";
import { prefetchSpeech, speakText } from "@/voice/speak";
import { stopAudio } from "@/lib/audioPlayer";
import { feedbackTick } from "@/lib/feedback";

export function FirstHello() {
  const { settings, voiceMode, setLanguage, previewLangs } = useSettings();
  const e = getElderStrings(settings.language);
  const easy = getEasyStrings(settings.language);
  // Same rule as the header picker: a machine-translated language only once the server has its text.
  const langs = availableLanguages().filter((l) => !l.machine || previewLangs.includes(l.code));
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
      {langs.length > 1 && (
        <div className="hello-langs" role="group" aria-label={LANGUAGE_PROMPT}>
          <p className="hello-langs__prompt">{LANGUAGE_PROMPT}</p>
          <div className="hello-langs__row">
            {langs.map((l) => (
              <button
                key={l.code}
                type="button"
                className={`hello-lang${settings.language === l.code ? " hello-lang--on" : ""}`}
                aria-pressed={settings.language === l.code}
                lang={htmlLang(l.code)}
                onClick={() => {
                  stopAudio();
                  setPlaying(false);
                  void setLanguage(l.code);
                }}
                data-testid={`hello-lang-${l.code}`}
              >
                {l.nativeName}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="hello-who">
        <SamjhoGuide size={84} mood={playing ? "talking" : "happy"} className="hello-who__guide" />
        <div>
          <h1 id="hello-title">{e.helloTitle}</h1>
          <p className="hello-who__ai" data-testid="hello-ai">{easy.aiNotBank}</p>
        </div>
      </div>
      <button type="button" className="hello-listen" onClick={listen} aria-pressed={playing} data-testid="hello-listen">
        {playing ? <Square size={30} aria-hidden="true" /> : <Play size={34} aria-hidden="true" />}
        <span>{playing ? e.helloPlaying : e.helloListen}</span>
      </button>
      <Link
        href="/talk"
        className="hx-call__btn hello-mic"
        data-testid="hello-mic"
        onClick={() => {
          stopAudio();
          feedbackTick("start", settings.sounds);
          finishOnboarding();
        }}
      >
        <span className="hx-call__ring"><Mic size={44} aria-hidden="true" /></span>
        <span className="hx-call__label">{e.helloMicCta}</span>
      </Link>
      {/* Always on screen (no jump when the voice check finishes); reading is optional. */}
      <p className="hello-line" lang={htmlLang(settings.language)}>{e.helloLine}</p>
      {heard && voiceMode !== "live" && <p className="muted small">{e.helloDemoNote}</p>}
      <div className="hello-actions">
        <Link href="/welcome" className="btn btn--ghost" data-testid="hello-setup">{e.helloSetup}</Link>
        <button type="button" className="btn btn--ghost" onClick={() => { stopAudio(); finishOnboarding(); }} data-testid="hello-later">
          {e.helloLater}
        </button>
      </div>
    </section>
  );
}
