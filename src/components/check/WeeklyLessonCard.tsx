"use client";

// "Scam of the week": shows the newest HUMAN-APPROVED lesson only (src/content/weekly.ts).
// Renders nothing when no lesson is approved.

import { useState } from "react";
import { Newspaper } from "lucide-react";
import { currentWeeklyLesson } from "@/content/weekly";
import { getScanStrings } from "@/i18n/scan";
import type { LanguageCode } from "@/i18n/languages";
import { ListenButton } from "../ListenButton";
import styles from "./check.module.css";

export function WeeklyLessonCard({ lang }: { lang: LanguageCode }) {
  const lesson = currentWeeklyLesson();
  const [picked, setPicked] = useState<number | null>(null);
  if (!lesson) return null;
  const s = getScanStrings(lang).weekly;
  const k = lang === "gu" ? "gu" : "en";
  const correct = picked !== null && lesson.question.options[picked]?.correct;
  return (
    <section className={styles.scanCard} aria-labelledby="weekly-title" data-testid="weekly-lesson">
      <div className={styles.scanHead}>
        <span className={styles.scanIcon} aria-hidden="true"><Newspaper size={26} /></span>
        <div className={styles.scanTitleBox}>
          <p className={styles.privacy}>{s.title}</p>
          <h2 id="weekly-title" className={styles.scanTitle}>{lesson.title[k]}</h2>
        </div>
        <ListenButton text={`${lesson.title[k]}. ${lesson.story[k]} ${lesson.lesson[k]}`} iconOnly />
      </div>
      <p>{lesson.story[k]}</p>
      <p><strong>{lesson.lesson[k]}</strong></p>
      <fieldset className={styles.familyBox}>
        <legend className={styles.sectionTitle}>{lesson.question[k]}</legend>
        {lesson.question.options.map((o, i) => (
          <button key={o.en} type="button" className={`${styles.bigBtn} ${styles.bigBtnGhost}`} aria-pressed={picked === i} onClick={() => setPicked(i)}>
            {o[k]}
          </button>
        ))}
      </fieldset>
      {picked !== null && <p role="status" className={correct ? styles.metaLine : styles.scanError}>{correct ? s.right : s.wrong}</p>}
      <p className={styles.privacy}>
        {s.source}: <a href={lesson.source.url} target="_blank" rel="noopener noreferrer">{lesson.source.publisher}</a> · {s.reviewed}: {lesson.approvedBy}
      </p>
    </section>
  );
}
