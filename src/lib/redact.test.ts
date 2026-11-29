import { describe, expect, it } from "vitest";
import { normaliseDigits, redactSecrets } from "./redact";

describe("redactSecrets", () => {
  it("hides a 6-digit OTP", () => {
    expect(redactSecrets("my otp is 482913")).toEqual({ text: "my otp is •••", redacted: true });
  });
  it("hides a 4-digit PIN said with spaces", () => {
    expect(redactSecrets("pin 4 8 2 9").text).toBe("pin •••");
  });
  it("hides a 3-digit CVV", () => {
    expect(redactSecrets("CVV 123").redacted).toBe(true);
  });
  it("hides a 16-digit card number with dashes", () => {
    expect(redactSecrets("card 4111-1111-1111-1111").text).toBe("card •••");
  });
  it("hides Gujarati-digit OTPs", () => {
    expect(redactSecrets("OTP ૪૮૨૯૧૩ છે").text).toBe("OTP ••• છે");
  });
  it("keeps short numbers and normal questions", () => {
    expect(redactSecrets("OTP એટલે શું?")).toEqual({ text: "OTP એટલે શું?", redacted: false });
    expect(redactSecrets("I got 2 calls").redacted).toBe(false);
  });
  it("keeps the 1930 helpline number", () => {
    expect(redactSecrets("call 1930").text).toBe("call 1930");
  });
});

describe("normaliseDigits", () => {
  it("converts Gujarati digits", () => {
    expect(normaliseDigits("૧૯૩૦")).toBe("1930");
  });
});
