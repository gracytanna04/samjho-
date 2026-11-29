"use client";

// Shares learning memory (progress) and the app clock with every screen.
// All changes are saved to this device immediately.

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { emptyProgress, loadProgress, saveProgress, type Progress } from "@/lib/progress";
import { appNow, loadDayOffset, saveDayOffset } from "@/lib/clock";

type LearningContextValue = {
  progress: Progress;
  loaded: boolean;
  /** Days added in developer test mode (0 = real time). */
  dayOffset: number;
  now: () => Date;
  update: (change: (p: Progress, now: Date) => Progress) => void;
  setDayOffset: (days: number) => void;
  reset: () => void;
};

const LearningContext = createContext<LearningContextValue | null>(null);

export function LearningProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const [loaded, setLoaded] = useState(false);
  const [dayOffset, setOffset] = useState(0);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- one-time load from device storage */
    setProgress(loadProgress(window.localStorage));
    setOffset(loadDayOffset(window.localStorage));
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Before the browser has loaded (server prerender) use a fixed date, so the
  // page HTML is deterministic. The real clock takes over once loaded.
  const now = useCallback(() => (loaded ? appNow(dayOffset) : new Date(0)), [loaded, dayOffset]);

  const update = useCallback(
    (change: (p: Progress, now: Date) => Progress) => {
      setProgress((prev) => {
        const next = change(prev, appNow(dayOffset));
        saveProgress(window.localStorage, next);
        return next;
      });
    },
    [dayOffset],
  );

  const setDayOffset = useCallback((days: number) => {
    saveDayOffset(window.localStorage, days);
    setOffset(Math.max(0, Math.min(365, Math.floor(days))));
  }, []);

  const reset = useCallback(() => {
    setProgress(emptyProgress());
    setOffset(0);
  }, []);

  return (
    <LearningContext.Provider value={{ progress, loaded, dayOffset, now, update, setDayOffset, reset }}>
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning(): LearningContextValue {
  const v = useContext(LearningContext);
  if (!v) throw new Error("useLearning must be used inside <LearningProvider>");
  return v;
}
