// Researcher study mode (?study=1). Records on THIS device only:
// task completion, time per task, retries, "I don't understand" count,
// teach-back score and day-3 recall. No audio, no transcripts, no names
// (participants are codes like P3). One tap exports a CSV the researcher saves.

import type { LearningEvent } from "./learningEvents";

export const STUDY_KEY = "samjho.study.v1";
export const STUDY_TASKS = ["lesson", "teachback", "safety", "recall_day3"] as const;
export type StudyTask = (typeof STUDY_TASKS)[number];

export type TaskRun = {
  task: StudyTask;
  startedAt: string;
  endedAt?: string;
  outcome?: "completed" | "gave_up";
  retries: number;
  dontUnderstand: number;
  teachBackScore?: number;
  teachBackPassed?: boolean;
  safetyLevel?: string;
};
export type RecallRecord = { conceptId: string; daysSinceLearned: number | null; passed: boolean; at: string };
export type Study = { v: 1; active: boolean; participant: string; runs: TaskRun[]; recalls: RecallRecord[] };

export const emptyStudy = (): Study => ({ v: 1, active: false, participant: "", runs: [], recalls: [] });

/** Participant codes only (P1…P999): makes it hard to type a name by mistake. */
export const PARTICIPANT_RE = /^P\d{1,3}$/;

export function currentRun(s: Study): TaskRun | undefined {
  const last = s.runs.at(-1);
  return last && !last.endedAt ? last : undefined;
}

export function startTask(s: Study, task: StudyTask, now: Date): Study {
  const runs = s.runs.map((r) => (r.endedAt ? r : { ...r, endedAt: now.toISOString(), outcome: "gave_up" as const }));
  return { ...s, runs: [...runs, { task, startedAt: now.toISOString(), retries: 0, dontUnderstand: 0 }] };
}

export function endTask(s: Study, outcome: "completed" | "gave_up", now: Date): Study {
  if (!currentRun(s)) return s;
  return { ...s, runs: s.runs.map((r, i) => (i === s.runs.length - 1 ? { ...r, endedAt: now.toISOString(), outcome } : r)) };
}

/** Applies an app event to the running task (if any). */
export function applyStudyEvent(s: Study, e: LearningEvent, now: Date): Study {
  if (!s.active) return s;
  let next = s;
  if (e.type === "recall") next = { ...next, recalls: [...next.recalls, { conceptId: e.conceptId, daysSinceLearned: e.daysSinceLearned, passed: e.passed, at: now.toISOString() }] };
  const run = currentRun(next);
  if (!run) return next;
  let r: TaskRun = run;
  if (e.type === "signal" && e.signal === "dont_understand") r = { ...r, dontUnderstand: r.dontUnderstand + 1 };
  if (e.type === "signal" && e.signal === "retry") r = { ...r, retries: r.retries + 1 };
  if (e.type === "teachBack") r = { ...r, teachBackScore: Math.round(e.score * 100) / 100, teachBackPassed: e.passed, retries: r.retries + (e.passed ? 0 : 1) };
  if (e.type === "recall" && !e.passed) r = { ...r, retries: r.retries + 1 };
  if (e.type === "safetyCheck") r = { ...r, safetyLevel: e.level };
  return { ...next, runs: [...next.runs.slice(0, -1), r] };
}

export const STUDY_CSV_COLUMNS = ["participant", "record", "task", "started_at", "seconds", "outcome", "retries", "dont_understand", "teachback_score", "teachback_passed", "safety_level", "recall_concept", "days_since_learned", "recall_passed"] as const;

export function studyCsv(s: Study, now: Date): string {
  const rows: string[][] = [];
  for (const r of s.runs) {
    const end = r.endedAt ? new Date(r.endedAt) : now;
    const secs = Math.max(0, Math.round((end.getTime() - new Date(r.startedAt).getTime()) / 1000));
    rows.push([s.participant, "task", r.task, r.startedAt, String(secs), r.outcome ?? "running", String(r.retries), String(r.dontUnderstand), r.teachBackScore?.toString() ?? "", r.teachBackPassed == null ? "" : String(r.teachBackPassed), r.safetyLevel ?? "", "", "", ""]);
  }
  for (const c of s.recalls) {
    rows.push([s.participant, "recall", "", c.at, "", "", "", "", "", "", "", c.conceptId, c.daysSinceLearned == null ? "" : c.daysSinceLearned.toFixed(1), String(c.passed)]);
  }
  return [STUDY_CSV_COLUMNS.join(","), ...rows.map((r) => r.map((v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(","))].join("\n") + "\n";
}

export function loadStudy(): Study {
  try {
    const raw = JSON.parse(localStorage.getItem(STUDY_KEY) ?? "null");
    if (raw && raw.v === 1) return raw as Study;
  } catch {
    /* ignore */
  }
  return emptyStudy();
}

export function saveStudy(s: Study): void {
  try {
    localStorage.setItem(STUDY_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}
