import { describe, expect, it } from "vitest";
import { detectionMetrics, recallByCategory } from "./metrics";

describe("detection metrics", () => {
  it("computes the confusion matrix and rates", () => {
    const m = detectionMetrics([
      { label: "scam", verdict: "stop" }, { label: "scam", verdict: "caution" }, { label: "scam", verdict: "safe_looking" },
      { label: "safe", verdict: "safe_looking" }, { label: "safe", verdict: "caution" },
    ]);
    expect([m.tp, m.fn, m.fp, m.tn]).toEqual([2, 1, 1, 1]);
    expect(m.recall).toBeCloseTo(2 / 3);
    expect(m.precision).toBeCloseTo(2 / 3);
    expect(m.f1).toBeCloseTo(2 / 3);
    expect(m.falsePositiveRate).toBeCloseTo(0.5);
    expect(m.falseNegativeRate).toBeCloseTo(1 / 3);
  });
  it("returns n/a (null) instead of dividing by zero", () => {
    expect(detectionMetrics([{ label: "safe", verdict: "safe_looking" }]).recall).toBeNull();
  });
  it("groups recall by category", () => {
    expect(recallByCategory([{ label: "scam", verdict: "stop", category: "kyc" }, { label: "scam", verdict: "safe_looking", category: "kyc" }])).toEqual([{ category: "kyc", n: 2, caught: 1 }]);
  });
});
