"use client";

// Onboarding: 3 short screens, all narrated (Listen button; in live mode the
// next screen also speaks after your tap). Skippable at every step.
//  1. Choose language  2. What should I call you?  3. Samjho's promise + mic in one line.
// No microphone permission is requested here: it is only explained.

import { useEffect, useRef, useState } from "react";
import { htmlLang } from "@/i18n/languages";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Mic } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { useCompanion } from "../CompanionProvider";
import { ListenButton } from "../ListenButton";
import { PromiseCard } from "../companion/PromiseCard";
import { GrandmaGrandchildScene, JhulaScene } from "../scenes";
import { availableLanguages } from "@/i18n/languages";
import { getCompanionStrings } from "@/i18n/companion";
import { cleanName, MAX_NAME } from "@/lib/companion";
import { speakText } from "@/voice/speak";
import { stopAudio } from "@/lib/audioPlayer";

const STEPS = 3;

export function WelcomeScreen() {
  const { settings, setLanguage, voiceMode } = useSettings();
  const c = getCompanionStrings(settings.language);
  const { companion, setName, finishOnboarding } = useCompanion();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [name, setNameDraft] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const tapped = useRef(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- prefill once from device storage
    if (companion.name) setNameDraft(companion.name);
  }, [companion.name]);

  const narration =
    step === 1 ? `${c.obLangTitle}. ${c.obLangBody}` : step === 2 ? `${c.obNameTitle} ${c.obNameBody}` : `${c.promiseBody} ${c.obMicLine}`;

  // Move focus to the new heading and, after a tap (live mode), read the screen aloud.
  useEffect(() => {
    headingRef.current?.focus();
    if (!tapped.current || voiceMode !== "live") return;
    const ctrl = new AbortController();
    void speakText(narration, settings.language, ctrl.signal).catch(() => {});
    return () => {
      ctrl.abort();
      stopAudio();
    };
    // narrate when the step changes only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  function next() {
    tapped.current = true;
    setStep((s) => Math.min(STEPS, s + 1));
  }

  function finish() {
    if (name.trim()) setName(name);
    finishOnboarding();
    stopAudio();
    router.push("/");
  }

  const hasDigits = /[0-9૦-૯]/.test(name);

  return (
    <main className="page page--narrow welcome" data-testid="welcome" data-step={step}>
      <div className="welcome__top">
        <p className="welcome__step">{c.obStep(step, STEPS)}</p>
        <button type="button" className="btn btn--ghost" onClick={finish} data-testid="welcome-skip">
          {c.obSkip}
        </button>
      </div>

      {step === 1 && (
        <section className="welcome__panel" aria-labelledby="ob-title">
          <JhulaScene alt="" className="welcome__scene" />
          <h1 id="ob-title" ref={headingRef} tabIndex={-1}>{c.obLangTitle}</h1>
          <p className="welcome__body">{c.obLangBody}</p>
          <div className="welcome__langs" role="group" aria-labelledby="ob-title">
            {availableLanguages().map((l) => (
              <button
                key={l.code}
                type="button"
                className={`welcome__lang${settings.language === l.code ? " welcome__lang--on" : ""}`}
                aria-pressed={settings.language === l.code}
                onClick={() => {
                  setLanguage(l.code);
                  next();
                }}
                data-testid={`welcome-lang-${l.code}`}
                lang={htmlLang(l.code)}
              >
                <span>{l.nativeName}</span>
                {settings.language === l.code && <Check size={22} aria-hidden="true" />}
              </button>
            ))}
          </div>
          <ListenButton text={narration} />
        </section>
      )}

      {step === 2 && (
        <section className="welcome__panel" aria-labelledby="ob-title">
          <GrandmaGrandchildScene alt="" className="welcome__scene" />
          <h1 id="ob-title" ref={headingRef} tabIndex={-1}>{c.obNameTitle}</h1>
          <p className="welcome__body">{c.obNameBody}</p>
          <label htmlFor="ob-name" className="field-label">{c.obNameLabel}</label>
          <input
            id="ob-name"
            className="text-input"
            value={name}
            maxLength={MAX_NAME}
            autoComplete="nickname"
            placeholder={c.obNamePlaceholder}
            onChange={(e) => setNameDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && next()}
            aria-describedby={hasDigits ? "ob-name-warn" : undefined}
            data-testid="welcome-name"
          />
          {hasDigits && <p id="ob-name-warn" className="label-warning" role="alert">{c.obNameNoNumbers}</p>}
          <div className="welcome__actions">
            <ListenButton text={narration} compact />
            <button
              type="button"
              className="btn btn--primary btn--lg"
              onClick={() => {
                if (name.trim()) setName(cleanName(name));
                next();
              }}
              data-testid="welcome-next"
            >
              {c.obNext} <ArrowRight size={20} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="welcome__panel" aria-labelledby="ob-title">
          <h1 id="ob-title" ref={headingRef} tabIndex={-1}>{c.obPromiseTitle}</h1>
          <PromiseCard />
          <p className="welcome__mic"><Mic size={22} aria-hidden="true" /> {c.obMicLine}</p>
          <div className="welcome__actions">
            <ListenButton text={narration} compact />
            <button type="button" className="btn btn--primary btn--lg" onClick={finish} data-testid="welcome-start">
              {c.obStart} <ArrowRight size={20} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
