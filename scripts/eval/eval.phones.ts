// How often does Samjho raise a FALSE ALARM on bank messages that reached real Indian phones? Rules only, no AI call.
//   Download https://www.kaggle.com/datasets/dshah1612/sms-data (CC0) and unzip it outside this project.
//   PHONE_SMS=<folder>/SMS-Data.csv npm run eval:phones
//
// The file holds the messages of 93 phones of delivery riders, from 2022. They are people's own messages, with names and
// numbers in them, so no text is copied into this project and the report holds counts only.
//
// Nobody labelled these messages. The sender decides: a registered sender name that belongs to a bank ("VM-CANBNK") counts
// as genuine. Scammers use such names rarely, but it can happen, so a few of these may not be genuine.
//
// Half of the BANKS are "locked": their messages are scored but never read, so the rules cannot be fitted to them.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { decideHybrid } from "@/engine/hybrid";
import { detectionMetrics } from "@/engine/metrics";
import { likelyRange } from "@/engine/realMessages";
import { parseCsv } from "../lib/csv.mjs";
import { outDir } from "./lib";

const FILE = process.env.PHONE_SMS;
/** Registered sender names, by bank. */
const BANKS: [string, RegExp][] = [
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

const kindOf = (text: string) => (CODE.test(text) ? "code" : MOVED.test(text) && RUPEES.test(text) ? "money" : "other");
/**
 * After the first round, the unread banks were still at 47% false alarms on money alerts (54% before): every bank has its own
 * layout. The first five here, the most used, were then opened. That moved the rest only from 66% to 65%, so Paytm and Canara,
 * which made up most of the rest, were opened too. The banks still locked are small ones: too few to stand for all banks.
 */
const OPENED_LATER = ["SBI", "HDFC", "ICICI", "Axis", "Union", "Paytm", "Canara"];
const half = (bank: string) => (parseInt(createHash("sha256").update(`phones:${bank}`).digest("hex").slice(0, 8), 16) % 2 ? "study" : OPENED_LATER.includes(bank) ? "opened" : "locked");

it("bank messages from real phones", () => {
  if (!FILE || !existsSync(FILE)) throw new Error("Set PHONE_SMS. See the top of scripts/eval/eval.phones.ts.");
  const body: Record<string, string>[] = parseCsv(readFileSync(FILE, "utf8"));
  // The same wording with other numbers or another payment address counts once per bank.
  const seen = new Set<string>();
  const rows = body.flatMap((r) => {
    const sender = (r.senderAddress ?? "").split("-");
    const bank = sender.length === 2 && BANKS.find(([, re]) => re.test(sender[1].toUpperCase()))?.[0];
    const text = (r.text ?? "").replace(/\s+/g, " ").trim();
    if (!bank || text.length < 30) return [];
    const wording = `${bank}|${text.toLowerCase().replace(/\S+@\S+/g, "@").replace(/[\dx*]+/g, "0")}`;
    if (seen.has(wording)) return [];
    seen.add(wording);
    return [{ bank, half: half(bank), kind: kindOf(text), text, label: "safe" as const, verdict: decideHybrid({ text, lang: "en" }).verdict }];
  });
  expect(rows.length).toBeGreaterThan(1000);

  const line = (name: string, r: typeof rows) => {
    const m = detectionMetrics(r);
    const range = likelyRange(m.fp, m.safe)!;
    return `| ${name} | ${m.safe} | ${m.tn} | ${m.safeUnsure} | ${m.matrix.safe.caution} | ${m.matrix.safe.stop} | ${((100 * m.fp) / m.safe).toFixed(1)}% (likely ${Math.round(range[0] * 100)}–${Math.round(range[1] * 100)}%) |`;
  };
  const table = (h: string) => {
    const r = rows.filter((x) => x.half === h);
    return [
      line("Money moved", r.filter((x) => x.kind === "money")),
      line("A code (OTP)", r.filter((x) => x.kind === "code")),
      line("Everything else: offers, reminders, notices", r.filter((x) => x.kind === "other")),
      line("**All**", r),
    ];
  };
  const header = ["| Messages | Count | Looks normal | NOT SURE | CAUTION | STOP | False alarm |", "| --- | --- | --- | --- | --- | --- | --- |"];
  const banks = (h: string) => new Set(rows.filter((r) => r.half === h).map((r) => r.bank)).size;
  const report = [
    "# False alarms on bank messages from real phones",
    "",
    "Made by `npm run eval:phones`. Rules only, no AI. Counts only: no message text is copied here.",
    "",
    `${rows.length} different wordings from ${new Set(rows.map((r) => r.bank)).size} Indian banks and wallets, out of ${body.length} messages on 93 phones of delivery riders ([SMS-Data on Kaggle](https://www.kaggle.com/datasets/dshah1612/sms-data), CC0, 2022).`,
    "",
    `## Locked banks (${banks("locked")}, never read)`,
    "",
    ...header,
    ...table("locked"),
    "",
    `## Banks opened in the second and third round (${banks("opened")}: ${OPENED_LATER.join(", ")})`,
    "",
    ...header,
    ...table("opened"),
    "",
    `## Study banks (${banks("study")})`,
    "",
    ...header,
    ...table("study"),
    "",
    "What this does not show:",
    "",
    "- **Results on the banks we read say nothing about other banks.** Before any of them was read, the first round of fixes moved the 15 unread banks from 54.1% to 47.3% false alarms on money alerts. Expect that kind of result on a bank that is not in this list.",
    "- Nobody labelled these messages. A message counts as genuine because its registered sender name belongs to a bank.",
    "- They are from 2022, from delivery riders. They are not from older people, and banks have changed some wordings since.",
    "- An offer with a link counts as a false alarm here when Samjho warns about it, although some care with such links is good advice.",
    "- Almost all are in English.",
    "",
  ].join("\n");
  console.log(report);
  if (process.env.BY_BANK) writeFileSync(process.env.BY_BANK, JSON.stringify(rows.map((r) => [r.half, r.bank, r.kind, r.verdict])));
  writeFileSync(`${outDir}/PHONE_MESSAGES_TEST.md`, report);
  if (process.env.STUDY_OUT) writeFileSync(process.env.STUDY_OUT, rows.filter((r) => r.half !== "locked").map((r) => `${r.verdict} [${r.bank}/${r.kind}] ${r.text}\n`).join(""));
}, 300_000);
