import { describe, expect, it } from "vitest";
import { splitIntoChunks } from "./chunk";

describe("splitIntoChunks", () => {
  it("keeps short text as one chunk", () => {
    expect(splitIntoChunks("OTP એટલે એક વખતનો કોડ.")).toEqual(["OTP એટલે એક વખતનો કોડ."]);
  });
  it("speaks the first sentence alone (fast start), then groups up to the limit", () => {
    const text = "Sentence one is here. Sentence two is here? Sentence three! Four.";
    expect(splitIntoChunks(text, 45)).toEqual(["Sentence one is here.", "Sentence two is here? Sentence three! Four."]);
  });
  it("never exceeds the limit, even for very long sentences", () => {
    const long = "a".repeat(700);
    const chunks = splitIntoChunks(long, 280);
    expect(chunks.every((c) => c.length <= 280)).toBe(true);
    expect(chunks.join("")).toBe(long);
  });
  it("keeps every word in order", () => {
    const text = "એક. બે? ત્રણ! ચાર।  પાંચ";
    expect(splitIntoChunks(text, 8).join(" ")).toBe("એક. બે? ત્રણ! ચાર। પાંચ");
  });
});
