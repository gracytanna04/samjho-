import { describe, expect, it } from "vitest";
import { pickToday, todayHref } from "./today";
import { emptyProgress, recordLevelSeen, recordTeachBack, type Progress } from "./progress";
import { CONCEPTS } from "@/content/concepts";
import { STORIES } from "@/content/stories";

const day0 = new Date("2026-11-01T10:00:00");
const plus = (d: number) => new Date(day0.getTime() + d * 86_400_000);
const learn = (p: Progress, id: (typeof CONCEPTS)[number]["id"], at = day0) =>
  recordTeachBack(p, id, { verdict: "understood", missingPointIds: [], misconceptionIds: [] }, at);

describe("Today's Talk selection: due revision → next lesson → Scam of the week", () => {
  it("starts with the first lesson for a new person", () => {
    expect(pickToday(emptyProgress(), day0)).toEqual({ kind: "lesson", conceptId: CONCEPTS[0].id });
  });

  it("prefers a lesson already started over a new one", () => {
    const p = recordLevelSeen(learn(emptyProgress(), "otp"), "kyc", "simple", day0);
    expect(pickToday(p, day0)).toEqual({ kind: "lesson", conceptId: "kyc" });
  });

  it("a due revision comes first", () => {
    const p = recordLevelSeen(learn(emptyProgress(), "otp"), "kyc", "simple", day0);
    expect(pickToday(p, plus(1))).toEqual({ kind: "revise", conceptId: "otp", moreDue: 0 });
  });

  it("reports how many more are due", () => {
    const p = learn(learn(emptyProgress(), "otp"), "cvv");
    expect(pickToday(p, plus(2))).toMatchObject({ kind: "revise", moreDue: 1 });
  });

  it("offers the Scam of the week once every lesson is learned and nothing is due", () => {
    let p = emptyProgress();
    for (const c of CONCEPTS) p = learn(p, c.id);
    const item = pickToday(p, day0); // review is due tomorrow, not today
    expect(item.kind).toBe("story");
  });

  it("is 'all done' only when every story is finished too", () => {
    let p = emptyProgress();
    for (const c of CONCEPTS) p = learn(p, c.id);
    expect(pickToday(p, day0, STORIES.map((s) => s.id))).toEqual({ kind: "allDone" });
  });

  it("links each item to the player", () => {
    expect(todayHref({ kind: "lesson", conceptId: "otp" })).toBe("/today?learn=otp");
    expect(todayHref({ kind: "revise", conceptId: "otp", moreDue: 0 })).toBe("/today?revise=otp");
    expect(todayHref({ kind: "story", storyId: "diwali-offer" })).toBe("/today?story=diwali-offer");
  });
});
