import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { demoEvidence } from "./evidence";
import evidenceJson from "@/content/evidence.json";

const block = () => {
  const md = readFileSync(new URL("../../docs/USER_TEST_RESULTS.md", import.meta.url), "utf8");
  const m = md.match(/```json samjho-evidence\n([\s\S]*?)\n```/);
  expect(m, "docs/USER_TEST_RESULTS.md has a samjho-evidence block").toBeTruthy();
  return JSON.parse(m![1]);
};

describe("demo evidence", () => {
  it("evidence.json is exactly the block in docs/USER_TEST_RESULTS.md (run npm run evidence:sync)", () => {
    const json: Record<string, unknown> = { ...(evidenceJson as Record<string, unknown>) };
    delete json.note;
    expect(json).toEqual(block());
  });
  it("zero participants shows nothing but the pending note", () => {
    const e = demoEvidence({ participants: 0, taskSuccessPct: 90, taskSuccessN: 5, quotes: [{ text: "x", code: "P1", consent: true }], resultsBy: "2027-01-15" });
    expect(e.taskSuccessPct).toBeNull();
    expect(e.quotes).toEqual([]);
    expect(e.resultsBy).toBe("2027-01-15");
  });
  it("a percentage with no sample behind it is dropped", () => {
    const e = demoEvidence({ participants: 6, taskSuccessPct: 83, taskSuccessN: 0, recallDay3Pct: 120, recallDay3N: 4, susMean: 81.25, susN: 6 });
    expect(e.taskSuccessPct).toBeNull();
    expect(e.recallDay3Pct).toBeNull();
    expect(e.susMean).toBe(81.3);
  });
  it("shows at most 2 quotes, and only consented ones", () => {
    const e = demoEvidence({ participants: 6, quotes: [
      { text: "no consent", code: "P1", consent: false },
      { text: "one", code: "P2", consent: true },
      { text: "two", code: "P3", consent: true },
      { text: "three", code: "P4", consent: true },
    ] });
    expect(e.quotes.map((q) => q.code)).toEqual(["P2", "P3"]);
  });
});
