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

describe("redactSecrets — multilingual and lesson-safe", () => {
  it("hides Devanagari, Bengali and Tamil digit OTPs", () => {
    expect(redactSecrets("ओटीपी ४८२९१३ है").text).toBe("ओटीपी ••• है");
    expect(redactSecrets("OTP ৪৮২৯১৩").text).toBe("OTP •••");
    expect(redactSecrets("OTP ௪௮௨௯௧௩").text).toBe("OTP •••");
  });
  it("keeps money amounts and dates used in lessons", () => {
    expect(redactSecrets("₹5,000 and ₹1,00,000 on 2026-11-03")).toEqual({ text: "₹5,000 and ₹1,00,000 on 2026-11-03", redacted: false });
  });
  it("hides password-like words that mix letters and digits", () => {
    const r = redactSecrets("my password is Ram@1985 ok");
    expect(r.text).toBe("my password is ••• ok");
    expect(r.redacted).toBe(true);
  });
  it("does not touch normal words or the reporting website", () => {
    expect(redactSecrets("visit cybercrime.gov.in or call 1930").redacted).toBe(false);
  });
});

describe("audit Task 7: spelled-out digits and money amounts", () => {
  it.each([
    "otp is four eight two nine one seven",
    "my pin is four eight two nine",
    "OTP chaar aath do nau ek saat",
    "otp char aath be nav",
    "ओटीपी चार आठ दो नौ",
    "ઓટીપી ચાર આઠ બે નવ છે",
    "code is nine nine zero one",
  ])("hides spelled-out digits: %s", (text) => {
    const r = redactSecrets(text);
    expect(r.redacted).toBe(true);
    expect(r.text).toContain("•••");
    expect(r.text).not.toMatch(/\b(?:four eight|chaar aath|char aath|nine nine)\b|चार आठ|ચાર આઠ/);
  });
  it("keeps words that are not a run of 4 digits", () => {
    expect(redactSecrets("I have two sons and one daughter").redacted).toBe(false);
    expect(redactSecrets("one two three").redacted).toBe(false);
  });
  it("keeps an amount after Rs / ₹ / rupees so lost money reaches the safety check", () => {
    expect(redactSecrets("I lost Rs 25000 on 12 March 2026").text).toBe("I lost Rs 25000 on 12 March 2026");
    expect(redactSecrets("₹25000 was debited").text).toBe("₹25000 was debited");
    expect(redactSecrets("I lost 20000 rupees").text).toBe("I lost 20000 rupees");
    expect(redactSecrets("મારા 15000 રૂપિયા કપાઈ ગયા").text).toBe("મારા 15000 રૂપિયા કપાઈ ગયા");
    expect(redactSecrets("मेरे 5000 रुपये कट गए").text).toBe("मेरे 5000 रुपये कट गए");
  });
  it("still hides a 4–8 digit run near otp / pin / cvv / code, even next to rupees", () => {
    expect(redactSecrets("my otp is 4 8 2 9 1 7").text).toBe("my otp is •••");
    expect(redactSecrets("otp 482913 for Rs 5000").text).not.toContain("482913");
    expect(redactSecrets("pin 4829 rupees").text).not.toContain("4829");
  });

  it("hides a password said as an ordinary word, in three ways of saying it", () => {
    for (const [t, secret] of [["my password is mango", "mango"], ["Password: sunflower", "sunflower"], ["passcode was tiger please", "tiger"], ["મારો પાસવર્ડ કેરી છે", "કેરી"], ["maro password keri chhe", "keri"]] as const) {
      const r = redactSecrets(t);
      expect(r.text, t).not.toContain(secret);
      expect(r.redacted).toBe(true);
    }
  });
  it("leaves sentences about passwords alone", () => {
    for (const t of ["my password is wrong", "a password is private", "password is never shared", "પાસવર્ડ ખાનગી છે", "પાસવર્ડ કોઈને ન આપો", "the password is not working"]) {
      expect(redactSecrets(t).text).toBe(t);
    }
  });
});
