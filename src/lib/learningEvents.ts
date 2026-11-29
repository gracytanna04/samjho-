// One place where learning events are reported. Listeners: on-device metrics
// ("My learning") and, only when switched on, researcher study mode.
// Events carry ids, scores and counts. NEVER text, audio or names.

export type LearningEvent =
  | { type: "teachBack"; conceptId: string; passed: boolean; score: number }
  | { type: "recall"; conceptId: string; passed: boolean; intervalDays: number; daysSinceLearned: number | null }
  | { type: "safetyCheck"; level: string }
  | { type: "signal"; signal: "dont_understand" | "retry" };

type Listener = (e: LearningEvent, at: Date) => void;
const listeners = new Set<Listener>();

export function onLearningEvent(l: Listener): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function trackLearning(e: LearningEvent, at: Date = new Date()): void {
  for (const l of listeners) {
    try {
      l(e, at);
    } catch {
      /* a listener must never break learning */
    }
  }
}
