"use client";

// RUKO safety screen: calm, immediate guidance after the global RUKO press.
// Audio is never started automatically; the person can choose "Read aloud"
// (live mode only). Samjho does not report, verify callers or reverse money.

import { htmlLang } from "@/i18n/languages";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Ban, Globe, Hand, Home, Landmark, Link2Off, Loader2, Phone, PhoneOff, ShieldCheck, Square, Users, Volume2, Info } from "lucide-react";
import { getElderStrings } from "@/i18n/elder";
import { useSettings } from "../SettingsProvider";
import { SafetyArt } from "../illustrations";
import { SAFETY_STRINGS, type SafetyLang } from "@/i18n/safety";
import { speakText } from "@/voice/speak";
import { stopAudio } from "@/lib/audioPlayer";
import { useAudioPlayback } from "@/hooks/useAudioPlayback";
import { SpeechError, speechErrorMessage, type SpeechErrorCode } from "@/lib/speechErrors";
import styles from "./RukoScreen.module.css";
import { SourcesList } from "../companion/SourcesList";
import { stepSources } from "@/content/sources";

export function RukoScreen() {
  const { t, settings, voiceMode } = useSettings();
  const lang: SafetyLang = settings.language;
  const s = SAFETY_STRINGS[lang];
  const e = getElderStrings(lang);
  const playback = useAudioPlayback();
  const [error, setError] = useState<SpeechErrorCode | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    titleRef.current?.focus();
    return () => {
      abortRef.current?.abort();
      stopAudio();
    };
  }, []);

  const steps = [
    { icon: <Ban size={24} />, text: s.steps.no_secrets, short: s.stepsShort.no_secrets },
    { icon: <Hand size={24} />, text: s.steps.no_approve, short: s.stepsShort.no_approve },
    { icon: <PhoneOff size={24} />, text: s.steps.hang_up, short: s.stepsShort.hang_up },
    { icon: <Link2Off size={24} />, text: s.steps.no_links_apps, short: s.stepsShort.no_links_apps },
    { icon: <ShieldCheck size={24} />, text: s.steps.call_bank, short: s.stepsShort.call_bank },
  ];

  const speaking = playback.state !== "idle";

  async function readAloud() {
    if (speaking) {
      abortRef.current?.abort();
      stopAudio();
      return;
    }
    setError(null);
    const controller = new AbortController();
    abortRef.current = controller;
    const text = [
      s.rukoScreenTitle,
      s.rukoScreenIntro,
      ...steps.map((st, i) => `${i + 1}. ${st.text}`),
      s.spokenReporting,
    ].join(" ");
    try {
      await speakText(text, settings.language, controller.signal);
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError")) {
        setError(err instanceof SpeechError ? err.code : "provider_error");
      }
    }
  }

  return (
    <div className="safety-zone safety-zone--alert" data-testid="safety-zone">
    <main className="page page--narrow" lang={htmlLang(lang)}>
      <section className={styles.hero} aria-labelledby="ruko-title">
        <SafetyArt className={styles.art} />
        <div>
          <h1 id="ruko-title" ref={titleRef} tabIndex={-1} className={styles.title}>{s.rukoScreenTitle}</h1>
          <p className={styles.intro}>{s.rukoScreenIntro}</p>
        </div>
        <div className={styles.heroActions}>
          {voiceMode === "live" ? (
            <button type="button" className={styles.readBtn} data-speak-page onClick={readAloud} aria-pressed={speaking}>
              {playback.state === "buffering" ? (
                <Loader2 size={20} className="spin" aria-hidden="true" />
              ) : speaking ? (
                <Square size={18} fill="currentColor" aria-hidden="true" />
              ) : (
                <Volume2 size={20} aria-hidden="true" />
              )}
              {speaking ? s.stopReading : s.readAloud}
            </button>
          ) : voiceMode === "demo" ? (
            <p className={styles.demoNote}>{t.demoNoAudio}</p>
          ) : null}
          {error && <p className={styles.demoNote} role="alert">{speechErrorMessage(error, t)}</p>}
        </div>
      </section>

      <section className={styles.card} aria-labelledby="ruko-steps">
        <h2 id="ruko-steps" className="sr-only">{s.rukoStepsTitle}</h2>
        <ol className={styles.steps}>
          {steps.map((st, i) => (
            <li key={st.text}>
              <span className={styles.num} aria-hidden="true">{i + 1}</span>
              <span className={styles.stepIcon} aria-hidden="true">{st.icon}</span>
              {/* icon + ≤ 6 words on screen; "Read aloud" and screen readers give the full sentence */}
              <span className={styles.stepText} aria-hidden="true">{st.short}</span>
              <span className="sr-only">{st.text}</span>
            </li>
          ))}
        </ol>
        {/* One tap to the numbers the person saved themselves. Samjho never dials by itself. */}
        <div className={styles.calls}>
          {settings.bankPhone ? (
            <a href={`tel:${settings.bankPhone}`} className={styles.callBtn} data-testid="ruko-call-bank">
              <Landmark size={22} aria-hidden="true" /> {e.callBank}
            </a>
          ) : (
            <Link href="/settings#comfort" className={styles.callAdd} data-testid="ruko-add-bank">
              <Landmark size={22} aria-hidden="true" /> {e.addBank}
            </Link>
          )}
          {settings.familyPhone ? (
            <a href={`tel:${settings.familyPhone}`} className={styles.callBtn} data-testid="ruko-call-family">
              <Users size={22} aria-hidden="true" /> {e.lostCallFamily(settings.familyName || e.familyWord)}
            </a>
          ) : (
            <Link href="/settings#comfort" className={styles.callAdd} data-testid="ruko-add-family">
              <Users size={22} aria-hidden="true" /> {e.addFamily}
            </Link>
          )}
        </div>
        <SourcesList sources={stepSources(["no_secrets", "no_approve", "hang_up", "no_links_apps", "call_bank"])} />
      </section>

      <section className={styles.report} aria-labelledby="ruko-report">
        <h2 id="ruko-report" className={styles.sectionTitle}>{s.reportTitle}</h2>
        <p>{s.rukoReportBody}</p>
        <a href="tel:1930" className={styles.reportLink}>
          <Phone size={22} aria-hidden="true" />
          <span>{s.report1930}</span>
        </a>
        <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className={styles.reportLink}>
          <Globe size={22} aria-hidden="true" />
          <span>{s.reportPortal}</span>
        </a>
      </section>

      <p className={styles.limits}>
        <Info size={18} aria-hidden="true" />
        <span>{s.rukoLimits}</span>
      </p>

      <div className={styles.nav}>
        <Link href="/check" className={styles.primary}>
          <ShieldCheck size={20} aria-hidden="true" />
          {s.checkSituation}
        </Link>
        <Link href="/" className={styles.secondary}>
          <Home size={20} aria-hidden="true" />
          {s.backHome}
        </Link>
      </div>
    </main>
    </div>
  );
}
