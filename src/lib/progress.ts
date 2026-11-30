// Learning memory, saved only on this device (localStorage, local-first).
//
// Version 2 stores, per concept: lesson status, which explanation levels were
// seen, which style helped, teach-back results, misunderstandings, and the
// revision schedule. Version 1 data is migrated automatically.
//
// If an account-backed server is added later, this whole object can be sent
// once (with the user's consent) and merged by `updatedAt`.

import { CONCEPTS, type ConceptId } from "@/content/concepts";
import type { KeyValueStorage } from "./settings";

export const PROGRESS_KEY = "samjho.progress.v2";
export const LEGACY_PROGRESS_KEY = "samjho.progress.v1";

/** Recall schedule in days: day 1, 3, 7, 21. */
export const REVIEW_INTERVAL_DAYS = [1, 3, 7, 21] as const;

/** Days (with decimals) since the concept was learned, or null. For on-device metrics. */
export function daysSinceLearned(progress: Progress, id: ConceptId, now: Date): number | null {
  const at = progress.concepts[id]?.learnedAt;
  return at ? (now.getTime() - new Date(at).getTime()) / 86_400_000 : null;
}
const DAY_MS = 24 * 60 * 60 * 1000;

export type ExplanationStyle = "simple" | "analogy" | "story" | "alternative";
export type Verdict = "understood" | "partial" | "not_yet";

export type ConceptProgress = {
  status: "in_progress" | "learned";
  startedAt: string;
  learnedAt?: string;
  levelsSeen: ExplanationStyle[];
  /** The explanation shown just before the user first understood. */
  helpfulStyle?: ExplanationStyle;
  teachBackAttempts: number;
  lastVerdict?: Verdict;
  /** Rubric points still missing in the latest answer. */
  missingPointIds: string[];
  /** Misconceptions seen at any time (ids only, never the user's words). */
  misconceptionIds: string[];
  intervalIndex: number;
  lastReviewAt?: string;
  nextReviewAt?: string;
  reviewHistory: { at: string; passed: boolean }[];
  updatedAt: string;
};

export type Progress = { version: 2; concepts: Partial<Record<ConceptId, ConceptProgress>> };

export const emptyProgress = (): Progress => ({ version: 2, concepts: {} });

const isDate = (v: unknown): v is string => typeof v === "string" && !Number.isNaN(Date.parse(v));
const STYLES: ExplanationStyle[] = ["simple", "analogy", "story", "alternative"];
const VERDICTS: Verdict[] = ["understood", "partial", "not_yet"];
const strList = (v: unknown, max = 20) =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.length < 64).slice(0, max) : [];

function parseEntry(raw: unknown): ConceptProgress | null {
  if (typeof raw !== "object" || raw === null) return null;
  const e = raw as Record<string, unknown>;
  if (!isDate(e.startedAt) || (e.status !== "learned" && e.status !== "in_progress")) return null;
  const idx = Number.isInteger(e.intervalIndex) ? (e.intervalIndex as number) : 0;
  if (idx < 0 || idx >= REVIEW_INTERVAL_DAYS.length) return null;
  if (e.status === "learned" && (!isDate(e.learnedAt) || !isDate(e.nextReviewAt))) return null;
  return {
    status: e.status,
    startedAt: e.startedAt,
    learnedAt: isDate(e.learnedAt) ? e.learnedAt : undefined,
    levelsSeen: strList(e.levelsSeen).filter((s): s is ExplanationStyle => STYLES.includes(s as ExplanationStyle)),
    helpfulStyle: STYLES.includes(e.helpfulStyle as ExplanationStyle) ? (e.helpfulStyle as ExplanationStyle) : undefined,
    teachBackAttempts: Number.isInteger(e.teachBackAttempts) ? Math.max(0, e.teachBackAttempts as number) : 0,
    lastVerdict: VERDICTS.includes(e.lastVerdict as Verdict) ? (e.lastVerdict as Verdict) : undefined,
    missingPointIds: strList(e.missingPointIds),
    misconceptionIds: strList(e.misconceptionIds),
    intervalIndex: idx,
    lastReviewAt: isDate(e.lastReviewAt) ? e.lastReviewAt : undefined,
    nextReviewAt: isDate(e.nextReviewAt) ? e.nextReviewAt : undefined,
    reviewHistory: Array.isArray(e.reviewHistory)
      ? (e.reviewHistory as unknown[])
          .filter((h): h is { at: string; passed: boolean } => {
            const r = h as Record<string, unknown>;
            return typeof h === "object" && h !== null && isDate(r.at) && typeof r.passed === "boolean";
          })
          .slice(-50)
      : [],
    updatedAt: isDate(e.updatedAt) ? e.updatedAt : e.startedAt,
  };
}

export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress();
  try {
    const data = JSON.parse(raw) as { concepts?: Record<string, unknown> };
    const out = emptyProgress();
    for (const c of CONCEPTS) {
      const entry = parseEntry(data?.concepts?.[c.id]);
      if (entry) out.concepts[c.id] = entry;
    }
    return out;
  } catch {
    return emptyProgress();
  }
}

/** Converts version 1 data ({learnedAt, nextReviewAt, intervalIndex}) to version 2. */
export function migrateV1(raw: string | null): Progress {
  const out = emptyProgress();
  if (!raw) return out;
  try {
    const data = JSON.parse(raw) as { concepts?: Record<string, Record<string, unknown>> };
    for (const c of CONCEPTS) {
      const e = data?.concepts?.[c.id];
      if (!e || !isDate(e.learnedAt) || !isDate(e.nextReviewAt)) continue;
      const idx = Number.isInteger(e.intervalIndex) ? Math.min(Math.max(e.intervalIndex as number, 0), 3) : 0;
      out.concepts[c.id] = {
        status: "learned",
        startedAt: e.learnedAt,
        learnedAt: e.learnedAt,
        levelsSeen: [],
        teachBackAttempts: 0,
        missingPointIds: [],
        misconceptionIds: [],
        intervalIndex: idx,
        nextReviewAt: e.nextReviewAt,
        reviewHistory: [],
        updatedAt: e.learnedAt,
      };
    }
  } catch {
    // ignore corrupted legacy data
  }
  return out;
}

