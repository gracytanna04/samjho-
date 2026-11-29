"use client";

// Kind progress, not streaks: "Days you learned this month: 9" and a tulsi
// plant with one leaf per learning day. Missing a day never resets anything.

import { useSettings } from "../SettingsProvider";
import { useCompanion } from "../CompanionProvider";
import { useLearning } from "../LearningProvider";
import { TulsiPlant } from "../scenes";
import { getCompanionStrings } from "@/i18n/companion";
import { daysLearnedThisMonth, plantLeaves } from "@/lib/companion";

export function TulsiProgress() {
  const { settings } = useSettings();
  const c = getCompanionStrings(settings.language);
  const { companion, loaded } = useCompanion();
  const { now } = useLearning();
  if (!loaded) return <div className="tulsi-progress tulsi-progress--loading" aria-hidden="true" />;
  const days = daysLearnedThisMonth(companion, now());
  const leaves = plantLeaves(companion);
  return (
    <section className="tulsi-progress" data-testid="tulsi-progress">
      <TulsiPlant leaves={leaves} alt={c.plantAlt(leaves)} className="tulsi-progress__plant" />
      <div>
        <p className="tulsi-progress__days" data-testid="days-this-month">{c.daysThisMonth(days)}</p>
        <p className="tulsi-progress__note">{c.plantNote}</p>
      </div>
    </section>
  );
}
