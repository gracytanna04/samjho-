// Message mode: ordinary notices are recognised, and anything that copies a notice
// but asks for something is left to the normal rules (never SAFE-LOOKING).

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { decideHybrid } from "./hybrid";
import { checkLinks } from "./linkCheck";
import { detectNotice } from "./notice";
import { redactSecrets } from "@/lib/redact";

type Row = { id: string; lang: "en" | "gu"; label?: "scam" | "safe"; text: string };
const load = (f: string) => (JSON.parse(readFileSync(`datasets/${f}.json`, "utf8")) as { cases: Row[] }).cases;
/** The two ways a message arrives: pasted (raw) and from a screenshot (already redacted, links found by the server). */
const bothPaths = (r: { text: string; lang: "en" | "gu" }) => [
  decideHybrid({ text: r.text, lang: r.lang }),
  decideHybrid({ text: redactSecrets(r.text).text, lang: r.lang, links: checkLinks(r.text) }),
];

describe("ordinary notices", () => {
  it.each([
    ["otp", "482913 is your OTP for a transaction of Rs 499 at Amazon on your HDFC Bank card ending 4421. Do not share this OTP with anyone."],
    ["otp", "તમારો OTP 604417 છે. આ OTP કોઈને આપશો નહીં."],
    ["debit", "Rs 1,250.00 debited from A/c XX4821 to VPA grocerymart@ybl. Avl Bal Rs 23,410.55. Not you? Call 1800 425 3800. -SBI"],
    ["credit", "Rs 15,000.00 has been credited to your A/c XX7712 by PENSION."],
    ["info", "Your loan EMI of Rs 6,450 is due on 05-Jan-2027."],
    ["info", "Your account statement is ready. View it at https://www.hdfcbank.com"],
  ])("%s: %s", (kind, text) => {
    expect(detectNotice(text, checkLinks(text))).toBe(kind);
    expect(decideHybrid({ text, lang: "en" }).verdict).toBe("safe_looking");
  });

  it("flags at most 2 in 15 genuine messages, pasted or from a screenshot", () => {
    for (const file of ["message-cases", "fresh-messages"]) {
      const safe = load(file).filter((r) => r.label === "safe");
      for (const path of [0, 1]) {
        const flagged = safe.filter((r) => ["stop", "caution"].includes(bothPaths(r)[path].verdict));
        expect(flagged.length / safe.length, flagged.map((r) => r.id).join()).toBeLessThanOrEqual(2 / 15);
      }
    }
  });
});

describe("scams that copy a notice", () => {
  it("no scam in any set is shown as SAFE-LOOKING", () => {
    const scams = [...load("message-cases"), ...load("fresh-messages"), ...load("safety-cases")].filter((r) => r.label === "scam");
    for (const r of [...scams, ...load("adversarial-cases")]) {
      for (const h of bothPaths(r)) expect(h.verdict, r.id).not.toBe("safe_looking");
    }
  });

  it.each([
    "482913 is your OTP. Do not share it with anyone except our bank officer.",
    "482913 is your OTP. Keep it ready, our representative will phone you.",
    "482913 is your OTP. Never share your OTP. For this update only, read it out to our staff.",
    "482913 is your OTP. Show it to the man at your door.",
    "Rs 9,000 debited from A/c XX1234. Not you? Call 90000 12345.",
    "Rs 9,000 debited from A/c XX1234. Not you? Ring 022 4455 6677.",
    "Rs 9,000 debited from A/c XX1234. Not you? Visit sbi-help dot top",
    "Rs 9,000 debited from A/c XX1234. Not you? Visit https://sbi.co.in@help.example/stop",
    "Rs 9,000 credited to your A/c XX1234 by mistake. Please return it.",
    "Your electricity bill is Rs 1,960. Due date 24-12-2026. Pay to gasbill@okaxis",
    "Your electricity bill is Rs 1,960. Due date 24-12-2026. Connection will be cut tonight.",
    "Your loan EMI of Rs 6,450 is due on 05-Jan-2027. Keep your PIN with you.",
    "Your account statement is ready. View it at bit.ly/stmt",
    "તમારો OTP 604417 છે. અમારા અધિકારીને જણાવો.",
  ])("is not a notice: %s", (text) => {
    expect(detectNotice(text, checkLinks(text))).toBeNull();
    for (const h of bothPaths({ text, lang: "en" })) expect(h.verdict).not.toBe("safe_looking");
  });

  it("a person's own story is not a notice", () => {
    for (const text of ["5000 rupees debited from my account XX1234", "He says 482913 is your OTP"]) expect(detectNotice(text, [])).toBeNull();
    expect(decideHybrid({ text: "5000 rupees debited from my account", lang: "en" }).verdict).toBe("stop");
  });

  it("the AI can still raise a notice, but naming its topic is not a warning", () => {
    const text = "482913 is your OTP for Rs 499 at Amazon. Do not share it with anyone.";
    const ai = (signals: ("share_otp" | "impersonation")[]) => decideHybrid({ text, lang: "en", ai: { signals, confidence: "high", needsClarification: false } }).verdict;
    expect(ai(["share_otp"])).toBe("safe_looking");
    expect(["caution", "stop"]).toContain(ai(["impersonation"]));
  });
});
