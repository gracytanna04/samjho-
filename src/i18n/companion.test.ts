import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { COMPANION_STRINGS, PROMISE_MUST_MENTION } from "./companion";

const root = join(__dirname, "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");

describe("Samjho's promise", () => {
  it("names OTP, PIN, CVV and password in both languages", () => {
    for (const lang of ["gu", "en"] as const) {
      const body = COMPANION_STRINGS[lang].promiseBody;
      for (const word of PROMISE_MUST_MENTION) expect(body, lang).toContain(word);
    }
    expect(COMPANION_STRINGS.en.promiseBody).toMatch(/password/i);
    expect(COMPANION_STRINGS.gu.promiseBody).toContain("પાસવર્ડ");
  });

  it("warns that someone using Samjho's name is a fraud", () => {
    expect(COMPANION_STRINGS.en.promiseBody).toMatch(/Samjho's name/);
    expect(COMPANION_STRINGS.en.promiseBody).toMatch(/fraud/);
    expect(COMPANION_STRINGS.gu.promiseBody).toContain("છેતરપિંડી");
  });

  it.each([
    ["Home", "components/screens/HomeScreen.tsx"],
    ["Settings", "components/screens/SettingsScreen.tsx"],
    ["Onboarding", "components/screens/WelcomeScreen.tsx"],
  ])("is shown on %s", (_name, file) => {
    expect(read(file)).toMatch(/<PromiseCard\b/);
  });

  it("the promise card renders the fixed string, not a copy", () => {
    expect(read("components/companion/PromiseCard.tsx")).toContain("c.promiseBody");
  });
});

describe("tone: no dark patterns", () => {
  const all = JSON.stringify(COMPANION_STRINGS.en);
  it("has no guilt streaks, fake urgency or loss threats", () => {
    expect(all).not.toMatch(/streak|you missed|missed \d|lose (your )?progress|hurry|last chance|don't break/i);
  });
  it("welcome back never counts missed days", () => {
    for (const lang of ["gu", "en"] as const) expect(COMPANION_STRINGS[lang].welcomeBack).not.toMatch(/\d/);
  });
  it("the safety and RUKO lines reassure", () => {
    expect(COMPANION_STRINGS.en.safetyCalm).toBe("Let's go slowly. You are not in trouble.");
    expect(COMPANION_STRINGS.en.rukoTogether).toBe("You are not in trouble. Let's stop together.");
  });
  it("Gujarati uses the respectful તમે form, not તું", () => {
    expect(JSON.stringify(COMPANION_STRINGS.gu)).not.toMatch(/(^|[\s"])તું[\s,.]/);
  });
});
