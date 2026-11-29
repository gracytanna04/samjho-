#!/usr/bin/env node
// Copies the ```json samjho-evidence block from docs/USER_TEST_RESULTS.md into
// src/content/evidence.json, which /demo renders. The markdown file is the single
// source of truth: never edit evidence.json by hand.
//   node scripts/sync-evidence.mjs          # write
//   node scripts/sync-evidence.mjs --check  # exit 1 if they differ
import { readFileSync, writeFileSync } from "node:fs";

export function readEvidenceBlock(md) {
  const m = md.match(/```json samjho-evidence\n([\s\S]*?)\n```/);
  if (!m) throw new Error("No ```json samjho-evidence block in docs/USER_TEST_RESULTS.md");
  return JSON.parse(m[1]);
}

const mdUrl = new URL("../docs/USER_TEST_RESULTS.md", import.meta.url);
const jsonUrl = new URL("../src/content/evidence.json", import.meta.url);

if (import.meta.url === `file://${process.argv[1]}`) {
  const data = readEvidenceBlock(readFileSync(mdUrl, "utf8"));
  const out = JSON.stringify({ note: "Generated from docs/USER_TEST_RESULTS.md by scripts/sync-evidence.mjs. Do not edit.", ...data }, null, 2) + "\n";
  if (process.argv.includes("--check")) {
    const cur = readFileSync(jsonUrl, "utf8");
    if (cur !== out) { console.error("evidence.json is out of date: run npm run evidence:sync"); process.exit(1); }
    console.log("evidence.json matches docs/USER_TEST_RESULTS.md");
  } else {
    writeFileSync(jsonUrl, out);
    console.log("Wrote src/content/evidence.json from docs/USER_TEST_RESULTS.md");
  }
}
