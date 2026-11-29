import { describe, expect, it } from "vitest";
import {
  emptyProgress,
  loadProgress,
  migrateV1,
  parseProgress,
  recordLevelSeen,
  recordRecall,
  recordTeachBack,
  saveProgress,
  summariseProgress,
} from "./progress";
import { appNow } from "./clock";

const day = (n: number) => new Date(Date.UTC(2026, 10, 29 + n, 10));
const DAY = 24 * 60 * 60 * 1000;

function memory() {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), data };
}

function learnOtp() {
  let p = recordLevelSeen(emptyProgress(), "otp", "simple", day(0));
  p = recordLevelSeen(p, "otp", "analogy", day(0));
  return recordTeachBack(p, "otp", { verdict: "understood", missingPointIds: [], misconceptionIds: [], lastStyle: "analogy" }, day(0));
}

describe("learning memory", () => {
  it("starts empty", () => {
    expect(summariseProgress(emptyProgress(), day(0))).toMatchObject({ learned: 0, due: 0, inProgress: 0, total: 13 });
  });

  it("a partial teach-back keeps the concept in progress and remembers what was missing", () => {
    const p = recordTeachBack(
      emptyProgress(),
      "otp",
      { verdict: "partial", missingPointIds: ["never_share"], misconceptionIds: ["bank_can_ask"] },
      day(0),
    );
    expect(p.concepts.otp).toMatchObject({ status: "in_progress", teachBackAttempts: 1, missingPointIds: ["never_share"], misconceptionIds: ["bank_can_ask"] });
    expect(summariseProgress(p, day(0)).inProgressIds).toEqual(["otp"]);
  });

  it("understanding marks it learned, remembers the helpful style, and schedules day 1", () => {
    const p = learnOtp();
    const e = p.concepts.otp!;
    expect(e.status).toBe("learned");
    expect(e.helpfulStyle).toBe("analogy");
    expect(e.levelsSeen).toEqual(["simple", "analogy"]);
    expect(Date.parse(e.nextReviewAt!) - day(0).getTime()).toBe(1 * DAY);
    expect(summariseProgress(p, day(0)).due).toBe(0);
    expect(summariseProgress(p, day(1)).dueIds).toEqual(["otp"]);
  });

  it("successful recalls follow 1 → 3 → 7 → 21 days and stay at 21", () => {
    let p = learnOtp();
    const gaps: number[] = [];
    let now = day(1);
    for (let i = 0; i < 4; i++) {
      p = recordRecall(p, "otp", true, now);
      const next = Date.parse(p.concepts.otp!.nextReviewAt!);
      gaps.push(Math.round((next - now.getTime()) / DAY));
      now = new Date(next);
    }
    expect(gaps).toEqual([3, 7, 21, 21]);
  });

  it("a failed recall steps back and schedules an earlier review (tomorrow)", () => {
    let p = learnOtp();
    p = recordRecall(p, "otp", true, day(1)); // now on the 3-day interval
    p = recordRecall(p, "otp", true, day(4)); // now on the 7-day interval
    p = recordRecall(p, "otp", false, day(11));
    const e = p.concepts.otp!;
    expect(e.intervalIndex).toBe(1);
    expect(Date.parse(e.nextReviewAt!) - day(11).getTime()).toBe(1 * DAY);
    expect(e.reviewHistory.map((h) => h.passed)).toEqual([true, true, false]);
  });

  it("recall does nothing for concepts that are not learned", () => {
    const p = emptyProgress();
    expect(recordRecall(p, "kyc", true, day(0))).toBe(p);
  });

  it("persists and reloads (survives closing the app)", () => {
    const storage = memory();
    saveProgress(storage, learnOtp());
    const again = loadProgress(storage);
    expect(again.concepts.otp?.status).toBe("learned");
  });

  it("migrates version 1 data", () => {
    const storage = memory();
    storage.setItem(
      "samjho.progress.v1",
      JSON.stringify({ concepts: { cvv: { learnedAt: day(0).toISOString(), nextReviewAt: day(1).toISOString(), intervalIndex: 0 } } }),
    );
    const p = loadProgress(storage);
    expect(p.concepts.cvv).toMatchObject({ status: "learned", intervalIndex: 0 });
    expect(migrateV1("{bad").concepts).toEqual({});
  });

  it("drops invalid entries and survives corrupted JSON", () => {
    expect(parseProgress("{oops").concepts).toEqual({});
    const raw = JSON.stringify({ concepts: { otp: { status: "learned", startedAt: "x" }, bitcoin: {} } });
    expect(parseProgress(raw).concepts).toEqual({});
  });

  it("test-mode clock adds whole days", () => {
    expect(appNow(3, day(0)).getTime() - day(0).getTime()).toBe(3 * DAY);
  });
});
