import { describe, expect, it } from "vitest";
import { allWeeklyLessons, currentWeeklyLesson, isPublishable, type WeeklyLesson } from "./weekly";

const sample = allWeeklyLessons()[0];
const approved: WeeklyLesson = { ...sample, status: "approved", approvedBy: "Branch manager (reviewer)", approvedOn: "2026-12-21" };

describe("scam of the week: human approval gate", () => {
  it("never shows drafts, including AI drafts", () => {
    for (const l of allWeeklyLessons().filter((x) => x.status !== "approved")) expect(isPublishable(l)).toBe(false);
    expect(currentWeeklyLesson([sample])).toBeNull();
  });
  it("shows a lesson only with a reviewer, a date and an https source", () => {
    expect(isPublishable(approved)).toBe(true);
    expect(isPublishable({ ...approved, approvedBy: null })).toBe(false);
    expect(isPublishable({ ...approved, approvedOn: "soon" })).toBe(false);
    expect(isPublishable({ ...approved, source: { ...approved.source, url: "http://example.com" } })).toBe(false);
    expect(isPublishable({ ...approved, lesson: { gu: "", en: "x" } })).toBe(false);
  });
  it("needs exactly one correct answer", () => {
    expect(isPublishable({ ...approved, question: { ...approved.question, options: approved.question.options.map((o) => ({ ...o, correct: true })) } })).toBe(false);
  });
  it("every committed approved lesson is complete", () => {
    for (const l of allWeeklyLessons().filter((x) => x.status === "approved")) expect(isPublishable(l), l.id).toBe(true);
  });
});
