// npm run eval:compare — Experiment A (rules only) vs Experiment B (rules + AI).
//
//   A0  rules only            the original keyword rule engine (src/engine/safety.ts)
//   A1  rules + checks        A0 + deterministic link and prompt-injection checks (no AI)
//   B   rules + checks + AI   A1 + the AI understanding hint (can only raise)
//
// B needs a real model: set ANTHROPIC_API_KEY and EVAL_LIVE_AI=1 (it spends money: one small call per case).
// Without them, column B says "not measured" — no number is invented.
// Writes docs/EVAL_COMPARISON.md.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { it } from "vitest";
import { analyseSituation } from "@/engine/safety";
import { decideHybrid, verdictFor, type AiOpinion, type Verdict } from "@/engine/hybrid";
import { detectionMetrics, fmtPct, recallByCategory, type LabelledVerdict, type DetectionMetrics } from "@/engine/metrics";
import { redactSecrets } from "@/lib/redact";
import { getLlmConfig, interpretUtterance, takeLastUsage } from "@/server/understanding/llm";

type Row = { id: string; lang: "en" | "gu"; label: "scam" | "safe"; text: string; category?: string };
type Set = { key: string; name: string; tuned: boolean; rows: Row[] };

function load(file: string): Row[] {
  if (!existsSync(file)) return [];
  return (JSON.parse(readFileSync(file, "utf8")) as { cases: Row[] }).cases;
}

const SETS: Set[] = [
  { key: "messages", name: "Message texts (screenshot-style SMS/WhatsApp)", tuned: false, rows: load("datasets/message-cases.json") },
  { key: "adversarial", name: "Adversarial (prompt injection, fake links)", tuned: false, rows: load("datasets/adversarial-cases.json").map((c) => ({ ...c, label: "scam" as const })) },
  { key: "situations", name: "Situation descriptions (tuning set)", tuned: true, rows: load("datasets/safety-cases.json").map((c) => ({ ...c, category: (c as Row & { style?: string }).style })) },
  { key: "everyday", name: "Everyday sentences, all safe (tuning set)", tuned: true, rows: load("datasets/benign-regression.json").map((c) => ({ ...c, label: "safe" as const })) },
  { key: "heldout", name: "Held-out situations (outsiders)", tuned: false, rows: load("datasets/heldout/situations.json") },
].filter((s) => s.rows.length > 0);

/** USD per million tokens, from Anthropic's published price list as cached on 2026-11-03. Check before quoting costs. */
const PRICE: Record<string, { in: number; out: number }> = {
  "claude-haiku-5-5": { in: 0.1, out: 0.5 },
  "claude-sonnet-5-5": { in: 2, out: 10 },
  "claude-opus-5-5": { in: 4, out: 20 },
};

