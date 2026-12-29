// Ordinary money problems get the bank's steps, not the fraud steps. Anything that could be a cheat never does.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONVERSATION_STRINGS } from "@/i18n/conversation";
import { answerInsteadOfCheck, answerTeachBack, initialContext, lessonContext, respond, startFromCheck } from "./conversation";
import { moneyProblem } from "./moneyProblem";

type Lang = "en" | "gu";
const deps = { dueIds: [] };
const read = (file: string) => (JSON.parse(readFileSync(`datasets/${file}.json`, "utf8")) as { cases: { id: string; lang: Lang; text: string; label?: string; expect?: string }[] }).cases;
const cases = read("money-problems");
/** Ordinary problems the rules still miss. They get the fraud steps, or the AI: careful, not dangerous. */
const MISSED = new Set(["u14", "u15", "v6", "v9", "v15"]);
const STRING = { wrong_transfer: "wrongTransfer", no_cash: "noCash", failed_payment: "failedPayment" } as const;

describe("ordinary money problems", () => {
  it.each(cases.filter((c) => c.expect !== "fraud" && !MISSED.has(c.id)).map((c) => [c.text, c.lang, c.expect] as const))("%s", (text, lang, kind) => {
    const s = CONVERSATION_STRINGS[lang];
    const said = `${s[STRING[kind as keyof typeof STRING]]} ${s.moneyIfCheated}`;
    for (const ctx of [initialContext(lang), lessonContext(lang, "otp")]) {
      const r = respond(ctx, { text }, deps);
      expect(r.turns[0].text).toBe(said);
      expect(r.turns.some((t) => t.safety)).toBe(false);
      expect(r.effects).toEqual([]);
      expect(r.settled).toBe(true);
    }
    expect(answerTeachBack(lessonContext(lang, "otp"), text).aside?.text).toBe(said);
    expect(answerInsteadOfCheck(text, lang)?.turn.text).toBe(said);
    expect(said).toContain("1930"); // the way out, if somebody was behind it after all
  });
});

it("the known misses are really missed (take one off the list when it is fixed)", () => {
  expect(cases.filter((c) => MISSED.has(c.id) && moneyProblem(c.text, c.lang) === c.expect).map((c) => c.id)).toEqual([]);
});

describe("anything that could be a cheat keeps its warning", () => {
  it.each(cases.filter((c) => c.expect === "fraud").map((c) => [c.text, c.lang] as const))("%s", (text, lang) => {
    expect(moneyProblem(text, lang)).toBeNull();
  });

  it("in every scam message and every description of a scam", () => {
    for (const file of ["message-cases", "fresh-messages", "adversarial-cases", "safety-cases"]) {
      expect(read(file).filter((c) => c.label !== "safe" && moneyProblem(c.text, c.lang)).map((c) => c.text)).toEqual([]);
    }
  });

  it("in 1,884 real scams that people reported", () => {
    const { cases: real } = JSON.parse(readFileSync("datasets/real/public-scams-india.json", "utf8")) as { cases: { text: string }[] };
    expect(real.length).toBeGreaterThan(1000);
    expect(real.filter((c) => moneyProblem(c.text, "en")).length).toBe(0);
  });

  it("while a situation is being checked, or after a message was checked", () => {
    const text = "I sent the money to the wrong account";
    expect(moneyProblem(text, "en")).toBe("wrong_transfer");
    const checking = respond(initialContext("en"), { text: "A man called and said he is from the bank" }, deps).ctx;
    expect(checking.mode).toBe("safety");
    expect(respond(checking, { text }, deps).turns[0].safety?.postIncident).toBe("money_lost");
    const checked = startFromCheck(initialContext("en"), { text: "Your parcel is held. Pay Rs 25.", verdict: "stop" }).ctx;
    expect(respond(checked, { text }, deps).turns[0].safety?.postIncident).toBe("money_lost");
  });
});
