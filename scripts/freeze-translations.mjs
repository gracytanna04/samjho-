#!/usr/bin/env node
// THE ONE-TIME PAID TRANSLATION RUN. Asks the deployed Samjho to translate the app into preview
// languages with Sarvam, checks every lesson and safety line by translating it back to English,
// and saves the result into the code so later deploys pay ₹0 for translation.
//
//   node scripts/freeze-translations.mjs <url> [hi,mr,ta] --estimate      # free: characters and ₹ per language, no token
//   SAMJHO_ADMIN_TOKEN=... node scripts/freeze-translations.mjs <url> [hi,mr,ta] [--budget 1500]
//
// - Stops BEFORE a part that could take spending past the ₹ budget (default ₹1,500), and prints
//   what it spent. Run it again to resume: finished parts are skipped (they cost nothing again).
// - Writes: src/i18n/extra/frozen.json (non-safety lines that passed QA; shown to visitors)
//           src/i18n/extra/safety-candidates.json (safety lines that passed QA; NOT shown
//             until a person checks them: scripts/lock-safety.mjs)
//           docs/TRANSLATION_QA.md (every failed line and why) and docs/safety-lock/<lang>.md
// - The admin token is read from the environment, sent only to <url>, never printed.
// Cost model: Sarvam translation ₹20 per 10,000 characters + 18% GST (docs.sarvam.ai/api/pricing).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";

const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : d; };
const BUDGET = Number(flag("--budget", "1500"));
const ESTIMATE = args.includes("--estimate");
if (ESTIMATE) args.splice(args.indexOf("--estimate"), 1);
const [base, only] = args;
const TOKEN = process.env.SAMJHO_ADMIN_TOKEN ?? "";
if (ESTIMATE && base) {
  // Free: reads the English text from the site and prices it. Nothing is sent to Sarvam.
  const rpc = (20 / 10_000) * 1.18;
  const get0 = async (p) => (await fetch(new URL(p, base))).json();
  const { parts } = await get0("/api/i18n/en?part=list");
  let en = 0;
  for (const part of parts) en += Object.values((await get0(`/api/i18n/en?part=${encodeURIComponent(part)}`)).leaves).join("").length;
  // Typical ≈ 1.65 × English (forward + back-translation of lessons and safety lines; measured with the fake Sarvam).
  // Worst case 3.3 × (every line also needs the glossary retry). The run stops before the --budget limit either way.
  const langs = (only ?? "hi,mr,ta").split(",");
  console.log(`English text: ${en.toLocaleString("en-IN")} characters.\n`);
  console.log("| Language | Characters (typical) | ₹ typical | ₹ worst case |\n| --- | --- | --- | --- |");
  for (const l of langs) console.log(`| ${l} | ${Math.round(en * 1.65).toLocaleString("en-IN")} | ₹${Math.round(en * 1.65 * rpc)} | ₹${Math.round(en * 3.3 * rpc)} |`);
  console.log(`| **All ${langs.length}** | ${Math.round(en * 1.65 * langs.length).toLocaleString("en-IN")} | ₹${Math.round(en * 1.65 * rpc * langs.length)} | ₹${Math.round(en * 3.3 * rpc * langs.length)} |`);
  console.log("\nAn estimate from public pricing (₹20 per 10,000 characters + 18% GST), not an invoice.");
  process.exit(0);
}
if (!base || !TOKEN) {
  console.error("Usage: SAMJHO_ADMIN_TOKEN=... node scripts/freeze-translations.mjs <url> [hi,mr,ta] [--budget 1500]   (or --estimate, free)");
  process.exit(2);
}
const RUPEES_PER_CHAR = (20 / 10_000) * 1.18;
const LANGS = (only ?? "hi,mr,ta").split(",");
const root = new URL("..", import.meta.url);
const file = (p) => new URL(p, root);
const readJson = (p, d) => (existsSync(file(p)) ? JSON.parse(readFileSync(file(p), "utf8")) : d);
const writeJson = (p, v) => writeFileSync(file(p), JSON.stringify(v) + "\n");
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const cell = (s) => String(s ?? "").replace(/\|/g, "/").replace(/\n/g, " ");

async function get(path, admin = false) {
  const r = await fetch(new URL(path, base), { headers: admin ? { "x-samjho-admin": TOKEN } : {} });
  if (!r.ok) throw new Error(`${r.status} on ${path.split("?")[0]}`);
  return r.json();
}

const frozen = readJson("src/i18n/extra/frozen.json", {});
const candidates = readJson("src/i18n/extra/safety-candidates.json", {});
const qaLog = readJson("docs/translation-qa.json", {}); // raw QA results, kept for resume + report
const { parts } = await get("/api/i18n/en?part=list");
let spentChars = 0;
let stopped = null;

const rupees = () => spentChars * RUPEES_PER_CHAR;
// Worst case for one part: forward + glossary retry + back-translation ≈ 3.3 × its English length.
const worstCase = (en) => Object.values(en).join("").length * 3.3 * RUPEES_PER_CHAR;

