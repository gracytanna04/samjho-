import { describe, expect, it } from "vitest";
import { decideHybrid } from "./hybrid";
import { checkLinks } from "./linkCheck";

// Made-up details in the layouts that banks use. See scripts/eval/eval.genuine.ts for the larger test.
const verdict = (text: string) => decideHybrid({ text, lang: "en" }).verdict;

describe("an ordinary bank alert is not a warning", () => {
  it.each([
    "ABC Bank Acct XX123 debited for Rs 180.00 on 10-Nov-25; TEA STALL credited. UPI:568000004081. Call 18002662 for dispute. SMS BLOCK 123 to 9200000000.",
    "ABC Bank Acc XX710 debited Rs. 8,927.00 on 07-Jun-26 InfoBIL*Auto Loan.Avl Bal Rs. 1,248.78.To dispute call 18002662",
    "ABC Bank Acct XX111 debited with Rs 5000 on 15-Jan-26 & Acct XX222 credited. NEFT RRN ZX9870000210.",
    "Rs.500 debited from A/c X0000 on 13Sep25. Avl Bal Rs.1000. If not done by you, contact customer care.",
    "E-Mandate! Rs.299.00 will be deducted on 15/04/26 for StreamingApp UMN test@ybl",
    "Your A/c No.XXXX1111 is debited with Rs.70.00 on 15-10-2026 and A/c linked to test.shop@axl is credited (UPI Ref No.665400000002).",
    "123456 is One-Time Password for INR 478.00 transaction at TEST SHOP using Card XX1234. OTPs are SECRET. DO NOT disclose",
  ])("%s", (text) => expect(verdict(text)).toBe("safe_looking"));
});

describe("a fake alert still gets a warning", () => {
  it.each([
    "Rs 9,999 debited from A/c XX1234. Avl Bal Rs 20. Not you? Call 9812345678 immediately",
    "Rs 9,999 debited from A/c XX1234 on 10-Nov-25. If not done by you call 9812345678",
    "Rs 9,999 debited from A/c XX1234. To cancel click http://refund-help.xyz/a",
    "Rs 4,999 will be deducted on 15/04/26 for your autopay. To cancel share the OTP",
    "Your account is debited Rs 500 on 10-Nov-25. Install the app to get a refund",
    "Rs 9,999 debited from A/c XX1234. SMS BLOCK 123 to 9200000000 or call 9812345678",
    "123456 is your OTP for Rs 5,000. Send it to our officer to stop the payment",
  ])("%s", (text) => expect(["stop", "caution"]).toContain(verdict(text)));
});

it("does not take run-on words for a web address, and still finds real ones", () => {
  expect(checkLinks("EMI.Avl Bal Rs. 1,248.78.To dispute, credited.IMPS, shop.one@axl")).toEqual([]);
  expect(checkLinks("pay at evil.to/x or sbi.co.in@evil.example").map((l) => l.host)).toEqual(["evil.to", "evil.example"]);
});
