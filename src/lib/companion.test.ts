import { describe, expect, it } from "vitest";
import {
  cleanName,
  COMPANION_KEY,
  daysAway,
  daysLearnedThisMonth,
  DEFAULT_COMPANION,
  greetingSlot,
  isReturningAfterBreak,
  learnedToday,
  loadCompanion,
  parseCompanion,
  plantLeaves,
  recordLearningDay,
  reminderDue,
  saveCompanion,
} from "./companion";

const at = (s: string) => new Date(s);
const fresh = () => parseCompanion(null);

describe("reminders are opt-in", () => {
  it("are OFF by default", () => {
    expect(DEFAULT_COMPANION.reminder.enabled).toBe(false);
    expect(fresh().reminder.enabled).toBe(false);
  });
  it("stay off for corrupted or truthy-but-not-true values", () => {
    for (const enabled of ["true", 1, "yes", null, {}]) {
      expect(parseCompanion(JSON.stringify({ reminder: { enabled } })).reminder.enabled).toBe(false);
    }
    expect(parseCompanion("{not json").reminder.enabled).toBe(false);
  });
  it("turn on only when explicitly true", () => {
    expect(parseCompanion(JSON.stringify({ reminder: { enabled: true, slot: "evening" } })).reminder).toEqual({ enabled: true, slot: "evening" });
  });
  it("only fire inside the chosen window and not after learning today", () => {
    const c = { ...fresh(), reminder: { enabled: true, slot: "morning" as const } };
    expect(reminderDue(c, at("2026-11-29T09:00:00"))).toBe(true);
    expect(reminderDue(c, at("2026-11-29T14:00:00"))).toBe(false);
    expect(reminderDue(recordLearningDay(c, at("2026-11-29T07:00:00")), at("2026-11-29T09:00:00"))).toBe(false);
    expect(reminderDue({ ...c, reminder: { enabled: false, slot: "morning" } }, at("2026-11-29T09:00:00"))).toBe(false);
  });
});

describe("learning days: counted, never reset", () => {
  it("counts each day once", () => {
    let c = fresh();
    c = recordLearningDay(c, at("2026-11-02T08:00:00"));
    c = recordLearningDay(c, at("2026-11-02T20:00:00"));
    expect(c.learningDays).toEqual(["2026-11-02"]);
  });

  it("missing days never reset the count or the plant", () => {
    let c = fresh();
    for (const d of ["2026-11-01", "2026-11-02", "2026-11-03"]) c = recordLearningDay(c, at(`${d}T10:00:00`));
    const before = { month: daysLearnedThisMonth(c, at("2026-11-03T12:00:00")), leaves: plantLeaves(c) };
    // A 10-day gap, then one more day.
    c = recordLearningDay(c, at("2026-11-14T10:00:00"));
    expect(daysLearnedThisMonth(c, at("2026-11-20T12:00:00"))).toBe(before.month + 1);
    expect(plantLeaves(c)).toBe(before.leaves + 1);
  });

  it("'this month' counts only this calendar month; the plant keeps every leaf", () => {
    let c = fresh();
    c = recordLearningDay(c, at("2026-10-30T10:00:00"));
    c = recordLearningDay(c, at("2026-11-01T10:00:00"));
    expect(daysLearnedThisMonth(c, at("2026-11-15T10:00:00"))).toBe(1);
    expect(plantLeaves(c)).toBe(2);
  });

  it("the plant never loses leaves over time (no wilting)", () => {
    let c = fresh();
    c = recordLearningDay(c, at("2026-01-01T10:00:00"));
    expect(plantLeaves(c)).toBe(1);
    // A year later with nothing learned: still one leaf.
    expect(plantLeaves(parseCompanion(JSON.stringify(c)))).toBe(1);
  });

  it("learnedToday uses the local calendar day", () => {
    const c = recordLearningDay(fresh(), at("2026-11-29T23:30:00"));
    expect(learnedToday(c, at("2026-11-29T06:00:00"))).toBe(true);
    expect(learnedToday(c, at("2026-11-30T00:10:00"))).toBe(false);
  });

  it("drops invalid stored days", () => {
    const c = parseCompanion(JSON.stringify({ learningDays: ["2026-11-01", "bad", 5, "2026-11-01"] }));
    expect(c.learningDays).toEqual(["2026-11-01"]);
  });
});

describe("welcome back (never 'you missed N days')", () => {
  it("is shown after 3 or more days away, not before", () => {
    const c = { ...fresh(), lastVisitAt: "2026-11-25T10:00:00.000Z" };
    expect(isReturningAfterBreak(c, new Date("2026-11-27T10:00:00.000Z"))).toBe(false);
    expect(isReturningAfterBreak(c, new Date("2026-11-28T10:00:00.000Z"))).toBe(true);
    expect(daysAway(c, new Date("2026-11-29T10:00:00.000Z"))).toBe(4);
  });
  it("is not shown on a first visit", () => {
    expect(isReturningAfterBreak(fresh(), new Date())).toBe(false);
  });
});

describe("greeting and name", () => {
  it("picks morning / day / evening", () => {
    expect(greetingSlot(at("2026-11-29T07:00:00"))).toBe("morning");
    expect(greetingSlot(at("2026-11-29T13:00:00"))).toBe("day");
    expect(greetingSlot(at("2026-11-29T19:00:00"))).toBe("evening");
  });
  it("cleans names: no digits (so no OTP/PIN can hide), no markup, max length", () => {
    expect(cleanName("  Kantaben  ")).toBe("Kantaben");
    expect(cleanName("Ba 123456")).toBe("Ba");
    expect(cleanName("<b>Dada</b>")).toBe("bDada/b");
    expect(cleanName("x".repeat(80)).length).toBeLessThanOrEqual(30);
    expect(cleanName("કાંતાબેન ૧૨૩૪")).toBe("કાંતાબેન");
  });
});

describe("storage", () => {
  it("round-trips through storage and never stores unknown fields", () => {
    const mem = new Map<string, string>();
    const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    const c = { ...recordLearningDay(fresh(), at("2026-11-29T10:00:00")), name: "Ba", onboarded: true };
    saveCompanion(storage, c);
    expect(loadCompanion(storage)).toEqual(c);
    mem.set(COMPANION_KEY, JSON.stringify({ ...c, otp: "123456", pin: "1234" }));
    expect(JSON.stringify(loadCompanion(storage))).not.toMatch(/otp|pin|123456/i);
  });
});
