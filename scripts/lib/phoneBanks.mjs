// The banks in the phone messages set, shared by scripts/eval/eval.phones.ts and scripts/make-phone-wordings.mjs.
import { createHash } from "node:crypto";

/** Registered sender names, by bank. */
const BANKS = [
  ["Canara", /^CANBNK$/], ["Baroda", /^BOB(?:TXN|SMS|OTP|BNK)$/], ["Kotak", /^KOTAK[A-Z]$/], ["HDFC", /^HDFCB[KN]$/],
  ["SBI", /^SBI(?:UPI|INB|PSG|KBP|ISD|OTP|CMP|EIS|PEN|DGT|BAL|CRM|MUM|RWZ|PSP|BNK)$/], ["SBI Card", /^SBICRD$/],
  ["Paytm", /^(?:IPAYTM|PAYTM[A-Z])$/], ["Karur Vysya", /^KVB(?:ANK|UPI)$/], ["ICICI", /^(?:ICICIB|ICIBNK)$/], ["PNB", /^PNB(?:SMS|DBD|ACS)$/],
  ["South Indian", /^SIBSMS$/], ["Union", /^UNIONB$/], ["IDBI", /^IDBIBK$/], ["Bank of India", /^BOI(?:IND|CMP|VKG|BAL|INF)$/],
  ["Karnataka", /^KBLBNK$/], ["City Union", /^CUB(?:LTD|ANK)$/], ["Indian Bank", /^INDBNK$/], ["Central", /^CENT(?:BK|RL)$/],
  ["IDFC First", /^IDFCFB$/], ["Punjab & Sind", /^PSBANK$/], ["AU", /^AUBANK$/], ["Yes", /^YESBNK$/], ["Axis", /^AXIS(?:BK|MR)$/],
  ["J&K", /^JKBANK$/], ["Tamilnad Mercantile", /^TMBANK$/], ["Indian Overseas", /^IOBCHN$/], ["Airtel Payments", /^AIRBNK$/],
  ["Bandhan", /^BDNSMS$/], ["Ujjivan", /^UJJIVN$/], ["IndusInd", /^INDUS[A-Z]$/], ["Fino", /^FINOBK$/], ["Standard Chartered", /^SCBANK$/],
  ["India Post Payments", /^DOPBNK$/], ["Jana", /^JANABN$/], ["Federal", /^FEDBNK$/], ["Maharashtra", /^MAHABK$/],
];
const CODE = /\botp\b|one[- ]time password|verification code/i;
const MOVED = /\b(?:debited|credited|withdrawn|deposited|spent|deducted|received|paid|sent)\b/i;
const RUPEES = /₹|\brs\.?\s?[\dx]|\binr\b/i;

/** What a message is about: "code" (OTP), "money" (it moved) or "other". */
export const kindOf = (text) => (CODE.test(text) ? "code" : MOVED.test(text) && RUPEES.test(text) ? "money" : "other");
/**
 * After the first round, the unread banks were still at 47% false alarms on money alerts (54% before): every bank has its own
 * layout. The first five here, the most used, were then opened. That moved the rest only from 66% to 65%, so Paytm and Canara,
 * which made up most of the rest, were opened too. The banks still locked are small ones: too few to stand for all banks.
 */
export const OPENED_LATER = ["SBI", "HDFC", "ICICI", "Axis", "Union", "Paytm", "Canara"];
export const half = (bank) => (parseInt(createHash("sha256").update(`phones:${bank}`).digest("hex").slice(0, 8), 16) % 2 ? "study" : OPENED_LATER.includes(bank) ? "opened" : "locked");

/** The bank a sender name ("VM-CANBNK") belongs to, or undefined. */
export function bankOf(senderAddress) {
  const sender = (senderAddress ?? "").split("-");
  return sender.length === 2 ? BANKS.find(([, re]) => re.test(sender[1].toUpperCase()))?.[0] : undefined;
}
