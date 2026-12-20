// Scam of the week: human-approved lessons only.
// A lesson is shown ONLY when it is approved, names its reviewer and approval
// date, and cites an https source. Drafts (including AI drafts) are never shown.

import data from "./weekly.json";

type Bi = { gu: string; en: string };
export type WeeklyLesson = {
  id: string;
  status: "draft" | "approved" | "rejected";
  draftedBy: string;
  draftedOn: string;
  approvedBy: string | null;
  approvedOn: string | null;
  source: { url: string; publisher: string; checkedFacts?: string };
  title: Bi;
  story: Bi;
  lesson: Bi;
  question: Bi & { options: (Bi & { correct: boolean })[] };
};

const isBi = (x: unknown): x is Bi =>
  typeof x === "object" && x !== null && typeof (x as Bi).gu === "string" && typeof (x as Bi).en === "string" && (x as Bi).gu.trim() !== "" && (x as Bi).en.trim() !== "";

/** True only for a complete, approved, sourced lesson. */
export function isPublishable(l: WeeklyLesson): boolean {
  return (
    l.status === "approved" &&
    typeof l.approvedBy === "string" && l.approvedBy.trim().length >= 2 &&
    typeof l.approvedOn === "string" && /^\d{4}-\d{2}-\d{2}$/.test(l.approvedOn) &&
    /^https:\/\/[^\s]+$/.test(l.source?.url ?? "") &&
    [l.title, l.story, l.lesson, l.question].every(isBi) &&
    l.question.options.length >= 2 && l.question.options.every(isBi) &&
    l.question.options.filter((o) => o.correct).length === 1
  );
}

export function allWeeklyLessons(): WeeklyLesson[] {
  return (data as { lessons: WeeklyLesson[] }).lessons;
}

/** The newest approved lesson, or null (the app then shows nothing). */
export function currentWeeklyLesson(lessons: WeeklyLesson[] = allWeeklyLessons()): WeeklyLesson | null {
  const ok = lessons.filter(isPublishable).sort((a, b) => (b.approvedOn ?? "").localeCompare(a.approvedOn ?? ""));
  return ok[0] ?? null;
}
