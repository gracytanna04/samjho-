"use client";

// The participant's side of a guided study session (?study=1):
//  - a consent screen, read aloud with one tap, before any task (no name, no signature, no audio);
//  - the 5-question smiley survey, one question at a time, each read aloud.
// Answers stay in this phone's study log until the researcher exports the CSV.

import { useState } from "react";
import { ListenButton } from "./ListenButton";
import { useSettings } from "./SettingsProvider";
import { getStudyStrings } from "@/i18n/study";
import { htmlLang } from "@/i18n/languages";
import { SUS_QUESTIONS } from "@/lib/study";
import styles from "./StudyPanel.module.css";

const FACES = ["😟", "🙁", "😐", "🙂", "😀"];

export function StudyConsent({ onAgree, onDecline }: { onAgree: (c: { quotes: boolean; nextDay: boolean }) => void; onDecline: () => void }) {
  const { settings } = useSettings();
  const s = getStudyStrings(settings.language);
  const [quotes, setQuotes] = useState(false);
  const [nextDay, setNextDay] = useState(false);
  const spoken = [...s.consentLines, s.consentQuotes, s.consentNextDay].join(" ");

  const yesNo = (label: string, value: boolean, set: (v: boolean) => void, id: string) => (
    <div className={styles.ask} role="group" aria-label={label}>
      <p>{label}</p>
      <div className={styles.yesNo}>
        <button type="button" className={styles.choice} aria-pressed={value} onClick={() => set(true)} data-testid={`${id}-yes`}>{s.yes}</button>
        <button type="button" className={styles.choice} aria-pressed={!value} onClick={() => set(false)} data-testid={`${id}-no`}>{s.no}</button>
      </div>
    </div>
  );

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-labelledby="study-consent-title" lang={htmlLang(settings.language)} data-testid="study-consent">
      <div className={styles.sheet}>
        <div className={styles.sheetHead}>
          <h2 id="study-consent-title">{s.consentTitle}</h2>
          <ListenButton text={spoken} iconOnly label={s.consentTitle} />
        </div>
        <ul className={styles.lines}>
          {s.consentLines.map((l) => <li key={l}>{l}</li>)}
        </ul>
        {yesNo(s.consentQuotes, quotes, setQuotes, "study-quotes")}
        {yesNo(s.consentNextDay, nextDay, setNextDay, "study-nextday")}
        <button type="button" className={`btn btn--primary ${styles.full}`} onClick={() => onAgree({ quotes, nextDay })} data-testid="study-agree">{s.agree}</button>
        <button type="button" className={styles.quiet} onClick={onDecline} data-testid="study-decline">{s.decline}</button>
      </div>
    </div>
  );
}

export function StudySurvey({ onDone, onClose }: { onDone: (answers: number[]) => void; onClose: () => void }) {
  const { settings } = useSettings();
  const s = getStudyStrings(settings.language);
  const [answers, setAnswers] = useState<number[]>([]);
  const i = answers.length;
  const finished = i >= SUS_QUESTIONS;

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-labelledby="study-survey-title" lang={htmlLang(settings.language)} data-testid="study-survey">
      <div className={styles.sheet}>
        {finished ? (
          <>
            <h2 id="study-survey-title" className={styles.thanks}>{s.thanks}</h2>
            <ListenButton text={s.thanks} iconOnly label={s.thanks} />
            <button type="button" className={`btn btn--primary ${styles.full}`} onClick={onClose} data-testid="study-survey-close">OK</button>
          </>
        ) : (
          <>
            <p className={styles.progress}>{s.questionOf(i + 1, SUS_QUESTIONS)}</p>
            <div className={styles.sheetHead}>
              <h2 id="study-survey-title">{s.questions[i]}</h2>
              <ListenButton key={i} text={s.questions[i]} iconOnly label={s.questions[i]} />
            </div>
            <div className={styles.faces}>
              {FACES.map((f, k) => (
                <button
                  key={f}
                  type="button"
                  className={styles.face}
                  aria-label={s.faces[k]}
                  data-testid={`study-face-${k + 1}`}
                  onClick={() => {
                    const next = [...answers, k + 1];
                    setAnswers(next);
                    if (next.length === SUS_QUESTIONS) onDone(next);
                  }}
                >
                  <span aria-hidden="true">{f}</span>
                  <span className={styles.faceWord}>{s.faces[k]}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
