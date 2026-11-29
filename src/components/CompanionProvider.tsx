"use client";

// Shares the daily-companion memory (name, learning days, reminder choice,
// welcome back) with every screen. Saved on this device only.

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useLearning } from "./LearningProvider";
import {
  DEFAULT_COMPANION,
  cleanName,
  daysAway,
  loadCompanion,
  recordLearningDay,
  saveCompanion,
  WELCOME_BACK_DAYS,
  type Companion,
  type ReminderSlot,
} from "@/lib/companion";
import { readWorkerReminder, syncReminderToWorker } from "@/lib/reminders";

type CompanionContextValue = {
  companion: Companion;
  loaded: boolean;
  /** Days away when the app was opened this time (null on a first visit). */
  awayAtOpen: number | null;
  welcomeBack: boolean;
  dismissWelcomeBack: () => void;
  setName: (name: string) => void;
  finishOnboarding: () => void;
  markLearningDay: () => void;
  setReminder: (enabled: boolean, slot?: ReminderSlot) => void;
  markStoryDone: (id: string) => void;
  setFamilyNotePlayed: (played: boolean) => void;
  reset: () => void;
};

const CompanionContext = createContext<CompanionContextValue | null>(null);

export function CompanionProvider({ children }: { children: ReactNode }) {
  const { now, loaded: learningLoaded } = useLearning();
  const [companion, setCompanion] = useState<Companion>(DEFAULT_COMPANION);
  const [loaded, setLoaded] = useState(false);
  const [awayAtOpen, setAwayAtOpen] = useState<number | null>(null);
  const [welcomeDismissed, setWelcomeDismissed] = useState(false);
  const opened = useRef(false);

  // Load once the learning clock is ready (it honours the dev test clock).
  useEffect(() => {
    if (!learningLoaded || opened.current) return;
    opened.current = true;
    const stored = loadCompanion(window.localStorage);
    const at = now();
    // one-time load from device storage
    setAwayAtOpen(daysAway(stored, at));
    const next = { ...stored, lastVisitAt: at.toISOString() };
    saveCompanion(window.localStorage, next);
    setCompanion(next);
    setLoaded(true);
    // If the person tapped "Turn off" on a notification, respect that here too.
    void readWorkerReminder().then((w) => {
      if (w?.offByNotification && next.reminder.enabled) {
        const off = { ...next, reminder: { ...next.reminder, enabled: false } };
        saveCompanion(window.localStorage, off);
        setCompanion(off);
        void syncReminderToWorker(off.reminder);
      } else {
        void syncReminderToWorker(next.reminder);
      }
    });
  }, [learningLoaded, now]);

  const change = useCallback((fn: (c: Companion) => Companion) => {
    setCompanion((prev) => {
      const next = fn(prev);
      if (next !== prev) saveCompanion(window.localStorage, next);
      return next;
    });
  }, []);

  const setName = useCallback((name: string) => change((c) => ({ ...c, name: cleanName(name) })), [change]);
  const finishOnboarding = useCallback(() => change((c) => ({ ...c, onboarded: true })), [change]);
  const markLearningDay = useCallback(() => change((c) => recordLearningDay(c, now())), [change, now]);
  const markStoryDone = useCallback(
    (id: string) => change((c) => (c.storiesDone.includes(id) ? c : { ...c, storiesDone: [...c.storiesDone, id] })),
    [change],
  );
  const setFamilyNotePlayed = useCallback(
    (played: boolean) => change((c) => ({ ...c, familyNotePlayed: played })),
    [change],
  );
  const setReminder = useCallback(
    (enabled: boolean, slot?: ReminderSlot) =>
      change((c) => {
        const reminder = { enabled, slot: slot ?? c.reminder.slot };
        void syncReminderToWorker(reminder);
        return { ...c, reminder };
      }),
    [change],
  );
  const reset = useCallback(() => {
    const fresh = { ...DEFAULT_COMPANION, learningDays: [], storiesDone: [], reminder: { ...DEFAULT_COMPANION.reminder } };
    setCompanion(fresh);
    void syncReminderToWorker(fresh.reminder);
  }, []);

  // The service worker can switch reminders off from the notification itself.
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const onMsg = (e: MessageEvent) => {
      if (e.data?.type === "reminder-off") change((c) => ({ ...c, reminder: { ...c.reminder, enabled: false } }));
    };
    navigator.serviceWorker.addEventListener("message", onMsg);
    return () => navigator.serviceWorker.removeEventListener("message", onMsg);
  }, [change]);

  const welcomeBack = !welcomeDismissed && awayAtOpen !== null && awayAtOpen >= WELCOME_BACK_DAYS;

  return (
    <CompanionContext.Provider
      value={{
        companion,
        loaded,
        awayAtOpen,
        welcomeBack,
        dismissWelcomeBack: () => setWelcomeDismissed(true),
        setName,
        finishOnboarding,
        markLearningDay,
        setReminder,
        markStoryDone,
        setFamilyNotePlayed,
        reset,
      }}
    >
      {children}
    </CompanionContext.Provider>
  );
}

export function useCompanion(): CompanionContextValue {
  const v = useContext(CompanionContext);
  if (!v) throw new Error("useCompanion must be used inside <CompanionProvider>");
  return v;
}
