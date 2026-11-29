// Learning progress, saved only on this device.
// Lessons don't write progress yet (that comes with the learning engine), so
// for now this mostly reads and summarises. The home screen only ever shows
// what is genuinely saved here: no invented numbers or streaks.

import { CONCEPTS, type ConceptId } from "@/content/concepts";
import type { KeyValueStorage } from "./settings";

export const PROGRESS_KEY = "samjho.progress.v1";

/** Recall schedule in days: day 1, 3, 7, 21. */
export const REVIEW_INTERVAL_DAYS = [1, 3, 7, 21] as const;

export type ConceptProgress = {
  learnedAt: string; // ISO date
  nextReviewAt: string; // ISO date
  intervalIndex: number; // position in REVIEW_INTERVAL_DAYS
};

export type Progress = { concepts: Partial<Record<ConceptId, ConceptProgress>> };

export const EMPTY_PROGRESS: Progress = { concepts: {} };

function isValidDate(value: unknown): value is string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

export function parseProgress(raw: string | null): Progress {
  if (!raw) return { concepts: {} };
  try {
    const data = JSON.parse(raw) as { concepts?: Record<string, unknown> };
    const concepts: Progress["concepts"] = {};
    for (const concept of CONCEPTS) {
      const entry = data?.concepts?.[concept.id] as Record<string, unknown> | undefined;
      if (
        entry &&
        isValidDate(entry.learnedAt) &&
        isValidDate(entry.nextReviewAt) &&
        Number.isInteger(entry.intervalIndex) &&
        (entry.intervalIndex as number) >= 0 &&
        (entry.intervalIndex as number) < REVIEW_INTERVAL_DAYS.length
      ) {
        concepts[concept.id] = {
          learnedAt: entry.learnedAt,
          nextReviewAt: entry.nextReviewAt,
          intervalIndex: entry.intervalIndex as number,
        };
      }
    }
    return { concepts };
  } catch {
    return { concepts: {} };
  }
}

export function loadProgress(storage: KeyValueStorage): Progress {
  try {
    return parseProgress(storage.getItem(PROGRESS_KEY));
  } catch {
    return { concepts: {} };
  }
}

export type ProgressSummary = {
  learned: number;
  due: number;
  total: number;
  dueIds: ConceptId[];
  upcomingIds: ConceptId[];
};

export function summariseProgress(progress: Progress, now: Date): ProgressSummary {
  const dueIds: ConceptId[] = [];
  const upcomingIds: ConceptId[] = [];
  for (const concept of CONCEPTS) {
    const entry = progress.concepts[concept.id];
    if (!entry) continue;
    if (Date.parse(entry.nextReviewAt) <= now.getTime()) dueIds.push(concept.id);
    else upcomingIds.push(concept.id);
  }
  return {
    learned: dueIds.length + upcomingIds.length,
    due: dueIds.length,
    total: CONCEPTS.length,
    dueIds,
    upcomingIds,
  };
}
