"use client";

// Researcher mode, switched on with ?study=1 (off with ?study=0).
// For moderated sessions with consenting participants. Everything stays on this
// device. No audio, no transcripts, no names: participants are codes (P1, P2…).
// Researcher-facing, so English only and kept small in a corner.

import { useCallback, useEffect, useState } from "react";
import { endTask, loadStudy, saveStudy, startTask, studyCsv, currentRun, emptyStudy, comfortScore, recordConsent, recordSus, PARTICIPANT_RE, STUDY_TASKS, type Study, type StudyTask } from "@/lib/study";
import { StudyConsent, StudySurvey } from "./StudyParticipant";
import styles from "./StudyPanel.module.css";

const TASK_LABEL: Record<StudyTask, string> = {
  lesson: "1 · Voice lesson",
  teachback: "2 · Teach-back",
  safety: "3 · Suspicious call check",
  recall_day3: "Next day · Recall",
};

export function StudyPanel() {
  const [study, setStudy] = useState<Study | null>(null);
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [nowMs, setNowMs] = useState(0);
  const [survey, setSurvey] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("study");
    const s = loadStudy();
    if (q === "1" && !s.active) saveStudy({ ...s, active: true });
    if (q === "0" && s.active) saveStudy({ ...s, active: false });
    const sync = () => setStudy(loadStudy());
    sync();
    window.addEventListener("samjho:study-changed", sync);
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      window.removeEventListener("samjho:study-changed", sync);
      clearInterval(timer);
    };
  }, []);

  const change = useCallback((next: Study) => {
    saveStudy(next);
    setStudy(next);
  }, []);

  if (!study?.active) return null;
  const run = currentRun(study);
  const secs = run && nowMs ? Math.max(0, Math.round((nowMs - new Date(run.startedAt).getTime()) / 1000)) : 0;

  function download() {
    const blob = new Blob([studyCsv(study!, new Date())], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `samjho-study-${study!.participant || "P"}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // The participant agrees (read aloud) before any task can start.
  if (study.participant && !study.consent) {
    return (
      <StudyConsent
        onAgree={(c) => change(recordConsent(study, c, new Date()))}
        onDecline={() => change(emptyStudy())}
      />
    );
  }
  if (survey) {
    return <StudySurvey onDone={(a) => change(recordSus(study, a))} onClose={() => setSurvey(false)} />;
  }

  return (
    <aside className={styles.panel} data-testid="study-panel" aria-label="Researcher mode">
      <button type="button" className={styles.chip} onClick={() => setOpen((v) => !v)} aria-expanded={open} data-testid="study-toggle">
        Study {study.participant || "—"}
        {run ? ` · ${TASK_LABEL[run.task].split(" · ")[0]} · ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}` : ""}
      </button>
      {open && (
        <div className={styles.body}>
          <p className={styles.note}>Researcher mode. Saved on this phone only. No audio, no words, no names.</p>
          {!study.participant ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (PARTICIPANT_RE.test(code.trim().toUpperCase())) change({ ...study, participant: code.trim().toUpperCase() });
              }}
            >
              <label className={styles.label}>
                Participant code (P1, P2…; never a name)
                <input value={code} onChange={(e) => setCode(e.target.value)} data-testid="study-code" className={styles.input} autoComplete="off" />
              </label>
              <button type="submit" className={styles.btn}>Save code</button>
            </form>
          ) : (
            <>
              <div className={styles.grid}>
                {STUDY_TASKS.map((t) => (
                  <button key={t} type="button" className={styles.btn} data-testid={`study-start-${t}`} onClick={() => change(startTask(study, t, new Date()))}>
                    Start {TASK_LABEL[t]}
                  </button>
                ))}
              </div>
              {run && (
                <div className={styles.grid}>
                  <button type="button" className={styles.btnPrimary} data-testid="study-done" onClick={() => change(endTask(study, "completed", new Date()))}>Task done</button>
                  <button type="button" className={styles.btn} data-testid="study-gaveup" onClick={() => change(endTask(study, "gave_up", new Date()))}>Gave up / helped</button>
                </div>
              )}
              <button type="button" className={styles.btn} data-testid="study-survey-start" onClick={() => setSurvey(true)}>
                Comfort survey (5 faces){study.sus ? ` · done: ${comfortScore(study.sus)}/100` : ""}
              </button>
              <p className={styles.note}>
                Consent given{study.consent?.quotes ? " · quotes OK" : " · no quotes"}{study.consent?.nextDay ? " · next-day visit OK" : ""}.{" "}
                {study.runs.length} task(s), {study.recalls.length} recall(s) recorded.
                {run ? ` Running: ${run.retries} retries, ${run.dontUnderstand} "don't understand".` : ""}
              </p>
              <div className={styles.grid}>
                <button type="button" className={styles.btnPrimary} data-testid="study-export" onClick={download}>Export CSV</button>
                <button
                  type="button"
                  className={styles.btn}
                  onClick={() => {
                    if (window.confirm("End study mode and delete the study log from this phone? Export first.")) change(emptyStudy());
                  }}
                >
                  End and clear
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </aside>
  );
}
