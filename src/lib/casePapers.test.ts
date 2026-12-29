import { describe, expect, it } from "vitest";
import { writePapers, workingDaysSince, daysLeft } from "./casePapers";

const facts = { when: "2026-12-26", amount: "18000", how: "upi" as const, ref: "436218900112", other: "Caller +91 98xxxxxx10", story: "He asked for the code." };

describe("complaint papers", () => {
  it("fill in the facts", () => {
    const p = writePapers(facts);
    expect(p.p1930).toContain("Rs. 18,000");
    expect(p.p1930).toContain("26-12-2026");
    expect(p.portal).toContain("436218900112");
    expect(p.bank).toContain("6 July 2017");
  });
  it("never carry a secret, even typed by mistake", () => {
    const p = writePapers({ ...facts, ref: "482913", story: "My OTP was 482913, card 4111 1111 1111 1111" });
    for (const t of Object.values(p)) {
      expect(t).not.toContain("482913");
      expect(t).not.toContain("4111 1111 1111 1111");
    }
  });
  it("leave a blank to fill when a fact is missing", () => {
    const p = writePapers({ ...facts, when: "", amount: "", ref: "" });
    expect(p.p1930).toContain("[date]");
    expect(p.p1930).toContain("[amount]");
  });
  it("count working days, Sundays off", () => {
    // 26 Dec 2026 is a Saturday; 27 is Sunday; 28 Monday.
    expect(workingDaysSince("2026-12-26", new Date("2026-12-27T12:00:00"))).toBe(0);
    expect(workingDaysSince("2026-12-26", new Date("2026-12-28T12:00:00"))).toBe(1);
    expect(daysLeft("2026-12-26", new Date("2026-12-31T12:00:00"))).toBe(-1);
    expect(daysLeft("2027-01-05", new Date("2026-12-31T12:00:00"))).toBeNull();
  });
});
