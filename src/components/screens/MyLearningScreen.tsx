"use client";

// "My learning": the user's own progress, computed and kept on this phone only.
// No streaks, no guilt, no comparisons. Nothing is aggregated to a server.

import { useEffect, useState } from "react";
import { BarChart3, BookOpenCheck, MessageCircle, Brain, ShieldCheck } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { useLearning } from "../LearningProvider";
import { ScreenHeader } from "../ui/ScreenHeader";
import { getMetricsStrings } from "@/i18n/metrics";
import { emptyMetrics, loadMetrics, rate, RECALL_BUCKETS, type Metrics } from "@/lib/metrics";
import { summariseProgress } from "@/lib/progress";
import { visibleConcepts } from "@/content/visible";

export function MyLearningScreen() {
  const { settings } = useSettings();
  const { progress, now } = useLearning();
  const m = getMetricsStrings(settings.language);
  const [metrics, setMetrics] = useState<Metrics>(emptyMetrics);
  useEffect(() => {
    const id = setTimeout(() => setMetrics(loadMetrics()), 0);
    return () => clearTimeout(id);
  }, []);
  const s = summariseProgress(progress, now());
  const total = visibleConcepts(settings.language).length;
  const pct = (v: number | null) => (v === null ? m.notYet : `${v}%`);
  const tb = rate(metrics.teachBack);

  return (
    <main className="page page--narrow" data-testid="my-learning">
      <ScreenHeader title={m.title} icon={<BarChart3 size={28} />} />
      <p className="muted">{m.intro}</p>
      <ul className="metric-list">
        <li className="card metric">
          <BookOpenCheck size={28} aria-hidden="true" />
          <div>
            <h2 className="card__title">{m.lessons}</h2>
            <p className="metric__value" data-testid="metric-lessons">{m.lessonsOf(s.learned, total)}</p>
          </div>
        </li>
        <li className="card metric">
          <MessageCircle size={28} aria-hidden="true" />
          <div>
            <h2 className="card__title">{m.teachBack}</h2>
            <p className="metric__value" data-testid="metric-teachback">{pct(tb)}</p>
            <p className="muted small">{m.teachBackHint}{metrics.teachBack.attempts ? ` (${metrics.teachBack.passes}/${metrics.teachBack.attempts})` : ""}</p>
          </div>
        </li>
        <li className="card metric">
          <Brain size={28} aria-hidden="true" />
          <div>
            <h2 className="card__title">{m.recall}</h2>
            <dl className="metric__recall">
              {RECALL_BUCKETS.map((d) => (
                <div key={d}>
                  <dt>{m.day(d)}</dt>
                  <dd data-testid={`metric-recall-${d}`}>{pct(rate(metrics.recall[String(d) as "3" | "7" | "21"]))}</dd>
                </div>
              ))}
            </dl>
            <p className="muted small">{m.recallHint}</p>
          </div>
        </li>
        <li className="card metric">
          <ShieldCheck size={28} aria-hidden="true" />
          <div>
            <h2 className="card__title">{m.safety}</h2>
            <p className="metric__value" data-testid="metric-safety">{metrics.safetyChecks}</p>
            <p className="muted small">{m.safetyHint}</p>
          </div>
        </li>
      </ul>
      <p className="muted small">{m.privacy}</p>
    </main>
  );
}
