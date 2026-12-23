// Builds datasets/real/public-scams-india.json from a public dataset of scam messages that real people reported.
//   git clone --depth 1 https://github.com/reportsmishing/Smishing-Dataset-IMC25 <folder>
//   node scripts/make-real-scams.mjs <folder>/dataset/final_dataset_output.csv
//
// Which messages are kept was decided before Samjho was scored on them:
//   sent from an Indian mobile number, in English, and not marked "spam" or "wrong number" by the researchers.
// Repeats of one message are kept once. The researchers replaced names, links and numbers with tags such as <URL>.
// Those become "…" here: a missing link is never filled in, so Samjho gets less to go on than a person's phone would.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { parseCsv } from "./lib/csv.mjs";

const [, , file] = process.argv;
if (!file) throw new Error("Usage: node scripts/make-real-scams.mjs <final_dataset_output.csv>");
const rows = parseCsv(readFileSync(file, "utf8").replace(/^\uFEFF/, ""));

const letters = (t) => t.replace(/<[A-Z_]+>/g, " ").toLowerCase().replace(/[^a-z]+/g, " ").trim();
/** Tags out. Leftover links, longer numbers and handles go too: the researchers' cleaning was automatic, and no live scam link belongs here. */
const clean = (t) => t
  .replace(/<[A-Z_]+>/g, "…")
  .replace(/\b(?:https?:\/\/|www\.)\S*|\b[a-z0-9-]+\.(?:com|in|ly|me|app|co|xyz|net|org|info|link|apk|online|site|top)\b(?:\/\S*)?/gi, "…")
  .replace(/[^\s@]+@[a-z][\w.-]+/gi, "…")
  .replace(/(?<![\d,.])\+?\d(?:[\s-]?\d){4,}/g, "…")
  .replace(/\s+/g, " ").trim();
/** One scam goes out many times with small changes. The same opening words always land in the same half. */
const half = (t) => (parseInt(createHash("sha256").update(letters(t).split(" ").slice(0, 6).join(" ")).digest("hex").slice(0, 8), 16) % 2 ? "study" : "locked");

const seen = new Set();
const cases = [];
for (const r of rows) {
  if (r.original_network_country !== "IND" || r.language !== "English" || ["spam", "wrong number", ""].includes(r.scam_type)) continue;
  const key = letters(r.text);
  if (key.length < 20 || seen.has(key)) continue;
  seen.add(key);
  cases.push({ id: `imc-${String(cases.length + 1).padStart(4, "0")}`, lang: "en", label: "scam", category: r.scam_type, half: half(r.text), text: clean(r.text) });
}
const note =
  "REAL scam messages, reported by the people who received them. Source: Agarwal et al., 'Fishing for Smishing: Understanding SMS Phishing Infrastructure and Strategies by Mining Public User Reports', IMC 2025, " +
  "https://github.com/reportsmishing/Smishing-Dataset-IMC25, licence CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Changed: Indian senders in English only, repeats removed, tags, leftover links and numbers replaced by '…'. " +
  "'study' may be read to improve the rules; 'locked' may only be scored, never read. Made by scripts/make-real-scams.mjs.";
writeFileSync(new URL("../datasets/real/public-scams-india.json", import.meta.url), `{\n  "note": ${JSON.stringify(note)},\n  "cases": [\n${cases.map((c) => `    ${JSON.stringify(c)}`).join(",\n")}\n  ]\n}\n`);
console.log(cases.length, "messages:", cases.filter((c) => c.half === "locked").length, "locked");
