import { describe, expect, it } from "vitest";
import { initialContext, respond, startLesson, type ConvContext, type FoundAnswer } from "./conversation";
import type { UnderstandingHint } from "./hint";
import everyday from "../../datasets/everyday-questions.json";

const deps = { dueIds: [] };
const ai: FoundAnswer = { text: "A short answer.", sources: [], ai: true };
const idle = initialContext("en");
const lesson = startLesson(idle, "sim-swap", "What is SIM swap?").ctx;
const say = (ctx: ConvContext, text: string, more: { answer?: FoundAnswer; hint?: UnderstandingHint } = {}) => respond(ctx, { text, ...more }, deps);
const safety = (r: ReturnType<typeof say>) => r.ctx.mode === "safety" || r.turns.some((t) => t.safety || t.readback);
const last = <T,>(xs: T[]) => xs[xs.length - 1];

describe("everyday questions reach the AI (datasets/everyday-questions.json, the half that may be read)", () => {
  for (const c of everyday.cases.filter((x) => x.half === "study")) {
    it(`${c.id}: ${last(c.say)}`, () => {
      let ctx = initialContext(c.lang as "en" | "gu");
      for (const before of c.say.slice(0, -1)) ctx = say(ctx, before).ctx;
      const r = say(ctx, last(c.say));
      if (c.expect === "warn") expect(safety(r)).toBe(true);
      else {
        expect(safety(r)).toBe(false);
        // Either Samjho has the words itself (a stuck card), or the AI is asked.
        expect(r.openQuestion || r.settled || c.expect === "problem").toBe(true);
        expect(r.effects.some((e) => e.type === "teachBack" && c.expect === "problem")).toBe(false);
      }
    });
  }
});

describe("talking, not only lessons", () => {
  it("sending money yourself is not a scam; paying a stranger's fee still is", () => {
    expect(safety(say(idle, "How do I send money to my son?"))).toBe(false);
    expect(safety(say(idle, "How do I pay the fee to get my lottery prize?"))).toBe(true);
    expect(safety(say(idle, "How do I send money? A man called and told me to"))).toBe(true);
  });

  it("a worry in the middle of a lesson leaves the quiz, and the lesson can be picked up again", () => {
    const words = "I am scared of using ATM";
    expect(say(lesson, words).openQuestion).toBe(true);
    const r = say(lesson, words, { answer: ai });
    expect(r.turns).toMatchObject([{ text: ai.text, aiWritten: true }]);
    expect(r.effects).toEqual([]);
    expect(r.ctx).toMatchObject({ mode: "idle", chatting: true, paused: "sim-swap" });
    expect(say(r.ctx, "ask me a question").ctx).toMatchObject({ mode: "learning", conceptId: "sim-swap", step: "teachback" });
  });

  it("a real try at the lesson question is still graded", () => {
    const r = say(lesson, "If the network goes away suddenly I will call my operator and the bank");
    expect(r.turns.some((t) => t.evaluation)).toBe(true);
    expect(r.openQuestion).toBeFalsy();
  });

  it("their own dead SIM gets the steps at once, in a lesson and outside", () => {
    for (const ctx of [idle, lesson]) {
      const r = say(ctx, "my sim stopped working suddenly");
      expect(r.turns[0].text).toMatch(/mobile operator and your bank right away/);
      expect(r.turns.some((t) => t.evaluation)).toBe(false);
    }
    expect(say({ ...idle, lang: "gu" }, "મારું સિમ અચાનક બંધ થઈ ગયું").turns[0].text).toMatch(/મોબાઇલ કંપની/);
  });

  it("'yes' after the AI asked something goes back to the AI, but not without it", () => {
    const chatting = say(idle, "What is insurance?", { answer: ai }).ctx;
    expect(say(chatting, "yes").openQuestion).toBe(true);
    expect(say(idle, "yes").openQuestion).toBeFalsy();
  });

  it("a long sentence with a command word in it is talk", () => {
    expect(say(idle, "there is no bank near my house and I cannot walk far").openQuestion).toBe(true);
  });

  it("a loan is more than fake loan apps", () => {
    expect(say(idle, "What is a loan?").openQuestion).toBe(true);
    expect(say(idle, "What is a loan?", { answer: ai }).turns[0]).toMatchObject({ aiWritten: true });
    expect(say(idle, "What is a fake loan app?").openQuestion).toBeFalsy();
  });
});

describe("the AI's own words never replace a warning", () => {
  const scam = "Someone called and wants my OTP to stop my card from being blocked";
  it("rules that see a scam ignore an AI answer", () => {
    for (const ctx of [idle, lesson]) expect(say(ctx, scam, { answer: ai }).turns.some((t) => t.aiWritten)).toBe(false);
  });
  it("a warning sign the AI noticed wins over its own answer", () => {
    const hint: UnderstandingHint = { intent: "safety", safetySignals: ["share_otp"], needsClarification: false };
    const r = say(idle, "he is very nice and only wants the six numbers", { answer: ai, hint });
    expect(r.ctx.mode).toBe("safety");
    expect(r.turns.some((t) => t.aiWritten)).toBe(false);
  });
  it("a question in the middle of a check is answered, and the check goes on", () => {
    const check = say(idle, scam).ctx;
    expect(check.pendingConfirm).toBe("safety");
    const r = say(check, "What is insurance?", { answer: ai });
    expect(r.turns).toHaveLength(2);
    expect(r.turns[1].readback).toBe(true);
    expect(r.ctx).toEqual(check);
    expect(say(r.ctx, "yes").turns[0].safety).toBeDefined();
  });
});
