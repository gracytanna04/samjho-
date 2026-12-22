#!/usr/bin/env node
// Approves (or rejects) a "Scam of the week" draft after a person has checked it.
//
//   node scripts/weekly/approve.mjs <id> --reviewer "Name or role" --facts "Checked against PIB release, 20 Dec"
//   node scripts/weekly/approve.mjs <id> --reject --reviewer "Name"
//
// Only approved lessons appear in the app. The reviewer's name, the date and a note
// of what was checked are stored with the lesson.

import { readFileSync, writeFileSync } from "node:fs";
import readline from "node:readline/promises";

const [id, ...rest] = process.argv.slice(2);
const flag = (n) => { const i = rest.indexOf(`--${n}`); return i >= 0 ? rest[i + 1] : undefined; };
const reject = rest.includes("--reject");
const reviewer = flag("reviewer");
const facts = flag("facts");
if (!id || !reviewer || reviewer.trim().length < 2) { console.error('Usage: approve.mjs <id> --reviewer "Name" [--facts "what you checked"] [--reject]'); process.exit(1); }

const FILE = "src/content/weekly.json";
const data = JSON.parse(readFileSync(FILE, "utf8"));
const lesson = data.lessons.find((l) => l.id === id);
if (!lesson) { console.error(`No lesson ${id}`); process.exit(1); }

console.log(`\n${lesson.title.en}\n\n${lesson.story.en}\n\n${lesson.lesson.en}\n\nSource: ${lesson.source.url}\n`);
if (!reject) {
  if (!/^https:\/\//.test(lesson.source?.url ?? "")) { console.error("Cannot approve: the lesson needs an https source URL."); process.exit(1); }
  if (!facts) { console.error('Cannot approve without --facts "what you checked against the source".'); process.exit(1); }
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ok = (await rl.question("Have you checked every fact against the source, and the Gujarati with a native speaker? Type yes: ")).trim().toLowerCase();
  rl.close();
  if (ok !== "yes") { console.log("Not approved."); process.exit(1); }
}
lesson.status = reject ? "rejected" : "approved";
lesson.approvedBy = reject ? null : reviewer.trim();
lesson.approvedOn = reject ? null : new Date().toISOString().slice(0, 10);
if (!reject) lesson.source.checkedFacts = facts;
writeFileSync(FILE, JSON.stringify(data, null, 2) + "\n");
console.log(`${id}: ${lesson.status}. Run npm test (src/content/weekly.test.ts checks every approved lesson is complete).`);
