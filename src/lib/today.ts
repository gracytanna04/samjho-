// Picks "Today's Talk" (આજની વાત): one ~60-second item.
// Order (product brief): due revision → next lesson → Scam of the week story.

import { CONCEPTS, type ConceptId } from "@/content/concepts";
import { storyOfTheWeek } from "@/content/stories";
import type { Progress } from "./progress";
import { summariseProgress } from "./progress";

export type TodayItem =
  | { kind: "revise"; conceptId: ConceptId; moreDue: number }
  | { kind: "lesson"; conceptId: ConceptId }
  | { kind: "story"; storyId: string }
  | { kind: "allDone" };

export function pickToday(progress: Progress, now: Date, storiesDone: string[] = []): TodayItem {
  const s = summariseProgress(progress, now);
  if (s.dueIds.length > 0) return { kind: "revise", conceptId: s.dueIds[0], moreDue: s.dueIds.length - 1 };

  // A lesson already started comes before a brand new one.
  const started = CONCEPTS.find((c) => progress.concepts[c.id]?.status === "in_progress");
  if (started) return { kind: "lesson", conceptId: started.id };
  const next = CONCEPTS.find((c) => !progress.concepts[c.id]);
  if (next) return { kind: "lesson", conceptId: next.id };

  const story = storyOfTheWeek(now, storiesDone);
  if (story) return { kind: "story", storyId: story.id };
  return { kind: "allDone" };
}

/** Where the Today item opens. */
export function todayHref(item: TodayItem): string {
  switch (item.kind) {
    case "revise":
      return `/today?revise=${item.conceptId}`;
    case "lesson":
      return `/today?learn=${item.conceptId}`;
    case "story":
      return `/today?story=${item.storyId}`;
    case "allDone":
      return "/learn";
  }
}
