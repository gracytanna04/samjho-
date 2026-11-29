import { describe, expect, it } from "vitest";
import { parseProgress, summariseProgress } from "./progress";

const now = new Date("2026-11-29T10:00:00Z");

describe("progress", () => {
  it("is empty when nothing is saved", () => {
    expect(summariseProgress(parseProgress(null), now)).toMatchObject({ learned: 0, due: 0, total: 5 });
  });

  it("counts learned and due concepts from saved data only", () => {
    const raw = JSON.stringify({
      concepts: {
        otp: { learnedAt: "2026-11-27T10:00:00Z", nextReviewAt: "2026-11-28T10:00:00Z", intervalIndex: 0 },
        cvv: { learnedAt: "2026-11-29T09:00:00Z", nextReviewAt: "2026-11-30T09:00:00Z", intervalIndex: 0 },
      },
    });
    const s = summariseProgress(parseProgress(raw), now);
    expect(s).toMatchObject({ learned: 2, due: 1, dueIds: ["otp"], upcomingIds: ["cvv"] });
  });

  it("drops invalid or unknown entries", () => {
    const raw = JSON.stringify({
      concepts: {
        otp: { learnedAt: "nope", nextReviewAt: "2026-11-28T10:00:00Z", intervalIndex: 0 },
        bitcoin: { learnedAt: "2026-11-27T10:00:00Z", nextReviewAt: "2026-11-28T10:00:00Z", intervalIndex: 0 },
        kyc: { learnedAt: "2026-11-27T10:00:00Z", nextReviewAt: "2026-11-28T10:00:00Z", intervalIndex: 9 },
      },
    });
    expect(summariseProgress(parseProgress(raw), now).learned).toBe(0);
  });

  it("survives corrupted JSON", () => {
    expect(parseProgress("{oops").concepts).toEqual({});
  });
});
