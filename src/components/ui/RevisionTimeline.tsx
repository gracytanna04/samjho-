"use client";

// The 1–3–7–21 day schedule as a quiet timeline (not buttons).
// currentIndex = the interval the learner is on now (null = nothing learned yet).

import { REVIEW_INTERVAL_DAYS } from "@/lib/progress";

export function RevisionTimeline({
  currentIndex,
  label,
  nowLabel,
}: {
  currentIndex: number | null;
  label: string;
  nowLabel: string;
}) {
  return (
    <div className="timeline">
      <p className="timeline__label" id="timeline-label">{label}</p>
      <ol className="timeline__track" aria-labelledby="timeline-label">
        {REVIEW_INTERVAL_DAYS.map((d, i) => {
          const state = currentIndex === null ? "" : i < currentIndex ? "is-done" : i === currentIndex ? "is-current" : "";
          return (
            <li key={d} className={`timeline__step ${state}`} aria-current={state === "is-current" ? "step" : undefined}>
              <span className="timeline__dot" aria-hidden="true" />
              <span>{d}</span>
              {state === "is-current" && <span className="timeline__now">{nowLabel}</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
