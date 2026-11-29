"use client";

// Applies conversation-engine effects (progress, RUKO) the same way on every
// screen, so the voice lesson and the on-screen lesson record identical data.
// Any teach-back or recall also counts today as a learning day (never a streak),
// and a correct answer gets a small celebration.

import { useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useLearning } from "@/components/LearningProvider";
import { useCompanion } from "@/components/CompanionProvider";
import { triggerRuko } from "@/components/GlobalRuko";
import { celebrate } from "@/components/companion/Celebration";
import type { Effect } from "@/engine/conversation";
import { daysSinceLearned, recordLevelSeen, recordRecall, recordTeachBack, REVIEW_INTERVAL_DAYS } from "@/lib/progress";
import { trackLearning } from "@/lib/learningEvents";
import { getPack } from "@/content/packs";
import { useSettings } from "@/components/SettingsProvider";
import { setPlaybackRate } from "@/lib/audioPlayer";
import { SPEECH_RATE_VALUE, TEXT_SIZES } from "@/lib/settings";

export function useConversationEffects(opts: { speakCelebration?: boolean } = {}) {
  const { update, progress, now } = useLearning();
  // Read progress through a ref so the returned callback keeps the same identity
  // (screens use it in effects; a new identity would restart their lesson).
  const progressRef = useRef(progress);
  const nowRef = useRef(now);
  useEffect(() => {
    progressRef.current = progress;
    nowRef.current = now;
  }, [progress, now]);
  const { markLearningDay } = useCompanion();
  const { settings, updateSettings } = useSettings();
  const textSizeRef = useRef(settings.textSize);
  useEffect(() => {
    textSizeRef.current = settings.textSize;
  }, [settings.textSize]);
  const router = useRouter();
  const speak = opts.speakCelebration === true;
  return useCallback(
    (effects: Effect[]) => {
      for (const e of effects) {
        if (e.type === "levelSeen") update((p, at) => recordLevelSeen(p, e.conceptId, e.style, at));
        else if (e.type === "teachBack") {
          const total = getPack(e.conceptId, "en").teachBack.rubric.length || 1;
          trackLearning({ type: "teachBack", conceptId: e.conceptId, passed: e.verdict === "understood", score: Math.max(0, (total - e.missingPointIds.length) / total) });
          update((p, at) => recordTeachBack(p, e.conceptId, e, at));
          markLearningDay();
          if (e.verdict === "understood") celebrate({ speak });
        } else if (e.type === "recall") {
          const prog = progressRef.current;
          const entry = prog.concepts[e.conceptId];
          trackLearning({ type: "recall", conceptId: e.conceptId, passed: e.passed, intervalDays: REVIEW_INTERVAL_DAYS[entry?.intervalIndex ?? 0] ?? 1, daysSinceLearned: daysSinceLearned(prog, e.conceptId, nowRef.current()) });
          update((p, at) => recordRecall(p, e.conceptId, e.passed, at));
          markLearningDay();
          if (e.passed) celebrate({ speak });
        } else if (e.type === "signal") {
          trackLearning({ type: "signal", signal: e.signal });
        } else if (e.type === "setting") {
          if (e.change === "slower" || e.change === "normal_speed") {
            const rate = e.change === "slower" ? "slow" : "normal";
            setPlaybackRate(SPEECH_RATE_VALUE[rate]); // the confirmation is already spoken at the new speed
            updateSettings({ speechRate: rate });
          } else if (e.change === "bright") {
            updateSettings({ bright: true });
          } else {
            const i = TEXT_SIZES.indexOf(textSizeRef.current);
            const next = TEXT_SIZES[Math.max(0, Math.min(TEXT_SIZES.length - 1, i + (e.change === "bigger" ? 1 : -1)))];
            updateSettings({ textSize: next });
          }
        } else if (e.type === "showRuko") {
          triggerRuko();
          router.push("/ruko");
        }
      }
    },
    [update, router, markLearningDay, speak, updateSettings],
  );
}
