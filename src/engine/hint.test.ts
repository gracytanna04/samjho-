import { describe, expect, it } from "vitest";
import { validateHint, SIGNAL_IDS, CONCEPT_IDS } from "./hint";

describe("validateHint (LLM output is never trusted blindly)", () => {
  const ok = { intent: "learn", conceptId: "otp", safetySignals: [], needsClarification: false };
  it("accepts a valid hint", () => {
    expect(validateHint(ok)).toEqual(ok);
    expect(validateHint({ intent: "command", command: "story", safetySignals: [], needsClarification: false })?.command).toBe("story");
  });
  it("accepts null optional fields", () => {
    expect(validateHint({ ...ok, conceptId: null, command: null })?.conceptId).toBeUndefined();
  });
  it("rejects unknown intents, concepts, commands, signals and extra keys", () => {
    expect(validateHint({ ...ok, intent: "transfer_money" })).toBeNull();
    expect(validateHint({ ...ok, conceptId: "bitcoin" })).toBeNull();
    expect(validateHint({ ...ok, intent: "command", command: "delete" })).toBeNull();
    expect(validateHint({ ...ok, safetySignals: ["made_up"] })).toBeNull();
    expect(validateHint({ ...ok, riskLevel: "high_risk" })).toBeNull();
    expect(validateHint({ ...ok, needsClarification: "no" })).toBeNull();
  });
  it("rejects a command intent without a command, and non-objects", () => {
    expect(validateHint({ intent: "command", safetySignals: [], needsClarification: false })).toBeNull();
    expect(validateHint(null)).toBeNull();
    expect(validateHint("learn")).toBeNull();
    expect(validateHint([ok])).toBeNull();
  });
  it("knows every concept and signal", () => {
    expect(CONCEPT_IDS.length).toBeGreaterThanOrEqual(13);
    expect(SIGNAL_IDS.length).toBeGreaterThanOrEqual(20);
  });
});
