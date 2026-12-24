"use client";

// "True or false?" A quick, no-typing game built only from the lesson's own
// reviewed facts (true) and common myths (false), with the reason shown at once.

import { useMemo, useState } from "react";
import { CheckCircle2, CircleHelp, ThumbsDown, ThumbsUp } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { getPersonalStrings } from "@/i18n/personal";
import { htmlLang } from "@/i18n/languages";
import { SamjhoGuide } from "../guide/SamjhoGuide";
import styles from "./lesson.module.css";

export type TfCard = { statement: string; isTrue: boolean; reason: string };

/** Fact, myth, fact/myth: three cards, always the same order for a lesson. */
export function buildCards(facts: string[], myths: { myth: string; truth: string }[]): TfCard[] {
  const out: TfCard[] = [];
  if (facts[0]) out.push({ statement: facts[0], isTrue: true, reason: facts[0] });
  if (myths[0]) out.push({ statement: myths[0].myth, isTrue: false, reason: myths[0].truth });
  if (myths[1]) out.push({ statement: myths[1].myth, isTrue: false, reason: myths[1].truth });
  else if (facts[1]) out.push({ statement: facts[1], isTrue: true, reason: facts[1] });
  return out;
}

export function TrueFalse({ facts, myths }: { facts: string[]; myths: { myth: string; truth: string }[] }) {
  const { settings } = useSettings();
  const lang = settings.language;
  const p = getPersonalStrings(lang);
  const cards = useMemo(() => buildCards(facts, myths), [facts, myths]);
  const [answers, setAnswers] = useState<(boolean | null)[]>(() => cards.map(() => null));
  if (!cards.length) return null;
  const answered = answers.filter((a) => a !== null).length;
  const right = answers.filter((a, i) => a !== null && a === cards[i].isTrue).length;

  return (
    <section className={styles.game} aria-labelledby="tf-title" data-testid="true-false">
      <div className={styles.gameHead}>
        <span className={styles.gameIcon} aria-hidden="true"><CircleHelp size={24} /></span>
        <div>
          <h3 id="tf-title" className={styles.gameTitle}>{p.gameTitle}</h3>
          <p className={styles.gameHint}>{p.gameHint}</p>
        </div>
      </div>
      <ol className={styles.cards}>
        {cards.map((c, i) => {
          const a = answers[i];
          const correct = a !== null && a === c.isTrue;
          return (
            <li key={c.statement} className={`${styles.card}${a === null ? "" : correct ? ` ${styles.cardRight}` : ` ${styles.cardWrong}`}`} data-testid="tf-card">
              <p className={styles.statement} lang={htmlLang(lang)}>“{c.statement}”</p>
              {a === null ? (
                <div className={styles.tfButtons}>
                  <button type="button" className={`${styles.tfBtn} ${styles.tfTrue}`} onClick={() => setAnswers((s) => s.map((v, j) => (j === i ? true : v)))} data-testid="tf-true">
                    <ThumbsUp size={20} aria-hidden="true" /> {p.trueBtn}
                  </button>
                  <button type="button" className={`${styles.tfBtn} ${styles.tfFalse}`} onClick={() => setAnswers((s) => s.map((v, j) => (j === i ? false : v)))} data-testid="tf-false">
                    <ThumbsDown size={20} aria-hidden="true" /> {p.falseBtn}
                  </button>
                </div>
              ) : (
                <div className={styles.reveal} role="status">
                  <p className={styles.revealHead}>
                    {correct && <CheckCircle2 size={20} aria-hidden="true" />} {correct ? p.right : p.notQuite} {c.isTrue ? p.itIsTrue : p.itIsFalse}
                  </p>
                  {!c.isTrue && <p lang={htmlLang(lang)}>{c.reason}</p>}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {answered === cards.length && (
        <p className={styles.gameDone} role="status">
          <SamjhoGuide size={44} mood="proud" /> {p.gameDone(right, cards.length)}
        </p>
      )}
    </section>
  );
}
