import { describe, expect, it } from "vitest";
import { parseBrand } from "./brand";

describe("white-label partner settings", () => {
  it("defaults to plain Samjho", () => expect(parseBrand({})).toEqual({ appName: "Samjho", partner: null }));
  it("accepts a partner with a valid helpline and https link, and drops bad values", () => {
    expect(parseBrand({ NEXT_PUBLIC_PARTNER_NAME: "Example Bank", NEXT_PUBLIC_PARTNER_HELPLINE: "1800-123-4567", NEXT_PUBLIC_PARTNER_URL: "https://example.bank.in" }).partner)
      .toEqual({ name: "Example Bank", helpline: "18001234567", url: "https://example.bank.in" });
    expect(parseBrand({ NEXT_PUBLIC_PARTNER_NAME: "<b>X</b>", NEXT_PUBLIC_PARTNER_HELPLINE: "call us", NEXT_PUBLIC_PARTNER_URL: "javascript:alert(1)" }).partner)
      .toEqual({ name: "bX/b", helpline: null, url: null });
  });
});
