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
    // Layouts seen on real phones, with made-up details
    "Rs.313 Credited to A/c ...0000 thru UPI/212000000005 by 9800000009_payt. Total Bal:Rs.2158.58CR. Avlbl Amt:Rs.2158.58(08-05-2026 17:11:06) - ABC Bank",
    "Rs.170 transferred from A/c ...0000 to:UPI/21300000070. Total Bal:Rs.3586.5CR. Avlbl Amt:Rs.3586.5(10-05-2026 13:00:19) - ABC Bank",
    "ABC Bank A/c NN70000 debited for INR 160.00 thru UPI. Bal INR 1222.52 (incl. of chq in clg) as of 29 APR 22:35hr. If not used by you, call 18000000000",
    "Savings No XXXXXXXX00 debited with INR 420.00 towards TO POS:44000009-TEST CINEMA: on 21-APR-2026.Avl Bal 3645",
    "Your a/c XXXXXXXXXXXX0000 is credited Rs. 200.00 from TEST NAME on 5/2/2026 9:24:04 PM.info :UPI/P2A/212000000075 -ABC",
    "A/c 3XXXXX0000 debited by Rs. 65 Total Bal: Rs. 272.76 CR Clr Bal: Rs. 272.76 CR. Call 1800000000 if txn not done by you to block account/card.-ABC",
    "x030000x withdrawn for Rs.500.00/- ATM-CWDR/TEST -Balance is Rs.876.48 (30-04-2026 08:34:50) -ABC Bank",
    "Your OTP is:514000 at 01:03:52 PM on 02-03-2026 for Recurring Deposit Opening. DO NOT SHARE THE OTP WITH ANYONE. BANK NEVER CALLS TO VERIFY OTP -ABC Bank",
    "Dear SBI User, your A/c X0000-debited by Rs60.0 on 04May26 transfer to TEST NAME Ref No 212400000036. If not done by u, fwd this SMS to 9223008333/Call 1800111109 or 09449112211 to block UPI -SBI",
    "Rs.100.00 paid thru A/C XX0000 on 03-5-26 12:23:59 to TEST SHOP, UPI Ref 212000000062. If not done, SMS BLOCKUPI to 9200000000.-ABC Bank",
    "UPDATE: INR 50,000.00 debited from ABC Bank XX0000 on 03-FEB-26. Info: 2356/1124, TEST NAME - CASH W/D - TEST. Avl bal:INR 92,761.44",
    "Your SB A/c *0000 Credited for Rs:100 on 27-03-2026 12:36:48 by NEFT/TEST PAYMENTS IN.UTR:N086000000000154 Avl Bal Rs:800.59 -ABC Bank",
    "OTP for online purchase of Rs. 150.00 at TEST SHOP thru ABC Bank Debit Card 5000*****00 is 724000. Do not share this with anyone.",
    "Dear Customer, never share your Card No./CVV/Expiry Date/PIN/Password/OTP with anyone. Bank never asks such info. -ABC Bank",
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
    "Rs 9,999 debited from A/c ...1234. SMS BLOCK your PIN and card number to 9812345678",
    "Dear SBI User, your A/c X0000-debited by Rs60.0 on 04May26 transfer to TEST NAME Ref No 212400000036. If not done by u, fwd this SMS to 9812345678/Call 1800111109 to block UPI -SBI",
    "UPDATE: your ABC Bank XX0000 is debited INR 50,000.00. To stop it, transfer to 9812345678@ybl",
    "Rs.100.00 paid thru A/C XX0000 on 03-5-26 12:23:59 to TEST SHOP. If not done, call 9812345678.-ABC Bank",
    "Received Rs.5000 in your a/c 91XX0000 from TEST NAME on 6-5-2026. Sent wrongly, please send back to 9812345678@ybl",
    "Tell the OTP to approve the refund of Rs 5,000. Your OTP is 514000",
    "TEST PAY has requested money on your UPI app. On approving the request, INR 99.00 will be debited from your A/c - ABC Bank",
    "Rs 9,999 debited from A/c ...1234. Call 9812345678 to block your card",
    "Rs 5,000 credited to A/c ...1234 by shop@ybl. Total Bal:Rs 5,200. Pay it back to 9812345678@ybl",
    "Never share your OTP with anyone. Bank never asks for OTP. Call 9812345678 to verify your account",
    "Never share your PIN or OTP with anyone. Tell it only to our officer. -ABC Bank",
    "Dear Customer, never share your OTP with anyone. Update your KYC at http://abc-kyc.xyz",
    "Your OTP is:514000 for Card Less Cash. Bank calls to verify OTP, please tell our staff",
    "123456 is your OTP for Rs 5,000. Send it to our officer to stop the payment",
  ])("%s", (text) => expect(["stop", "caution"]).toContain(verdict(text)));
});

it("a reminder must name a code or a card, not just say 'do not share'", () => {
  expect(verdict("Ok sorry play don't share, any details")).toBe("cant_tell");
});

it("does not take run-on words for a web address, and still finds real ones", () => {
  expect(checkLinks("EMI.Avl Bal Rs. 1,248.78.To dispute, credited.IMPS, shop.one@axl")).toEqual([]);
  expect(checkLinks("pay at evil.to/x or sbi.co.in@evil.example").map((l) => l.host)).toEqual(["evil.to", "evil.example"]);
  expect(checkLinks("9:24:04 PM.info :UPI, 12:57:53.EMPID, Ref.No:21298, is valid for 5 mins.The OTP")).toEqual([]);
  expect(checkLinks("open 777.xyz or 163.com or 50.click").map((l) => l.host)).toEqual(["777.xyz", "163.com", "50.click"]);
});
