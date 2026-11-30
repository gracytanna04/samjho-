#!/usr/bin/env node
// Merges the study CSVs exported from ?study=1 sessions into docs/USER_TEST_RESULTS.md
// (per-task table + the evidence block) and src/content/evidence.json, which /demo shows
// labelled "small sample". Participants without a consent row are left out.
//
//   node scripts/merge-study.mjs study/*.csv
//
// Same as `node scripts/summarise-study.mjs <csv...> --write`.
import { execFileSync } from "node:child_process";

const files = process.argv.slice(2).filter((a) => !a.startsWith("--"));
if (!files.length) { console.error("Usage: node scripts/merge-study.mjs <csv...>"); process.exit(2); }
execFileSync(process.execPath, [new URL("./summarise-study.mjs", import.meta.url).pathname, ...files, "--write"], { stdio: "inherit" });
