import { describe, expect, it } from "vitest";
import { findFacts, lostWhen } from "./caseFacts";

const now = new Date("2026-12-29T15:00:00");

describe("facts read from the person's own words", () => {
  it("finds amount, reference, method and date in a bank SMS", () => {
    const f = findFacts("Rs.1,250.00 debited from A/c XX4821 on 26-12-26 to VPA x@okaxis. UPI Ref 436218900112.", now);
    expect(f).toEqual({ amount: "1250", ref: "436218900112", how: "upi", when: "2026-12-26" });
  });
  it("reads ₹ and 'yesterday'", () => {
    expect(findFacts("Yesterday I lost ₹18,000 on a call", now)).toMatchObject({ amount: "18000", when: "2026-12-28" });
  });
  it("reads Gujarati digits and words", () => {
    expect(findFacts("ગઈકાલે મારા ખાતામાંથી ₹૧૮,૦૦૦ કપાઈ ગયા", now)).toMatchObject({ amount: "18000", when: "2026-12-28" });
  });
  it("never takes an OTP-sized number as a reference", () => {
    expect(findFacts("ref 482913", now).ref).toBeUndefined();
  });
  it("no date means the question is still asked", () => {
    expect(findFacts("I lost money", now).when).toBeUndefined();
    expect(lostWhen(undefined, now)).toBeNull();
    expect(lostWhen("2026-12-29", now)).toBe("today");
    expect(lostWhen("2026-12-27", now)).toBe("days");
    expect(lostWhen("2026-12-20", now)).toBe("older");
  });
});
