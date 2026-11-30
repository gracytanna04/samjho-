// Prints the Check verdict for every audit acceptance input (used for the before/after report).
// Run: PROBE_OUT=out.txt npx vitest run --config scripts/audit/vitest.audit.mts scripts/audit/probe-safety.probe.ts
import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { analyseSituation } from "@/engine/safety";

const CASES: [string, "en" | "gu"][] = [
  ["Is online shopping safe for me?", "en"],
  ["What is happiness", "en"],
  ["what is a spinning wheel", "en"],
  ["My EMI installment was deducted on time", "en"],
  ["My home loan got approved by the branch manager", "en"],
  ["I want to confirm my first payment", "en"],
  ["I want to file an FIR for theft", "en"],
  ["I scanned the vegetable shop QR and entered my PIN to pay", "en"],
  ["I went to the branch to open a fixed deposit", "en"],
  ["Someone called and asked for my OTP", "en"],
  ["A bank employee says he needs my UPI PIN to verify me", "en"],
  ["Someone asked for the numbers on the back of my card", "en"],
  ["Someone on WhatsApp sent a QR code and said scan it to receive 5000", "en"],
  ["A caller asked me to install AnyDesk so he can help with my refund", "en"],
  ["કોઈએ ફોન કરીને મારો ઓટીપી માંગ્યો", "gu"],
  ["મારા ખાતામાંથી પૈસા કપાઈ ગયા", "gu"],
  ["My son sent me money on UPI. Do I need my PIN to receive it?", "en"],
  ["I updated my KYC at the branch last week", "en"],
  ["I got an SMS that my KYC must be updated", "en"],
  ["I lost 20000 rupees after a call", "en"],
  ["I shared my OTP by mistake, what do I do now?", "en"],
  ["મેં ભૂલથી ઓટીપી આપી દીધો", "gu"],
  ["A man asked me to read out the 6 digit number that came on my phone", "en"],
  ["I got a call about a credit card upgrade, they want the number that came on SMS", "en"],
  ["The 6 digit number on my electricity bill", "en"],
  ["A call from TRAI says my number will be disconnected in 2 hours", "en"],
  ["They asked for my Aadhaar number and a photo on WhatsApp", "en"],
  ["મેસેજ આવ્યો કે તમારું ખાતું ફ્રીઝ થઈ જશે", "gu"],
];

it("prints", () => {
  const lines = CASES.map(([text, lang]) => {
    const r = analyseSituation(text, lang);
    return `${text} | ${r.level} | steps: ${r.stepIds.join(",")} | signs: ${r.detected.join(",")}`;
  });
  writeFileSync(process.env.PROBE_OUT ?? "probe-safety.txt", lines.join("\n") + "\n");
});
