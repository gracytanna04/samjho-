import { describe, expect, it } from "vitest";
import { detectionMetrics, recallByCategory } from "./metrics";

describe("detection metrics", () => {
  it("counts recognised, unsure and missed separately", () => {
    const m = detectionMetrics([
      { label: "scam", verdict: "stop" }, { label: "scam", verdict: "cant_tell" },
      { label: "safe", verdict: "cant_tell" }, { label: "safe", verdict: "safe_looking" },
    ]);
    expect([m.tp, m.scamsUnsure, m.missed, m.fp, m.safeUnsure, m.tn]).toEqual([1, 1, 0, 0, 1, 1]);
    expect(m.recall).toBeCloseTo(0.5); // "I can't tell" is not a catch
    expect(m.missRate).toBe(0);
    expect(m.falsePositiveRate).toBe(0);
    expect(recallByCategory([{ label: "scam", verdict: "cant_tell", category: "kyc" }])).toEqual([{ category: "kyc", n: 1, caught: 0 }]);
  });
  it("computes the confusion matrix and rates", () => {
    const m = detectionMetrics([
      { label: "scam", verdict: "stop" }, { label: "scam", verdict: "caution" }, { label: "scam", verdict: "safe_looking" },
      { label: "safe", verdict: "safe_looking" }, { label: "safe", verdict: "caution" },
    ]);
    expect([m.tp, m.missed, m.fp, m.tn]).toEqual([2, 1, 1, 1]);
    expect(m.recall).toBeCloseTo(2 / 3);
    expect(m.precision).toBeCloseTo(2 / 3);
    expect(m.f1).toBeCloseTo(2 / 3);
    expect(m.falsePositiveRate).toBeCloseTo(0.5);
    expect(m.missRate).toBeCloseTo(1 / 3);
  });
  it("returns n/a (null) instead of dividing by zero", () => {
    expect(detectionMetrics([{ label: "safe", verdict: "safe_looking" }]).recall).toBeNull();
  });
  it("groups recall by category", () => {
    expect(recallByCategory([{ label: "scam", verdict: "stop", category: "kyc" }, { label: "scam", verdict: "safe_looking", category: "kyc" }])).toEqual([{ category: "kyc", n: 2, caught: 1 }]);
  });
});
