"use client";

// Applies conversation-engine effects (progress, RUKO) the same way on every
// screen, so the voice lesson and the on-screen lesson record identical data.
// Any teach-back or recall also counts today as a learning day (never a streak),
// and a correct answer gets a small celebration.

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useLearning } from "@/components/LearningProvider";
import { useCompanion } from "@/components/CompanionProvider";
import { triggerRuko } from "@/components/GlobalRuko";
import { celebrate } from "@/components/companion/Celebration";
import type { Effect } from "@/engine/conversation";
import { recordLevelSeen, recordRecall, recordTeachBack } from "@/lib/progress";

export function useConversationEffects(opts: { speakCelebration?: boolean } = {}) {
  const { update } = useLearning();
  const { markLearningDay } = useCompanion();
  const router = useRouter();
  const speak = opts.speakCelebration === true;
  return useCallback(
    (effects: Effect[]) => {
      for (const e of effects) {
        if (e.type === "levelSeen") update((p, at) => recordLevelSeen(p, e.conceptId, e.style, at));
        else if (e.type === "teachBack") {
          update((p, at) => recordTeachBack(p, e.conceptId, e, at));
          markLearningDay();
          if (e.verdict === "understood") celebrate({ speak });
        } else if (e.type === "recall") {
          update((p, at) => recordRecall(p, e.conceptId, e.passed, at));
          markLearningDay();
          if (e.passed) celebrate({ speak });
        } else if (e.type === "showRuko") {
          triggerRuko();
          router.push("/ruko");
        }
      }
    },
    [update, router, markLearningDay, speak],
  );
}
