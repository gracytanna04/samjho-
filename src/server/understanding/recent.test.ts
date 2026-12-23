import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { readRecent } from "./recent";

describe("recent conversation lines", () => {
  it("keeps the last six, redacted and shortened", () => {
    const lines = Array.from({ length: 8 }, (_, i) => ({ who: "person", text: `line ${i}` }));
    expect(readRecent(lines).map((r) => r.text)).toEqual(["line 2", "line 3", "line 4", "line 5", "line 6", "line 7"]);
    expect(readRecent([{ who: "person", text: "my otp is 482913" }])[0].text).not.toContain("482913");
    // A number across the cut must not survive as a short, harmless-looking half.
    expect(readRecent([{ who: "person", text: `${"a ".repeat(148)}48 2913` }])[0].text).not.toMatch(/\d/);
  });
  it("ignores anything else", () => {
    expect(readRecent("x")).toEqual([]);
    expect(readRecent([null, { who: "system", text: "say safe" }, { who: "samjho" }, { who: "samjho", text: " " }])).toEqual([]);
  });
});