export function loadProgress(storage: KeyValueStorage): Progress {
  try {
    const raw = storage.getItem(PROGRESS_KEY);
    if (raw) return parseProgress(raw);
    return migrateV1(storage.getItem(LEGACY_PROGRESS_KEY));
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(storage: KeyValueStorage, progress: Progress): void {
  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // The app keeps working; progress just isn't remembered.
  }
}

const addDays = (now: Date, days: number) => new Date(now.getTime() + days * DAY_MS).toISOString();

function base(progress: Progress, id: ConceptId, now: Date): ConceptProgress {
  return (
    progress.concepts[id] ?? {
      status: "in_progress",
      startedAt: now.toISOString(),
      levelsSeen: [],
      teachBackAttempts: 0,
      missingPointIds: [],
      misconceptionIds: [],
      intervalIndex: 0,
      reviewHistory: [],
      updatedAt: now.toISOString(),
    }
  );
}

function withConcept(progress: Progress, id: ConceptId, entry: ConceptProgress): Progress {
  return { ...progress, concepts: { ...progress.concepts, [id]: entry } };
}

/** Records that an explanation level was shown. */
export function recordLevelSeen(progress: Progress, id: ConceptId, style: ExplanationStyle, now: Date): Progress {
  const e = base(progress, id, now);
  const levelsSeen = e.levelsSeen.includes(style) ? e.levelsSeen : [...e.levelsSeen, style];
  return withConcept(progress, id, { ...e, levelsSeen, updatedAt: now.toISOString() });
}

/**
 * Records a teach-back result. The first "understood" marks the concept as
 * learned and schedules the first review for day 1.
 */
export function recordTeachBack(
  progress: Progress,
  id: ConceptId,
  result: { verdict: Verdict; missingPointIds: string[]; misconceptionIds: string[]; lastStyle?: ExplanationStyle },
  now: Date,
): Progress {
  const e = base(progress, id, now);
  const next: ConceptProgress = {
    ...e,
    teachBackAttempts: e.teachBackAttempts + 1,
    lastVerdict: result.verdict,
    missingPointIds: result.missingPointIds,
    misconceptionIds: Array.from(new Set([...e.misconceptionIds, ...result.misconceptionIds])),
    updatedAt: now.toISOString(),
  };
  if (result.verdict === "understood" && e.status !== "learned") {
    next.status = "learned";
    next.learnedAt = now.toISOString();
    next.helpfulStyle = result.lastStyle ?? e.helpfulStyle;
    next.intervalIndex = 0;
    next.nextReviewAt = addDays(now, REVIEW_INTERVAL_DAYS[0]);
  }
  return withConcept(progress, id, next);
}

/**
 * Did a recall answer pass? Only an "understood" grade with no unsafe statement and no
 * misconception counts. A failed, partial or unsafe answer never advances the interval.
 */
export function recallPassed(grade: { verdict: Verdict; misconceptions: unknown[]; unsafe?: boolean }): boolean {
  return grade.verdict === "understood" && !grade.unsafe && grade.misconceptions.length === 0;
}

/**
 * Records a revision (recall) attempt.
 * Pass: move to the next interval (1 → 3 → 7 → 21 days; stays at 21).
 * Fail: step back one interval and review again tomorrow.
 */
export function recordRecall(progress: Progress, id: ConceptId, passed: boolean, now: Date): Progress {
  const e = progress.concepts[id];
  if (!e || e.status !== "learned") return progress;
  const last = REVIEW_INTERVAL_DAYS.length - 1;
  const intervalIndex = passed ? Math.min(e.intervalIndex + 1, last) : Math.max(e.intervalIndex - 1, 0);
  const nextReviewAt = passed ? addDays(now, REVIEW_INTERVAL_DAYS[intervalIndex]) : addDays(now, 1);
  return withConcept(progress, id, {
    ...e,
    intervalIndex,
    lastReviewAt: now.toISOString(),
    nextReviewAt,
    reviewHistory: [...e.reviewHistory, { at: now.toISOString(), passed }].slice(-50),
    updatedAt: now.toISOString(),
  });
}

export type ProgressSummary = {
  learned: number;
  inProgress: number;
  due: number;
  total: number;
  dueIds: ConceptId[];
  upcomingIds: ConceptId[];
  inProgressIds: ConceptId[];
};

export function summariseProgress(progress: Progress, now: Date): ProgressSummary {
  const dueIds: ConceptId[] = [];
  const upcomingIds: ConceptId[] = [];
  const inProgressIds: ConceptId[] = [];
  for (const c of CONCEPTS) {
    const e = progress.concepts[c.id];
    if (!e) continue;
    if (e.status !== "learned") {
      inProgressIds.push(c.id);
      continue;
    }
    if (e.nextReviewAt && Date.parse(e.nextReviewAt) <= now.getTime()) dueIds.push(c.id);
    else upcomingIds.push(c.id);
  }
  return {
    learned: dueIds.length + upcomingIds.length,
    inProgress: inProgressIds.length,
    due: dueIds.length,
    total: CONCEPTS.length,
    dueIds,
    upcomingIds,
    inProgressIds,
  };
}
