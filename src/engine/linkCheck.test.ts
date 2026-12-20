import { describe, expect, it } from "vitest";
import { analyseUrl, checkLinks, hasStrongLinkSign } from "./linkCheck";

describe("link checker (rules, no AI)", () => {
  it("flags shorteners, IP hosts, odd endings, lookalikes, punycode, @ tricks and APKs", () => {
    expect(analyseUrl("bit.ly/3kYc9Hd")?.reasons).toContain("shortener");
    expect(analyseUrl("http://103.88.21.7/refund")?.reasons).toEqual(expect.arrayContaining(["ip_address", "not_https"]));
    expect(analyseUrl("kyc-update.live")?.reasons).toContain("odd_tld");
    expect(analyseUrl("sbi-kyc-verify.top/login")?.reasons).toEqual(expect.arrayContaining(["bank_lookalike", "odd_tld"]));
    expect(analyseUrl("icici-netbanking-secure.com")?.reasons).toContain("bank_lookalike");
    expect(analyseUrl("xn--paytm-kyc-9za.com")?.reasons).toContain("punycode");
    expect(analyseUrl("https://www.onlinesbi.sbi@sbi-login-help.top/verify")?.reasons).toContain("userinfo");
    expect(analyseUrl("example.com/sbi-rewards.apk")?.reasons).toContain("apk");
    expect(analyseUrl("https://chat.whatsapp.com/AbC")?.reasons).toContain("messaging_link");
  });

  it("does not call a real bank domain a lookalike (but never calls any link safe)", () => {
    expect(analyseUrl("https://onlinesbi.sbi")?.reasons).toEqual([]);
    expect(analyseUrl("https://www.hdfcbank.com/personal")?.reasons).toEqual([]);
    expect(analyseUrl("https://cybercrime.gov.in")?.reasons).toEqual([]);
  });

  it("finds links inside text and ignores amounts and abbreviations", () => {
    const f = checkLinks("Pay Rs.500 now at http://sbi-pay.top/x or bit.ly/abc, e.g. today.");
    expect(f.map((x) => x.host)).toEqual(["sbi-pay.top", "bit.ly"]);
    expect(checkLinks("My pension of Rs. 15,000 came today.")).toEqual([]);
    expect(hasStrongLinkSign(f)).toBe(true);
    expect(hasStrongLinkSign(checkLinks("tinyurl.com/x"))).toBe(false);
  });
});
