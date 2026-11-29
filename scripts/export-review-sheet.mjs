#!/usr/bin/env node
// Regenerates docs/REVIEW_SHEET.csv for Gujarati and banking reviewers.
// Content packs are TypeScript, so the export runs inside vitest
// (src/content/reviewSheet.test.ts) with WRITE_REVIEW_SHEET=1.
//
// Usage: node scripts/export-review-sheet.mjs

import { spawnSync } from "node:child_process";

const result = spawnSync("npx", ["vitest", "run", "src/content/reviewSheet.test.ts"], {
  stdio: "inherit",
  env: { ...process.env, WRITE_REVIEW_SHEET: "1" },
  shell: process.platform === "win32",
});
if (result.status === 0) console.log("Wrote docs/REVIEW_SHEET.csv");
process.exit(result.status ?? 1);
