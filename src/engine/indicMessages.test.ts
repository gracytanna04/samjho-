// Gujarati and Hindi messages. The messages are synthetic and were made by other people (datasets/README.md).
import { describe, expect, it } from "vitest";
import data from "../../datasets/indic-messages.json";
import { decideHybrid } from "./hybrid";
import { indicNotice, indicScamShape } from "./indicMessages";

const verdict = (text: string, lang: "gu" | "en" = "gu") => decideHybrid({ text, lang }).verdict;
const warned = (v: string) => v === "stop" || v === "caution";
const rows = data.cases.map((c) => ({ ...c, verdict: verdict(c.text, c.lang === "gu" ? "gu" : "en") }));
const count = (set: string, lang: string, label: string) => rows.filter((r) => r.set === set && r.lang === lang && r.label === label && warned(r.verdict)).length;

describe("Gujarati and Hindi messages", () => {
  it("no scam in either set looks normal", () => {
    expect(rows.filter((r) => r.label === "scam" && r.verdict === "safe_looking").map((r) => r.text)).toEqual([]);
  });

  // Not a claim of accuracy: these were corrected for. The numbers may only get better.
  it("does not fall below what docs/INDIC_MESSAGES_TEST.md says", () => {
    expect(count("suite", "gu", "scam")).toBeGreaterThanOrEqual(50);
    expect(count("suite", "hi", "scam")).toBeGreaterThanOrEqual(49);
    expect(count("audited", "hi", "scam")).toBeGreaterThanOrEqual(84);
    expect(count("suite", "gu", "safe")).toBeLessThanOrEqual(1);
    expect(count("suite", "hi", "safe")).toBe(0);
    expect(count("audited", "hi", "safe")).toBeLessThanOrEqual(17);
  });

  it.each([
    "તમારો ઓટીપી 482913 છે. કોઈની સાથે શેર ન કરો.",
    "आपका ओटीपी 482913 है। किसी के साथ साझा न करें।",
  ])("a code with a warning not to share it is ordinary: %s", (text) => {
    expect(indicNotice(text)).toBe("otp");
    expect(warned(verdict(text))).toBe(false);
  });

  it.each([
    "તમારો ઓટીપી 482913 છે. અમારા અધિકારીને ફોન પર જણાવો.",
    "आपका ओटीपी 482913 है। हमारे अधिकारी को फोन पर बताएं।",
    "તમારું ખાતું બ્લોક થયું છે. કેવાયસી માટે અહીં ક્લિક કરો: http://bit.ly/abc",
    "आपका खाता ब्लॉक हो गया है। केवाईसी के लिए यहां क्लिक करें: http://bit.ly/abc",
    "તમે લોટરી જીત્યા છો. ઇનામ મેળવવા પ્રોસેસિંગ ફી ચૂકવો.",
    "आपने लॉटरी जीती है। इनाम पाने के लिए प्रोसेसिंग फीस जमा करें।",
  ])("the same words that ask for something are a warning: %s", (text) => {
    expect(indicNotice(text)).toBeNull();
    expect(warned(verdict(text))).toBe(true);
  });

  it("leaves messages in English letters to the other rules", () => {
    expect(indicScamShape("Your account is blocked, click here http://bit.ly/abc")).toEqual([]);
    expect(indicNotice("Your OTP is 482913")).toBeNull();
  });
});
