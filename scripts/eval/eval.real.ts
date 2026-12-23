// Scores Samjho on REAL messages (rules only, no AI call):   npm run eval:real
//   1. datasets/real/public-scams-india.json   real scams that people reported, from a public research set
//   2. datasets/private/messages.csv           the filled collection sheet, if it is there (never in git)
// The report holds counts only, no message text. Rules are never tuned on set 2 or on the locked half of set 1.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { decideHybrid, type Verdict } from "@/engine/hybrid";
import { detectionMetrics, fmtPct, recallByCategory, type LabelledVerdict } from "@/engine/metrics";
import { likelyRange, readSheet } from "@/engine/realMessages";
import { parseCsv } from "../lib/csv.mjs";
import { load, outDir, type Row } from "./lib";

const PUBLIC = "datasets/real/public-scams-india.json";
const SHEET = "datasets/private/messages.csv";

const judge = <T extends { text: string; lang: "en" | "gu" }>(rows: T[]): (T & { verdict: Verdict })[] => rows.map((r) => ({ ...r, verdict: decideHybrid({ text: r.text, lang: r.lang }).verdict }));
const rate = (k: number, n: number) => {
  const r = likelyRange(k, n);
  return r ? `${k} of ${n} (${fmtPct(k / n)}, likely ${Math.round(r[0] * 100)}–${Math.round(r[1] * 100)}%)` : "none yet";
};
const line = (name: string, rows: LabelledVerdict[]) => {
  const m = detectionMetrics(rows);
  return `| ${name} | ${m.scams} | ${m.scamsStop} | ${m.tp - m.scamsStop} | ${m.scamsUnsure} | ${m.missed} | ${fmtPct(m.recall)} |`;
};
const SCAM_HEAD = ["| Scams | Messages | STOP | CAUTION | NOT SURE | Looks normal | Warned (STOP or CAUTION) |", "| --- | --- | --- | --- | --- | --- | --- |"];

it("real messages", () => {
  const out = ["# Test on real messages", "", "Made by `npm run eval:real`. Samjho's rules alone, with no AI. Counts only: no message text is printed here.", ""];

  const pub = judge(load<Row & { half: "study" | "locked" }>(PUBLIC));
  expect(pub.length).toBeGreaterThan(0);
  out.push("## 1. Real scams that people in public reported", "", ...SCAM_HEAD, line("All", pub), line("Locked half (never read)", pub.filter((r) => r.half === "locked")), line("Study half", pub.filter((r) => r.half === "study")));
  for (const { category } of recallByCategory(pub)) out.push(line(`Kind: ${category}`, pub.filter((r) => r.category === category)));
  out.push(
    "",
    "What this does not show:",
    "",
    "- **False alarms.** The set holds scams only, no genuine bank message.",
    "- **Gujarati.** Every message is in English.",
    "- **Today's scams.** The messages were collected by researchers for a 2025 paper, and many are older.",
    "- **Links.** The researchers removed them, so Samjho had less to go on than it would on a phone.",
    "- **Truth of each label.** The labels are the reporters' and the researchers'. We did not check them one by one.",
    "",
    "Source: Agarwal et al., *Fishing for Smishing*, IMC 2025, <https://github.com/reportsmishing/Smishing-Dataset-IMC25>, CC BY 4.0.",
    "",
    "## 2. Messages collected from our own testers",
    "",
  );

  if (!existsSync(SHEET)) out.push("**None yet.** See `docs/REAL_MESSAGES_KIT.md`.");
  else {
    const { messages, heldBack } = readSheet(parseCsv(readFileSync(SHEET, "utf8")) as Record<string, string>[]);
    const rows = judge(messages);
    const m = detectionMetrics(rows);
    out.push(
      `${rows.length} messages from ${new Set(rows.map((r) => r.person)).size} people. ${rows.filter((r) => r.checked).length} were checked by a second person. ${heldBack.length} rows were held back.`,
      "",
      `- Scams that got a warning: **${rate(m.tp, m.scams)}**`,
      `- Scams called normal-looking (the worst mistake): **${rate(m.missed, m.scams)}**`,
      `- Genuine messages that got a false alarm: **${rate(m.fp, m.safe)}**`,
      `- Genuine messages where Samjho said it was not sure: **${rate(m.safeUnsure, m.safe)}**`,
      "",
      "| Language | Scams warned | False alarms on genuine |",
      "| --- | --- | --- |",
    );
    for (const [lang, name] of [["en", "English"], ["gu", "Gujarati"]] as const) {
      const l = detectionMetrics(rows.filter((r) => r.lang === lang));
      out.push(`| ${name} | ${l.tp} of ${l.scams} | ${l.fp} of ${l.safe} |`);
    }
    // For the person running it only: which rows of the sheet to fix or look at. Not in the report.
    for (const h of heldBack) console.log(`Row ${h.row} held back: ${h.why}`);
    for (const r of rows) if (r.label === "scam" ? r.verdict === "safe_looking" || r.verdict === "cant_tell" : r.verdict === "stop" || r.verdict === "caution") console.log(`Row ${r.id.slice(5)}: ${r.label === "scam" ? "scam" : "genuine"}, Samjho said ${r.verdict}`);
  }
  const report = out.join("\n") + "\n";
  console.log(report);
  writeFileSync(`${outDir}/REAL_MESSAGES_TEST.md`, report);
});
