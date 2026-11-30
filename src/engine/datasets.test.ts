// Keeps datasets/*.json (the test sets, readable on GitHub) in step with the code.
// Regenerate: WRITE_DATASETS=1 npx vitest run src/engine/datasets.test.ts
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SAFETY_SET } from "./safetySet";
import { buildGraderSet } from "./graderSet";

const dir = path.join(process.cwd(), "datasets");
const files = {
  "safety-cases.json": { note: "SYNTHETIC scam and safe situations used for docs/SAFETY_REPORT.md. Written by the team (and Claude) in the style of real complaints; not real users' words. 'unseen' = wording the rules were not written for.", cases: SAFETY_SET },
  "teachback-answers.json": { note: "SYNTHETIC teach-back answers used for docs/GRADER_REPORT.md (negation traps, code-mixing, hedging, unsafe statements). Labels: pass / nopass / unsafe (unsafe must never pass).", cases: buildGraderSet() },
};

describe("datasets folder", () => {
  for (const [name, body] of Object.entries(files)) {
    it.runIf(process.env.WRITE_DATASETS === "1")(`writes ${name}`, () => writeFileSync(path.join(dir, name), JSON.stringify(body, null, 2) + "\n"));
    it.skipIf(process.env.WRITE_DATASETS === "1")(`${name} matches the code (re-run with WRITE_DATASETS=1 if this fails)`, () => {
      expect(JSON.parse(readFileSync(path.join(dir, name), "utf8"))).toEqual(JSON.parse(JSON.stringify(body)));
    });
  }
});
