// Prints grader stats on the synthetic (tuning) teach-back set.
import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { gradeAnswer } from "@/engine/grader";
import { buildGraderSet } from "@/engine/graderSet";
import { getPack } from "@/content/packs";

it("grader stats", () => {
  const rows = buildGraderSet().map((c) => {
    const tb = getPack(c.conceptId, c.lang).teachBack;
    const g = gradeAnswer(c.text, tb.rubric, tb.misconceptions, { conceptId: c.conceptId, lang: c.lang });
    return { c, passed: g.verdict === "understood", follow: g.needsFollowUp };
  });
  const tp = rows.filter((r) => r.c.label === "pass" && r.passed).length;
  const fp = rows.filter((r) => r.c.label !== "pass" && r.passed).length;
  const fn = rows.filter((r) => r.c.label === "pass" && !r.passed).length;
  const unsafePass = rows.filter((r) => r.c.label === "unsafe" && r.passed).length;
  writeFileSync(process.env.PROBE_OUT ?? "grader.txt", JSON.stringify({ n: rows.length, tp, fp, fn, unsafePass, recall: tp / (tp + fn), followUps: rows.filter((r) => r.follow).length }, null, 2));
});
