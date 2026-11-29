"use client";

import { useEffect, useState } from "react";
import { loadProgress, summariseProgress, type ProgressSummary } from "@/lib/progress";

/** Reads the saved progress on this device. null until loaded in the browser. */
export function useProgressSummary(): ProgressSummary | null {
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time load from device storage
    setSummary(summariseProgress(loadProgress(window.localStorage), new Date()));
  }, []);
  return summary;
}