outer: for (const lang of LANGS) {
  for (const part of parts) {
    const en = (await get(`/api/i18n/en?part=${encodeURIComponent(part)}`)).leaves;
    const done = qaLog[lang]?.[part];
    if (done && done.complete && done.enHash === hash(JSON.stringify(en))) continue; // resume: already finished
    if (rupees() + worstCase(en) > BUDGET) { stopped = `${lang} ${part}`; break outer; }
    const r = await get(`/api/i18n/${lang}?part=${encodeURIComponent(part)}`, true).catch((e) => ({ error: e.message }));
    if (r.error) { console.log(`  ${lang} ${part}: ${r.error}`); continue; }
    if (r.qa === undefined) { console.error("The site did not accept the admin token (check SAMJHO_ADMIN_TOKEN on Vercel)."); process.exit(1); }
    spentChars += r.chars ?? 0;
    // frozen: every non-safety line the site has a translation for (frozen earlier, or just passed QA)
    const fz = ((frozen[lang] ??= {})[part] = {});
    for (const [path, text] of Object.entries(r.leaves)) {
      if (en[path] === undefined || r.safetyPaths.includes(path)) continue; // safety lines are never frozen
      // just translated and passed QA, or served from the site's frozen/memory copy (passed earlier)
      if (r.qa[path] ? r.qa[path].ok : true) fz[path] = { h: hash(en[path]), t: text };
    }
    const cd = ((candidates[lang] ??= {})[part] ??= {});
    for (const [path, t] of Object.entries(r.candidates ?? {})) cd[path] = { h: hash(en[path]), t, back: r.qa[path]?.back ?? "" };
    const prevRows = qaLog[lang]?.[part]?.rows ?? {};
    (qaLog[lang] ??= {})[part] = { complete: !!r.complete, enHash: hash(JSON.stringify(en)), rows: { ...prevRows, ...r.qa } };
    console.log(`  ${lang} ${part}: ${Object.keys(r.qa).length} lines · about ₹${rupees().toFixed(0)} so far`);
    if (r.budget === "exhausted") { stopped = `${lang} ${part} (the site's daily character budget ran out)`; break outer; }
  }
  console.log(`${lang}: done`);
}

writeJson("src/i18n/extra/frozen.json", frozen);
writeJson("src/i18n/extra/safety-candidates.json", candidates);
writeJson("docs/translation-qa.json", qaLog);
writeReports();
console.log(`\nSpent about ₹${rupees().toFixed(0)} this run (${spentChars.toLocaleString("en-IN")} characters). An estimate: check the Sarvam dashboard.`);
if (stopped) console.log(`Stopped before ${stopped} to stay under ₹${BUDGET}. Run again (optionally with a higher --budget) to resume.`);
console.log("Next: read docs/TRANSLATION_QA.md, have a native reader check docs/safety-lock/<lang>.md, then commit and redeploy (ask first).");

function writeReports() {
  const lines = ["# Translation QA", "", "Generated by `scripts/freeze-translations.mjs`. Every machine-translated lesson and safety line",
    "was translated back to English. A line fails if a negation was lost or added, a number or a glossary term",
    "(OTP, UPI, PIN, CVV, KYC, ATM, 1930, cybercrime.gov.in, RUKO, Samjho) changed, an instruction was added,",
    "or the length changed a lot. Failed lines are NOT shown: the app keeps the English (safety lines: English +",
    "locked Hindi). These are automatic checks, not a native speaker's review.", "",
    "| Language | Lines translated | Passed | Failed | Safety lines waiting for a person |", "| --- | --- | --- | --- | --- |"];
  const fails = [];
  for (const [lang, ps] of Object.entries(qaLog)) {
    let n = 0, ok = 0, safety = 0;
    for (const [part, { rows }] of Object.entries(ps)) for (const [path, row] of Object.entries(rows ?? {})) {
      n++;
      if (row.ok) { ok++; if (row.safety) safety++; }
      else fails.push(`| ${lang} | ${part} · ${path} | ${cell(row.en).slice(0, 90)} | ${cell(row.back).slice(0, 90)} | ${cell(row.reasons.join("; "))} |`);
    }
    lines.push(`| ${lang} | ${n} | ${ok} | ${n - ok} | ${safety} |`);
  }
  lines.push("", "## Failed lines (shown in English instead)", "", "| Lang | Where | English | Back-translation | Why |", "| --- | --- | --- | --- | --- |", ...(fails.length ? fails : ["| none | | | | |"]));
  writeFileSync(file("docs/TRANSLATION_QA.md"), lines.join("\n") + "\n");

  mkdirSync(file("docs/safety-lock/"), { recursive: true });
  for (const [lang, ps] of Object.entries(candidates)) {
    const rows = [`# Safety lines to check: ${lang}`, "",
      "These lines protect people: Samjho's promise, RUKO, the check verdicts and steps, 1930, cybercrime.gov.in",
      "and the 3 golden rules. They appear in this language ONLY after a person who reads it well checks them.",
      "Until then the app shows them in English (plus checked Hindi).", "",
      "For each line: does it mean exactly what the English says? Is nothing added or missing? Would an elder understand it?",
      `Then lock the good ones: \`node scripts/lock-safety.mjs ${lang} --checked-by "Name" [--except id1,id2]\``, "",
      "| OK? | id | English | Translation | Back to English (machine) |", "| --- | --- | --- | --- | --- |"];
    for (const [part, ls] of Object.entries(ps)) for (const [path, c] of Object.entries(ls)) {
      rows.push(`| [ ] | ${part}#${path} | ${cell(qaLog[lang]?.[part]?.rows?.[path]?.en)} | ${cell(c.t)} | ${cell(c.back)} |`);
    }
    writeFileSync(file(`docs/safety-lock/${lang}.md`), rows.join("\n") + "\n");
  }
}
