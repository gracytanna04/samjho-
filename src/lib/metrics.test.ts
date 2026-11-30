import { describe, expect, it } from "vitest";
import { applyEvent, emptyMetrics, rate, recallBucket } from "./metrics";
import { applyStudyEvent, emptyStudy, endTask, startTask, studyCsv, PARTICIPANT_RE, STUDY_CSV_COLUMNS } from "./study";

describe("on-device metrics", () => {
  it("counts teach-back passes, recall by day bucket, safety checks", () => {
    let m = emptyMetrics();
    m = applyEvent(m, { type: "teachBack", conceptId: "otp", passed: false, score: 0.5 });
    m = applyEvent(m, { type: "teachBack", conceptId: "otp", passed: true, score: 1 });
    m = applyEvent(m, { type: "recall", conceptId: "otp", passed: true, intervalDays: 3, daysSinceLearned: 3.1 });
    m = applyEvent(m, { type: "recall", conceptId: "otp", passed: false, intervalDays: 7, daysSinceLearned: 7 });
    m = applyEvent(m, { type: "safetyCheck", level: "high" });
    expect(rate(m.teachBack)).toBe(50);
    expect(rate(m.recall["3"])).toBe(100);
    expect(rate(m.recall["7"])).toBe(0);
    expect(rate(m.recall["21"])).toBeNull();
    expect(m.safetyChecks).toBe(1);
  });
  it("buckets recall by days since learning", () => {
    expect(recallBucket(1)).toBe("other");
    expect(recallBucket(3)).toBe("3");
    expect(recallBucket(8)).toBe("7");
    expect(recallBucket(22)).toBe("21");
    expect(recallBucket(null)).toBe("other");
  });
});

describe("study mode", () => {
  const t = (s: number) => new Date(Date.UTC(2026, 11, 1, 10, 0, s));
  it("records time, retries, don't-understand and teach-back score per task, and exports CSV without text", () => {
    let s = { ...emptyStudy(), active: true, participant: "P3" };
    s = startTask(s, "teachback", t(0));
    s = applyStudyEvent(s, { type: "signal", signal: "dont_understand" }, t(10));
    s = applyStudyEvent(s, { type: "teachBack", conceptId: "otp", passed: false, score: 0.5 }, t(20));
    s = applyStudyEvent(s, { type: "teachBack", conceptId: "otp", passed: true, score: 1 }, t(40));
    s = endTask(s, "completed", t(45));
    s = startTask(s, "recall_day3", t(50));
    s = applyStudyEvent(s, { type: "recall", conceptId: "otp", passed: true, intervalDays: 3, daysSinceLearned: 3.02 }, t(60));
    const csv = studyCsv(s, t(70));
    const [head, task, , recall] = csv.trim().split("\n");
    expect(head).toBe(STUDY_CSV_COLUMNS.join(","));
    expect(task).toBe("P3,task,teachback,2026-12-01T10:00:00.000Z,45,completed,1,1,1,true,,,,,,");
    expect(recall).toBe("P3,recall,,2026-12-01T10:01:00.000Z,,,,,,,,otp,3.0,true,,");
  });
  it("does nothing while inactive; starting a new task closes the old one as gave_up", () => {
    const off = applyStudyEvent(emptyStudy(), { type: "safetyCheck", level: "high" }, t(0));
    expect(off.runs).toEqual([]);
    let s = { ...emptyStudy(), active: true, participant: "P1" };
    s = startTask(startTask(s, "lesson", t(0)), "safety", t(5));
    expect(s.runs[0].outcome).toBe("gave_up");
  });
  it("participant must be a code, not a name", () => {
    expect(PARTICIPANT_RE.test("P12")).toBe(true);
    expect(PARTICIPANT_RE.test("Meenaben")).toBe(false);
  });
});
