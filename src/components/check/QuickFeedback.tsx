"use client";

// Voluntary "Was this helpful?" after a check. Yes/no answers only, saved on
// this device (src/lib/quickFeedback.ts). Never the message, never sent anywhere.

import { useState } from "react";
import type { ScanStrings } from "@/i18n/scan";
import { recordFeedback, FEEDBACK_QUESTIONS, type FeedbackQuestion } from "@/lib/quickFeedback";
import type { Verdict } from "@/engine/hybrid";
import styles from "./check.module.css";

export function QuickFeedback({ s, verdict }: { s: ScanStrings; verdict: Verdict }) {
  const [answers, setAnswers] = useState<Partial<Record<FeedbackQuestion, boolean>>>({});
  const done = FEEDBACK_QUESTIONS.every((q) => q in answers);
  function answer(q: FeedbackQuestion, v: boolean) {
    const next = { ...answers, [q]: v };
    setAnswers(next);
    if (FEEDBACK_QUESTIONS.every((x) => x in next)) recordFeedback(window.localStorage, verdict, next as Record<FeedbackQuestion, boolean>);
  }
  return (
    <details className={`disclosure ${styles.feedback}`} data-testid="quick-feedback">
      <summary><span>{s.feedback.title}</span></summary>
      {done ? (
        <p className={styles.privacy} role="status">{s.feedback.thanks}</p>
      ) : (
        <ul className={styles.feedbackList}>
          {FEEDBACK_QUESTIONS.map((q) => (
            <li key={q}>
              <span>{s.feedback[q]}</span>
              <span className={styles.yesNo}>
                <button type="button" aria-pressed={answers[q] === true} onClick={() => answer(q, true)}>{s.feedback.yes}</button>
                <button type="button" aria-pressed={answers[q] === false} onClick={() => answer(q, false)}>{s.feedback.no}</button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className={styles.privacy}>{s.feedback.privacy}</p>
    </details>
  );
}
