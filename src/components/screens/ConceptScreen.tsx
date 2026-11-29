"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, Lightbulb, Loader2, Mic, MessageCircle, Play, ScrollText, Square, Users } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { ScreenHeader } from "../ui/ScreenHeader";
import { CONCEPT_ICONS } from "./LearnScreen";
import { getConcept, contentLanguage, type ConceptId } from "@/content/concepts";
import { HttpSpeechOutput } from "@/providers/browser/httpSpeech";
import { playAudio, stopAudio } from "@/lib/audioPlayer";
import { useAudioPlayback } from "@/hooks/useAudioPlayback";
import { SpeechError, speechErrorMessage, type SpeechErrorCode } from "@/lib/speechErrors";

const tts = new HttpSpeechOutput();

export function ConceptScreen({ conceptId }: { conceptId: ConceptId }) {
  const { t, settings, voiceMode } = useSettings();
  const concept = getConcept(conceptId)!;
  const lang = contentLanguage(settings.language);
  const text = concept.text[lang];
  const playback = useAudioPlayback();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<SpeechErrorCode | null>(null);

  async function listen() {
    setError(null);
    setLoading(true);
    try {
      const audio = await tts.speak(text.voiceAnswer, settings.language);
      setLoading(false);
      await playAudio(audio);
    } catch (err) {
      setLoading(false);
      setError(err instanceof SpeechError ? err.code : "provider_error");
    }
  }

  const steps = [
    { icon: <Lightbulb size={20} />, label: t.stepSimple },
    { icon: <Users size={20} />, label: t.stepAnalogy },
    { icon: <ScrollText size={20} />, label: t.stepStory },
    { icon: <MessageCircle size={20} />, label: t.stepTeachBack },
  ];

  return (
    <main className="page page--narrow">
      <ScreenHeader title={text.title} subtitle={text.summary} icon={CONCEPT_ICONS[concept.id]} backHref="/learn" />

      <section className="card answer-card">
        <p className="answer-card__text" lang={lang}>{text.voiceAnswer}</p>
        {voiceMode === "live" ? (
          <div className="row">
            {playback.playing ? (
              <button type="button" className="btn btn--danger" onClick={stopAudio}>
                <Square size={16} fill="currentColor" aria-hidden="true" />
                {t.stop}
              </button>
            ) : (
              <button type="button" className="btn btn--primary" onClick={listen} disabled={loading}>
                {loading ? <Loader2 size={18} className="spin" aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
                {t.replay}
              </button>
            )}
          </div>
        ) : (
          voiceMode === "demo" && <p className="label-demo">{t.demoNoAudio}</p>
        )}
        {error && (
          <p className="error-text">
            <AlertCircle size={18} aria-hidden="true" /> {speechErrorMessage(error, t)}
          </p>
        )}
      </section>

      <section className="card">
        <h2 className="card__title">{t.lessonPlanTitle}</h2>
        <ol className="stepper">
          {steps.map((s, i) => (
            <li key={i} className="stepper__item">
              <span className="stepper__icon">{s.icon}</span>
              <span>{s.label}</span>
            </li>
          ))}
        </ol>
        <p className="muted">{t.lessonComing}</p>
        <Link href="/talk" className="btn btn--secondary">
          <Mic size={18} aria-hidden="true" />
          {t.askAboutThis}
        </Link>
      </section>
    </main>
  );
}
