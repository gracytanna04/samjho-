// How often does Samjho raise a FALSE ALARM on genuine Indian bank messages? Rules only, no AI call.
//   git clone https://github.com/sarim2000/pennywiseai-tracker <folder>
//   git -C <folder> checkout 74750215de75dbe04692ade8b1a07a8bcc107f7f
//   BANK_FORMATS_DIR=<folder>/parser-core npm run eval:genuine
//
// PennyWise is an open-source app that reads bank SMS. Its tests hold the wording that banks send, with sample names,
// numbers and amounts. The wording is what our rules read. Its licence is AGPL-3.0, so nothing is copied into this
// project: the messages are read from that folder, and the report holds counts only.
//
// Half of the BANKS are "locked": their messages are scored but never read, so the rules cannot be fitted to them.

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { decideHybrid } from "@/engine/hybrid";
import { detectionMetrics } from "@/engine/metrics";
import { likelyRange } from "@/engine/realMessages";
import { detectScamShape } from "@/engine/scamShape";
import { outDir } from "./lib";

const DIR = process.env.BANK_FORMATS_DIR;
/** Test files of Indian banks, cards and wallets. The project covers many other countries too. */
const INDIAN =
  /IDBI|YesBank|IndianBank|HDFC|FederalBank|ICICI|IDFC|Equitas|SBI|Saraswat|Axis|StandardCharteredBank|BankOfIndia|Bandhan|IndusInd|Dhanlaxmi|SouthIndian|Kotak|Kerala|AUBank|PNB|Canara|Baroda|UnionBank|Overseas|Karnataka|Karur|CityUnion|Jio|Airtel|Paytm|Juspay|OneCard|Jupiter|UCO|Maharashtra|JK|Tamilnad|IPPB|DOPBank|Slice|HSBC|RBL|DBS|Ujjivan|Utkarsh|Suryoday|SVC|WBSCBL|PayZapp|Jana|NSDL|PhonePe|Cred|Apollo/;
const RUPEES = /₹|\brs\.?\s?[\dx]|\binr\b/i;

function kotlinStrings(source: string): string[] {
  const literal = /"""([\s\S]*?)"""|"((?:\\.|[^"\\])*)"/g;
  return [...source.matchAll(/(?:message|body|sms|text)\s*=\s*((?:(?:"""[\s\S]*?"""|"(?:\\.|[^"\\])*")\s*(?:\+\s*)?)+)/gi)].map((m) =>
    [...m[1].matchAll(literal)]
      .map((l) => l[1] ?? l[2])
      .join("")
      .replace(/\\u([0-9a-f]{4})/gi, (_x, h: string) => String.fromCharCode(parseInt(h, 16)))
      .replace(/\\n/g, " ")
      .replace(/\\(.)/g, "$1")
      .replace(/\s+/g, " ")
      .trim(),
  );
}

it("genuine bank messages", () => {
  if (!DIR || !existsSync(DIR)) throw new Error("Set BANK_FORMATS_DIR. See the top of scripts/eval/eval.genuine.ts.");
  const seen = new Set<string>();
  const rows = readdirSync(DIR, { recursive: true, encoding: "utf8" })
    .filter((f) => /Test[^/]*\.kt$/.test(f) && INDIAN.test(path.basename(f)))
    .sort()
    .flatMap((f) => {
      const bank = path.basename(f, ".kt").replace(/^Test|ParserTest$|Parser$/g, "");
      const half = parseInt(createHash("sha256").update(bank).digest("hex").slice(0, 8), 16) % 2 ? "study" : "locked";
      return kotlinStrings(readFileSync(path.join(DIR, f), "utf8"))
        .filter((t) => t.length >= 40 && RUPEES.test(t) && !seen.has(t) && seen.add(t))
        .map((text) => ({ bank, half, text, label: "safe" as const, verdict: decideHybrid({ text, lang: "en" }).verdict }));
    });
  expect(rows.length).toBeGreaterThan(100);

  const line = (name: string, r: typeof rows) => {
    const m = detectionMetrics(r);
    const range = likelyRange(m.fp, m.safe)!;
    return `| ${name} | ${m.safe} | ${m.tn} | ${m.safeUnsure} | ${m.matrix.safe.caution} | ${m.matrix.safe.stop} | ${((100 * m.fp) / m.safe).toFixed(1)}% (likely ${Math.round(range[0] * 100)}–${Math.round(range[1] * 100)}%) |`;
  };
  const report = [
    "# False alarms on genuine bank messages",
    "",
    "Made by `npm run eval:genuine`. Rules only, no AI. Counts only: no message text is copied here.",
    "",
    `${rows.length} messages in the wording of ${new Set(rows.map((r) => r.bank)).size} Indian banks, cards and wallets, from the tests of the open-source app [PennyWise](https://github.com/sarim2000/pennywiseai-tracker) (AGPL-3.0).`,
    "",
    "| Messages | Count | Looks normal | NOT SURE | CAUTION | STOP | False alarm |",
    "| --- | --- | --- | --- | --- | --- | --- |",
    line("All", rows),
    line("Locked banks (never read)", rows.filter((r) => r.half === "locked")),
    line("Study banks", rows.filter((r) => r.half === "study")),
    "",
    `The shapes in \`src/engine/scamShape.ts\` touch ${rows.filter((r) => detectScamShape(r.text).length).length} of them.`,
    "",
    "What this does not show:",
    "",
    "- These are the banks' own wordings with sample details, kept by app developers. They are not messages collected from people's phones, and some were edited to test the app.",
    "- Nearly all are about money moving. KYC reminders, offers and account notices are rare here.",
    "- All are in English.",
    "",
  ].join("\n");
  console.log(report);
  writeFileSync(`${outDir}/GENUINE_MESSAGES_TEST.md`, report);
  if (process.env.SHOW_STUDY) for (const r of rows) if (r.half === "study" && r.verdict !== "safe_looking") console.log(`${r.verdict} [${r.bank}] ${r.text}`);
});
