"use client";

import { useLearning } from "./LearningProvider";
import { useSettings } from "./SettingsProvider";
import { getLearningStrings } from "@/i18n/learning";

/** Shown on every screen while the simulated test date is on. */
export function TestModeBanner() {
  const { dayOffset } = useLearning();
  const { settings } = useSettings();
  if (dayOffset <= 0) return null;
  return (
    <p className="test-mode-banner test-mode-banner--bar" role="status">
      {getLearningStrings(settings.language).testModeBanner(dayOffset)}
    </p>
  );
}
