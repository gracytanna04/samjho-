import { describe, expect, it } from "vitest";
import { buildFamilyReport } from "./familyReport";

const now = new Date("2026-11-29T10:00:00Z");

describe("buildFamilyReport", () => {
  it("lists learned titles, due count, next revision and milestones", () => {
    const text = buildFamilyReport(
      {
        learned: [
          { id: "otp", title: "OTP", learnedAt: "2026-11-27T10:00:00Z", nextReviewAt: "2026-11-28T10:00:00Z" },
          { id: "cvv", title: "CVV", learnedAt: "2026-11-29T09:00:00Z", nextReviewAt: "2026-12-02T09:00:00Z" },
        ],
        dueCount: 1,
      },
      "en",
      now,
    );
    expect(text).toContain("Concepts learned: 2");
    expect(text).toContain("- OTP");
    expect(text).toContain("- CVV");
    expect(text).toContain("Due for revision now: 1");
    expect(text).toMatch(/Next revision: 2 December 2026/);
    expect(text).toContain("Completed first lesson");
    expect(text).not.toContain("Learned 3 concepts");
    expect(text).toContain("contains no conversations, answers or recordings");
  });

  it("handles no progress", () => {
    const text = buildFamilyReport({ learned: [], dueCount: 0 }, "en", now);
    expect(text).toContain("No concepts learned yet.");
    expect(text).not.toContain("Milestones");
  });

  it("works in Gujarati", () => {
    const text = buildFamilyReport({ learned: [], dueCount: 0 }, "gu", now);
    expect(text).toContain("સમજો શીખવાનો સારાંશ");
    expect(text).toContain("કોઈ વાતચીત, જવાબ કે રેકોર્ડિંગ નથી");
  });

  it("never includes extra fields such as answers", () => {
    const learned = [
      { id: "otp", title: "OTP", learnedAt: "2026-11-27T10:00:00Z", nextReviewAt: "2026-11-28T10:00:00Z", answer: "SECRET ANSWER" },
    ];
    const text = buildFamilyReport({ learned, dueCount: 0 }, "en", now);
    expect(text).not.toContain("SECRET ANSWER");
  });
});
