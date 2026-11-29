"use client";

// Applies conversation-engine effects (progress, RUKO) the same way on every
// screen, so the voice lesson and the on-screen lesson record identical data.

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useLearning } from "@/components/LearningProvider";
import { triggerRuko } from "@/components/GlobalRuko";
import type { Effect } from "@/engine/conversation";
import { recordLevelSeen, recordRecall, recordTeachBack } from "@/lib/progress";

export function useConversationEffects() {
  const { update } = useLearning();
  const router = useRouter();
  return useCallback(
    (effects: Effect[]) => {
      for (const e of effects) {
        if (e.type === "levelSeen") update((p, at) => recordLevelSeen(p, e.conceptId, e.style, at));
        else if (e.type === "teachBack") update((p, at) => recordTeachBack(p, e.conceptId, e, at));
        else if (e.type === "recall") update((p, at) => recordRecall(p, e.conceptId, e.passed, at));
        else if (e.type === "showRuko") {
          triggerRuko();
          router.push("/ruko");
        }
      }
    },
    [update, router],
  );
}
