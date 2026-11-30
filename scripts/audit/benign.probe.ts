// Prints level counts on datasets/benign-regression.json.
import { readFileSync, writeFileSync } from "node:fs";
import { it } from "vitest";
import { analyseSituation } from "@/engine/safety";

it("benign counts", () => {
  const f = JSON.parse(readFileSync("datasets/benign-regression.json", "utf8")) as { cases: { id: string; lang: "en" | "gu"; text: string }[] };
  const counts: Record<string, number> = {};
  const sus: string[] = [];
  for (const c of f.cases) {
    const l = analyseSituation(c.text, c.lang).level;
    counts[l] = (counts[l] ?? 0) + 1;
    if (l !== "likely_safe" && l !== "unclear") sus.push(`${c.id} ${l}: ${c.text}`);
  }
  writeFileSync(process.env.PROBE_OUT ?? "benign.txt", JSON.stringify({ total: f.cases.length, counts, flagged: sus }, null, 2));
});
