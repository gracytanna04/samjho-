import { describe, expect, it } from "vitest";
import { splitForTts } from "./textChunks";

describe("splitForTts", () => {
  it("keeps short text as one piece", () => {
    expect(splitForTts("OTP એટલે શું?", 500)).toEqual(["OTP એટલે શું?"]);
  });
  it("splits at sentence ends (English, Gujarati and Hindi danda)", () => {
    const text = "One two three. ચાર પાંચ છ. सात आठ नौ। Ten?";
    const parts = splitForTts(text, 20);
    expect(parts).toEqual(["One two three.", "ચાર પાંચ છ.", "सात आठ नौ। Ten?"]);
    for (const p of parts) expect(p.length).toBeLessThanOrEqual(20);
  });
  it("never returns a piece over the limit, even for one very long sentence", () => {
    const long = Array.from({ length: 300 }, (_, i) => `word${i}`).join(" ");
    const parts = splitForTts(long, 100);
    expect(parts.length).toBeGreaterThan(1);
    for (const p of parts) expect(p.length).toBeLessThanOrEqual(100);
    expect(parts.join(" ")).toBe(long);
  });
  it("returns nothing for empty text", () => {
    expect(splitForTts("   ", 50)).toEqual([]);
  });
});
