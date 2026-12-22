import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ConceptId } from "@/content/concepts";
import { CONVERSATION_STRINGS } from "@/i18n/conversation";
import { SAFETY_STRINGS } from "@/i18n/safety";
import { lessonContext, respond, startLesson, startRevision, initialContext } from "./conversation";

const deps = { dueIds: [] };
const lesson = (lang: "en" | "gu", id: ConceptId = "otp") => lessonContext(lang, id);
const graded = (r: ReturnType<typeof respond>) => r.effects.some((e) => e.type === "teachBack" || e.type === "recall") || r.turns.some((t) => t.evaluation);

describe("the person's own question during a lesson", () => {
  it.each([
    ["en", "How do I block my debit card?"],
    ["en", "what is a mutual fund"],
    ["en", "is it same as my ATM pin?"],
    ["en", "Can the bank ask me for it?"],
    ["en", "what if I already forgot my password"],
    ["en", "why do they send it on SMS"],
    ["en", "ok but how much money can I send in one day?"],
    ["gu", "મારું ATM કાર્ડ કેવી રીતે બંધ કરાવું?"],
    ["gu", "શું આ દર વખતે બદલાય છે?"],
    ["en", "mera card kho gaya to kya karu?"],
  ] as const)("%s: %s", (lang, text) => {
    const ctx = lesson(lang);
    const r = respond(ctx, { text }, deps);
    expect(graded(r)).toBe(false);
    expect(r.ctx.mode).toBe("learning");
    expect(r.ctx.conceptId).toBe("otp");
    expect(r.ctx.attempt).toBe(ctx.attempt);
    expect(r.ctx.question).toEqual(ctx.question); // the lesson question still waits
  });

  it("answers a card question with the reviewed blocking step", () => {
    const r = respond(lesson("en"), { text: "How do I block my debit card?" }, deps);
    expect(r.turns[0].text).toBe(SAFETY_STRINGS.en.steps.lost_block);
  });

  it("says so when it does not know", () => {
    const r = respond(lesson("en"), { text: "what is a mutual fund?" }, deps);
    expect(r.turns[0].text).toBe(CONVERSATION_STRINGS.en.sideUnknown);
  });

  it("the lesson carries on: the next real answer is graded", () => {
    const r1 = respond(lesson("en"), { text: "what is a mutual fund?" }, deps);
    const r2 = respond(r1.ctx, { text: "It is a one time code for my own payment. I never share it with anyone." }, deps);
    expect(r2.effects).toContainEqual(expect.objectContaining({ type: "teachBack", verdict: "understood" }));
  });

  it("keeps the example offer, and works in revision", () => {
    const start = startLesson(initialContext("en"), "otp").ctx;
    expect(respond(start, { text: "how do I block my card?" }, deps).ctx.step).toBe("offer_example");
    const rev = startRevision(initialContext("en"), ["otp"]).ctx;
    const r = respond(rev, { text: "how do I block my card?" }, deps);
    expect(graded(r)).toBe(false);
    expect(r.ctx.revisionQueue).toEqual(["otp"]);
    expect(r.turns.at(-1)!.text).toContain(rev.question!.text);
  });
});

describe("an emergency during a lesson", () => {
  it.each([
    ["en", "I gave my OTP to a man on the phone"],
    ["en", "What should I do, I shared my OTP with the caller"],
    ["en", "my money is gone from my account"],
    ["en", "someone is asking me for the OTP right now"],
    ["gu", "મેં OTP આપી દીધો"],
  ] as const)("%s: %s", (lang, text) => {
    const r = respond(lesson(lang), { text }, deps);
    expect(graded(r)).toBe(false);
    expect(r.turns.some((t) => t.kind === "safety" || t.readback)).toBe(true);
  });

  it("talking about what could happen is an answer, not an emergency", () => {
    for (const text of ["If I gave my OTP they would take my money", "I will never tell it, even if someone is asking me on the phone"]) {
      expect(respond(lesson("en"), { text }, deps).ctx.mode).toBe("learning");
      expect(respond(lesson("en"), { text }, deps).turns.some((t) => t.kind === "safety")).toBe(false);
    }
  });
});

it("every answer in the teach-back set is still treated as an answer", () => {
  const cases = (JSON.parse(readFileSync("datasets/teachback-answers.json", "utf8")) as { cases: { conceptId: ConceptId; lang: "en" | "gu"; kind: string; text: string }[] }).cases;
  const taken = cases.filter((c) => {
    const r = respond(lesson(c.lang, c.conceptId), { text: c.text }, deps);
    const s = CONVERSATION_STRINGS[c.lang];
    return r.turns.some((t) => t.kind === "safety" || t.readback || t.text.includes(s.backToLesson)) || r.turns[0]?.text === s.sideUnknown;
  });
  // "What time is the cricket match today?" is in that set as an off-topic reply: it is a question, so it is no longer graded.
  expect(taken.filter((c) => !/cricket|ક્રિકેટ/.test(c.text)).map((c) => c.text)).toEqual([]);
});