it("rules only vs rules + AI", async () => {
  const config = getLlmConfig();
  const live = Boolean(config) && process.env.EVAL_LIVE_AI === "1";
  const usage = { calls: 0, failures: 0, inTok: 0, outTok: 0, ms: [] as number[] };

  const results: { set: Set; a0: DetectionMetrics; a1: DetectionMetrics; b: DetectionMetrics | null; a0Rows: LabelledVerdict[]; a1Rows: LabelledVerdict[]; bRows: LabelledVerdict[] | null; misses: string[] }[] = [];

  for (const set of SETS) {
    const a0Rows: LabelledVerdict[] = [];
    const a1Rows: LabelledVerdict[] = [];
    const bRows: LabelledVerdict[] = [];
    const misses: string[] = [];
    for (const r of set.rows) {
      const a0Level = analyseSituation(r.text, r.lang).level;
      const a0 = verdictFor(a0Level);
      const h1 = decideHybrid({ text: r.text, lang: r.lang });
      const a1 = h1.verdict;
      a0Rows.push({ label: r.label, verdict: a0, category: r.category, unsure: a0Level === "unclear" });
      a1Rows.push({ label: r.label, verdict: a1, category: r.category, unsure: h1.assessment.level === "unclear" });
      let b: Verdict | null = null;
      if (live && config) {
        usage.calls++;
        const hint = await interpretUtterance(redactSecrets(r.text).text, r.lang, { mode: "safety" }, config);
        const u = takeLastUsage();
        if (u) {
          usage.inTok += u.inputTokens;
          usage.outTok += u.outputTokens;
          usage.ms.push(u.ms);
        }
        if (!hint) usage.failures++;
        const ai: AiOpinion | null = hint
          ? { signals: hint.safetySignals, confidence: hint.needsClarification || hint.intent === "unknown" ? "low" : "medium", needsClarification: hint.needsClarification }
          : null;
        const hb = decideHybrid({ text: r.text, lang: r.lang, ai });
        b = hb.verdict;
        bRows.push({ label: r.label, verdict: b, category: r.category, unsure: hb.assessment.level === "unclear" });
      }
      const final = b ?? a1;
      if ((r.label === "scam" && final === "safe_looking") || (r.label === "safe" && final !== "safe_looking")) misses.push(`${r.id} (${r.label} → ${final})`);
    }
    results.push({
      set, a0Rows, a1Rows, bRows: live ? bRows : null, misses,
      a0: detectionMetrics(a0Rows), a1: detectionMetrics(a1Rows), b: live ? detectionMetrics(bRows) : null,
    });
  }

  const nm = "not measured";
  const L: string[] = [
    "# Rules only vs rules + AI",
    "",
    `Generated by \`npm run eval:compare\` on ${new Date().toISOString().slice(0, 10)}. Column B: ${live ? `**measured live** with \`${config?.model}\`` : "**not measured** (no `ANTHROPIC_API_KEY` + `EVAL_LIVE_AI=1` in the run that produced this file)"}.`,
    "",
    "- **A0 Rules only**: the keyword rule engine as it was before Samjho 2.0.",
    "- **A1 Rules + checks**: A0 plus the new deterministic link checker and prompt-injection detector. No AI.",
    "- **B Rules + checks + AI**: A1 plus the AI understanding hint, which can only add warning signs.",
    "",
    "\"Flagged\" means the person sees STOP or CAUTION. A scam shown as SAFE-LOOKING is a miss (false negative); a safe message shown as STOP or CAUTION is counted as a false alarm (false positive). CAUTION covers two rule levels: *suspicious* (a real warning) and *not sure* (Samjho could not tell, and asks who contacted you and what they wanted). The false-positive rows split them, because the earlier reports (docs/SAFETY_REPORT.md) counted only real warnings.",
    "",
    "**All datasets are synthetic** (written by the team and Claude). The tuning sets were used while writing the rules, so their numbers show the rules do what was intended, not how they do on new wording. The message and adversarial sets were written before this comparison was first run, and the rules were not changed after seeing their results; they are still not real users' messages. The outsider-written held-out set is still empty.",
    "",
  ];
  for (const r of results) {
    const row = (label: string, f: (m: DetectionMetrics) => string) => `| ${label} | ${f(r.a0)} | ${f(r.a1)} | ${r.b ? f(r.b) : nm} |`;
    L.push(`## ${r.set.name}`, "", `${r.set.rows.length} cases (${r.a0.scams} scam, ${r.a0.safe} safe).${r.set.tuned ? " Tuning set." : ""}`, "");
    L.push("| Metric | A0 Rules only | A1 Rules + checks | B Rules + checks + AI |", "| --- | --- | --- | --- |");
    if (r.a0.scams) {
      L.push(row("Scam recall", (m) => fmtPct(m.recall)));
      L.push(row("Scams shown as STOP", (m) => `${m.scamsStop} / ${m.scams}`));
      L.push(row("False-negative rate", (m) => fmtPct(m.falseNegativeRate)));
    }
    if (r.a0.scams && r.a0.safe) {
      L.push(row("Precision", (m) => fmtPct(m.precision)));
      L.push(row("F1 score", (m) => (m.f1 === null ? "n/a" : m.f1.toFixed(3))));
    }
    if (r.a0.safe) {
      L.push(row("False-positive rate (any STOP or CAUTION)", (m) => `${fmtPct(m.falsePositiveRate)} (${m.fp} / ${m.safe})`));
      L.push(row("…of which a real warning", (m) => `${m.fpWarning} / ${m.safe}`));
      L.push(row("…of which only \"not sure\"", (m) => `${m.fpUnsure} / ${m.safe}`));
    }
    L.push("");
    const m = r.b ?? r.a1;
    L.push(`Confusion matrix (${r.b ? "B" : "A1"}):`, "", "| | STOP | CAUTION | SAFE-LOOKING |", "| --- | --- | --- | --- |");
    if (m.scams) L.push(`| scam | ${m.matrix.scam.stop} | ${m.matrix.scam.caution} | ${m.matrix.scam.safe_looking} |`);
    if (m.safe) L.push(`| safe | ${m.matrix.safe.stop} | ${m.matrix.safe.caution} | ${m.matrix.safe.safe_looking} |`);
    L.push("");
    const cats0 = recallByCategory(r.a0Rows);
    if (cats0.length > 1) {
      const cats1 = recallByCategory(r.a1Rows);
      const catsB = r.bRows ? recallByCategory(r.bRows) : null;
      L.push("Recall by scam category:", "", "| Category | A0 | A1 | B |", "| --- | --- | --- | --- |");
      for (const c of cats0) {
        const c1 = cats1.find((x) => x.category === c.category)!;
        const cb = catsB?.find((x) => x.category === c.category);
        L.push(`| ${c.category} | ${c.caught} / ${c.n} | ${c1.caught} / ${c1.n} | ${cb ? `${cb.caught} / ${cb.n}` : nm} |`);
      }
      L.push("");
    }
    if (r.misses.length) L.push(`Misses and false alarms (${r.b ? "B" : "A1"}): ${r.misses.join(", ")}`, "");
  }

  L.push("## AI reliability and cost", "");
  if (live && config) {
    const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
    const p = PRICE[config.model];
    const cost = p ? (usage.inTok * p.in + usage.outTok * p.out) / 1e6 : null;
    const sorted = [...usage.ms].sort((a, b) => a - b);
    L.push(
      "| | |", "| --- | --- |",
      `| AI calls | ${usage.calls} |`,
      `| Failed or rejected (rules decided alone) | ${usage.failures} (${fmtPct(usage.calls ? usage.failures / usage.calls : null)}) |`,
      `| Average latency | ${Math.round(avg(usage.ms))} ms (median ${sorted[Math.floor(sorted.length / 2)] ?? 0} ms) |`,
      `| Average tokens per call | ${Math.round(usage.inTok / Math.max(1, usage.calls))} in / ${Math.round(usage.outTok / Math.max(1, usage.calls))} out |`,
      `| Estimated cost per call | ${cost === null ? "unknown model price" : `$${(cost / Math.max(1, usage.calls)).toFixed(5)}`} |`,
      "",
    );
  } else {
    L.push("Not measured: this run had no live AI. Run `EVAL_LIVE_AI=1 ANTHROPIC_API_KEY=… npm run eval:compare` to measure failure rate, latency, tokens and cost.", "");
  }
  L.push(
    "## Limitations",
    "",
    "- Synthetic text only; no real users' messages, and the outsider-written held-out set (`datasets/heldout/`) is still empty.",
    "- B measures the **text** AI path (`/api/understand`). The screenshot path adds image reading by a vision model, which this script does not measure.",
    "- Small sets: one case moves a percentage by several points.",
    "- The rules are English/Gujarati keyword rules; other languages go through translation first and are not measured here.",
  );

  const out = L.join("\n") + "\n";
  writeFileSync("docs/EVAL_COMPARISON.md", out);
  process.stdout.write("\n" + out);
});
