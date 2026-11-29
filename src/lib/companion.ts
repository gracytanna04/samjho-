// The "daily companion" memory, saved only on this device (localStorage).
//
// What it keeps: the name the person wants to be called, whether onboarding
// was finished or skipped, which calendar days they learned something, when
// they last opened the app, the (opt-in) reminder choice, which Scam of the
// week stories they finished, and whether the family voice note was played.
//
// RULES (from the product brief, enforced here and in tests):
//  - Never store OTP, UPI PIN, CVV, passwords or card numbers. The only free
//    text is the display name, which is length-limited and cleaned.
//  - No guilt streaks: learning days are COUNTED, never reset. Missing a day
//    removes nothing. There is no "streak" anywhere in this file on purpose.
//  - Reminders are OFF by default and only turn on when the person asks.

import { redactSecrets } from "./redact";
import type { KeyValueStorage } from "./settings";

export const COMPANION_KEY = "samjho.companion.v1";
export const MAX_NAME = 30;
/** Keep at most ~13 months of learning days (enough for "this month" and a year view). */
const MAX_DAYS = 400;
const DAY_MS = 24 * 60 * 60 * 1000;
/** Away this many days or more → a warm "welcome back" (never "you missed N days"). */
export const WELCOME_BACK_DAYS = 3;

export type ReminderSlot = "morning" | "lunch" | "evening";
export const REMINDER_SLOTS: ReminderSlot[] = ["morning", "lunch", "evening"];
/** Local hour windows [start, end) in which a reminder may be shown. */
export const REMINDER_WINDOWS: Record<ReminderSlot, [number, number]> = {
  morning: [8, 11], // after morning puja
  lunch: [13, 16], // after lunch
  evening: [18, 21], // evening
};

export type Companion = {
  name: string;
  onboarded: boolean;
  /** Local calendar days (YYYY-MM-DD) on which the person learned something. */
  learningDays: string[];
  /** ISO time of the previous visit to Home. */
  lastVisitAt?: string;
  reminder: { enabled: boolean; slot: ReminderSlot };
  /** Scam of the week stories finished (ids). */
  storiesDone: string[];
  /** The family encouragement note (if any) was already played on Home. */
  familyNotePlayed: boolean;
};

export const DEFAULT_COMPANION: Companion = {
  name: "",
  onboarded: false,
  learningDays: [],
  reminder: { enabled: false, slot: "morning" },
  storiesDone: [],
  familyNotePlayed: false,
};

const fresh = (): Companion => ({
  ...DEFAULT_COMPANION,
  learningDays: [],
  storiesDone: [],
  reminder: { ...DEFAULT_COMPANION.reminder },
});

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const isDate = (v: unknown): v is string => typeof v === "string" && !Number.isNaN(Date.parse(v));

/** Clean a display name: trim, cap length, drop anything that looks like a secret number. */
export function cleanName(raw: string): string {
  const trimmed = raw.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, MAX_NAME);
  // A name never needs digits; this also guarantees no OTP/PIN can hide in it.
  return redactSecrets(trimmed).text.replace(/[0-9૦-૯•*]/g, "").trim();
}

export function parseCompanion(raw: string | null): Companion {
  if (!raw) return fresh();
  try {
    const d = JSON.parse(raw) as Record<string, unknown>;
    if (typeof d !== "object" || d === null) return fresh();
    const r = (d.reminder ?? {}) as Record<string, unknown>;
    const days = Array.isArray(d.learningDays)
      ? [...new Set((d.learningDays as unknown[]).filter((x): x is string => typeof x === "string" && DAY_RE.test(x)))]
          .sort()
          .slice(-MAX_DAYS)
      : [];
    return {
      name: typeof d.name === "string" ? cleanName(d.name) : "",
      onboarded: d.onboarded === true,
      learningDays: days,
      lastVisitAt: isDate(d.lastVisitAt) ? d.lastVisitAt : undefined,
      reminder: {
        // Off unless explicitly true: a corrupted value can never switch reminders on.
        enabled: r.enabled === true,
        slot: REMINDER_SLOTS.includes(r.slot as ReminderSlot) ? (r.slot as ReminderSlot) : "morning",
      },
      storiesDone: Array.isArray(d.storiesDone)
        ? (d.storiesDone as unknown[]).filter((x): x is string => typeof x === "string" && x.length < 64).slice(-100)
        : [],
      familyNotePlayed: d.familyNotePlayed === true,
    };
  } catch {
    return fresh();
  }
}

export function loadCompanion(storage: KeyValueStorage): Companion {
  try {
    return parseCompanion(storage.getItem(COMPANION_KEY));
  } catch {
    return fresh();
  }
}

export function saveCompanion(storage: KeyValueStorage, c: Companion): void {
  try {
    storage.setItem(COMPANION_KEY, JSON.stringify(c));
  } catch {
    // not fatal: the app still works, it just won't remember
  }
}

/** Local calendar day, e.g. "2026-11-29". */
export function dayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Add today to the learning days. Adding the same day twice changes nothing. */
export function recordLearningDay(c: Companion, now: Date): Companion {
  const today = dayKey(now);
  if (c.learningDays.includes(today)) return c;
  return { ...c, learningDays: [...c.learningDays, today].sort().slice(-MAX_DAYS) };
}

/** "Days you learned this month": a count, never a streak. */
export function daysLearnedThisMonth(c: Companion, now: Date): number {
  const prefix = dayKey(now).slice(0, 7);
  return c.learningDays.filter((d) => d.startsWith(prefix)).length;
}

export function learnedToday(c: Companion, now: Date): boolean {
  return c.learningDays.includes(dayKey(now));
}

/**
 * Leaves on the tulsi plant: one per learning day, ever. The plant only grows;
 * it never loses leaves and never wilts. Drawn up to a visual cap.
 */
export const PLANT_MAX_LEAVES = 24;
export function plantLeaves(c: Companion): number {
  return Math.min(PLANT_MAX_LEAVES, c.learningDays.length);
}

/** Whole days since the previous visit, or null on a first visit. */
export function daysAway(c: Companion, now: Date): number | null {
  if (!c.lastVisitAt) return null;
  const diff = now.getTime() - Date.parse(c.lastVisitAt);
  return diff <= 0 ? 0 : Math.floor(diff / DAY_MS);
}

export function isReturningAfterBreak(c: Companion, now: Date): boolean {
  const away = daysAway(c, now);
  return away !== null && away >= WELCOME_BACK_DAYS;
}

export type GreetingSlot = "morning" | "day" | "evening";
/** સુપ્રભાત before noon, શુભ સાંજ from 5 pm, નમસ્તે otherwise. */
export function greetingSlot(now: Date): GreetingSlot {
  const h = now.getHours();
  if (h >= 4 && h < 12) return "morning";
  if (h >= 17 || h < 4) return "evening";
  return "day";
}

/** Should a reminder show now? Only when switched on, inside the chosen window, and not learned today. */
export function reminderDue(c: Companion, now: Date): boolean {
  if (!c.reminder.enabled) return false;
  const [start, end] = REMINDER_WINDOWS[c.reminder.slot];
  const h = now.getHours();
  return h >= start && h < end && !learnedToday(c, now);
}
