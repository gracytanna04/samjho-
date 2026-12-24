// npm run eval:live — runs the four AI jobs against a REAL model and writes docs/AI_MEASUREMENT.md.
//   1. reading a screenshot   2. understanding a pasted message
//   3. a second opinion on a lesson answer   4. answering a question, from the lessons or in its own words
// Needs ANTHROPIC_API_KEY or GROQ_API_KEY, and EVAL_LIVE_AI=1. Calls may be paid; the report states the cost.
// It uses the same prompts, checks and decisions as the app. Without a key it stops and writes nothing.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import puppeteer from "puppeteer-core";
import { expect, it } from "vitest";
import { getPack } from "@/content/packs";
import type { ConceptId } from "@/content/concepts";
import { opinionFromExtraction } from "@/engine/aiOutput";
import { gradeAnswer, type LlmPointGrade } from "@/engine/grader";
import { decideHybrid, type AiOpinion, type Verdict } from "@/engine/hybrid";
import { detectionMetrics, fmtPct, type LabelledVerdict } from "@/engine/metrics";
import { askedConcept } from "@/engine/learner";
import { redactSecrets } from "@/lib/redact";
import { answerPerson, getLlmConfig, interpretUtterance, scanScreenshot, type AiResult } from "@/server/understanding/llm";
import { analyseUrl, checkLinks } from "@/engine/linkCheck";
import { CallLog, inParallel, LIVE, load, MAX_PER_JOB, of, outDir, SIMULATED, today, waitForTurn, type Row } from "./lib";

type TeachBack = { conceptId: ConceptId; lang: "en" | "gu"; kind: string; label: "pass" | "nopass" | "unsafe"; text: string };
type Question = { id: string; lang: "en" | "gu"; style: string; text: string; accept: string[] };

const SCREENSHOTS = 48;
const LESSON_ANSWERS = 90;
const CHROME = [process.env.CHROME_PATH, "/usr/bin/google-chrome", "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));

/** Every k-th item, so the sample covers the whole file and is the same on each run. */
const spread = <T,>(items: T[], n: number) => (items.length <= n ? items : Array.from({ length: n }, (_, i) => items[Math.floor((i * items.length) / n)]));

/** Draws each message as a phone screenshot, like the ones people send. */
async function drawMessages(rows: Row[]): Promise<string[]> {
  const font = readFileSync("node_modules/@fontsource/noto-sans-gujarati/files/noto-sans-gujarati-gujarati-400-normal.woff2").toString("base64");
  const browser = await puppeteer.launch({ executablePath: CHROME, args: ["--no-sandbox"] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 360, height: 640, deviceScaleFactor: 2 });
    await page.setContent(`<meta charset="utf-8"><style>
      @font-face{font-family:Guj;src:url(data:font/woff2;base64,${font})}
      body{margin:0;background:#ece5dd;font:16px/1.4 Arial,Guj,sans-serif}
      header{background:#075e54;color:#fff;padding:14px 16px;font-weight:bold}
      p{background:#fff;margin:18px 48px 0 12px;padding:10px 12px;border-radius:8px;white-space:pre-wrap;overflow-wrap:anywhere}
      small{display:block;text-align:right;color:#777;margin:4px 52px 0 0}</style>
      <header>Message</header><p></p><small>10:42</small>`);
    await page.evaluate(() => document.fonts.load("16px Guj", "\u0A95"));
    const shots: string[] = [];
    for (const r of rows) {
      await page.$eval("p", (el, text) => { el.textContent = text; }, r.text);
      shots.push(await page.screenshot({ type: "png", encoding: "base64" }));
    }
    return shots;
  } finally {
    await browser.close();
  }
}

/** Share of the message's words that came back in the text the model read. */
function wordsRead(original: string, read: string): number {
  const words = (t: string) => redactSecrets(t).text.toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter((w) => w.length > 2 && !/\d/.test(w));
  const got = new Set(words(read));
  const want = words(original);
  return want.length ? want.filter((w) => got.has(w)).length / want.length : 1;
}

it("measures the real AI", async () => {
  const config = getLlmConfig();
  if (!LIVE || !config) {
    process.stdout.write("\nNothing was measured: set ANTHROPIC_API_KEY or GROQ_API_KEY, and EVAL_LIVE_AI=1. No report was written.\n");
    return;
  }

  // One call first: a wrong key or an unknown model must not turn into hundreds of failures.
  const first = await interpretUtterance("What is an OTP?", "en", { mode: "learning" }, config);
  expect(first.failure, `The first call failed (${first.failure}). http_401: wrong key. http_404: unknown model. http_429: limit reached.`).toBeNull();

  const logs = {
    scan: new CallLog("Reading a screenshot", 15_000),
    understand: new CallLog("Understanding a message", 3_000),
    grade: new CallLog("Second opinion on a lesson answer", 3_000),
    answer: new CallLog("Finding an answer in the lessons", 3_000),
  };
  /** `tokens` is a rough size of the call, used only to keep under a free plan's limit. */
  const logged = async <T,>(log: CallLog, tokens: number, call: () => Promise<AiResult<T>>) => {
    await waitForTurn(tokens);
    const r = await call();
    log.add(r);
    return r.value;
  };
  const L: string[] = [
    "# The AI, measured",
    "",
    ...(SIMULATED ? ["> **SIMULATED RUN. A stand-in server answered, not a real model. No number below says anything about the AI.**", ""] : []),
    `Generated by \`npm run eval:live\` on ${today()}. Model: \`${config.model}\`; screenshots: \`${config.visionModel}\`. Same prompts, checks and decisions as the app.`,
    "",
    "All inputs are synthetic and in `datasets/`. These numbers say whether the AI layer works and helps on examples like these. They are not Samjho's accuracy on real messages.",
    "",
  ];

  // ---- 1 and 2: messages, as text and as screenshots ----
  const messages = spread(load<Row>("datasets/test/messages.json"), MAX_PER_JOB);
  const table = (names: string[], runs: LabelledVerdict[][]) => {
    const m = runs.map((r) => detectionMetrics(r));
    L.push(`| | ${names.join(" | ")} |`, `| --- |${" --- |".repeat(names.length)}`);
    const row = (name: string, f: (x: (typeof m)[number]) => string) => L.push(`| ${name} | ${m.map(f).join(" | ")} |`);
    row("Scams recognised (STOP or CAUTION)", (x) => of(x.tp, x.scams));
    row("Scams shown as safe-looking", (x) => String(x.missed));
    row("False alarms on ordinary messages", (x) => of(x.fp, x.safe));
    row("Ordinary messages NOT SURE", (x) => String(x.safeUnsure));
    row("Unclear messages called safe-looking", (x) => of(x.ambiguousSafe, x.ambiguous));
    row("Precision / F1", (x) => `${fmtPct(x.precision)} / ${x.f1?.toFixed(3) ?? "n/a"}`);
    L.push("");
  };
  const as = (rows: Row[], verdicts: Verdict[]): LabelledVerdict[] => rows.map((r, i) => ({ label: r.label, category: r.category, verdict: verdicts[i] }));
  const rulesOnly = (rows: Row[]) => rows.map((r) => decideHybrid({ text: r.text, lang: r.lang }).verdict);

  const typed = await inParallel(messages, async (r) => {
    const hint = await logged(logs.understand, 2_000, () => interpretUtterance(redactSecrets(r.text).text, r.lang, { mode: "safety" }, config));
    const ai: AiOpinion | null = hint && {
      signals: hint.safetySignals, confidence: hint.needsClarification || hint.intent === "unknown" ? "low" : "medium", needsClarification: hint.needsClarification,
    };
    return decideHybrid({ text: r.text, lang: r.lang, ai }).verdict;
  });
  L.push("## Pasted messages", "", `${messages.length} test messages. The AI may only raise a warning, so false alarms can go up but never down here. The rules were corrected after reading this file's misses (see EVAL_COMPARISON.md), so the rules column is optimistic; no prompt was changed because of these messages.`, "");
  table(["Rules only", "Rules + AI"], [as(messages, rulesOnly(messages)), as(messages, typed)]);

  if (CHROME) {
    const rows = spread(messages, Math.min(SCREENSHOTS, MAX_PER_JOB));
    const shots = await drawMessages(rows);
    let unread = 0;
    const read: number[] = [];
    const seen = await inParallel(rows.map((r, i) => ({ r, shot: shots[i] })), async ({ r, shot }): Promise<Verdict> => {
      const x = await logged(logs.scan, 6_500, () => scanScreenshot(shot, "image/png", r.lang, config));
      if (!x) { unread++; return "cant_tell"; } // the app shows "could not read it", never a result
      read.push(wordsRead(r.text, x.extractedText));
      const links = checkLinks(x.extractedText);
      for (const host of x.links) {
        const f = links.some((l) => l.host === host) ? null : analyseUrl(host);
        if (f) links.push(f);
      }
      return decideHybrid({
        text: redactSecrets(x.extractedText).text, translatedText: redactSecrets(x.englishText).text, lang: r.lang, links, ai: opinionFromExtraction(x),
      }).verdict;
    }, 3);
    L.push("## Screenshots", "", `${rows.length} of the test messages, drawn as a phone message and sent as a picture. Clean pictures: photos of a screen, crops and blur are not covered.`, "");
    table(["Same messages as text, rules only", "Read from the picture"], [as(rows, rulesOnly(rows)), as(rows, seen)]);
    const average = read.reduce((a, b) => a + b, 0) / Math.max(1, read.length);
    L.push(`Words read correctly, on average: ${(100 * average).toFixed(1)}%. Pictures with no usable reading: ${of(unread, rows.length)}; the app then asks the person to type or say the message.`, "");
  } else {
    L.push("## Screenshots", "", "Not measured: no Chrome found to draw the pictures (set `CHROME_PATH`).", "");
  }

  // ---- 3: a second opinion on lesson answers ----
  const all = load<TeachBack>("datasets/teachback-answers.json");
  const answers = (["pass", "nopass", "unsafe"] as const).flatMap((label) => spread(all.filter((a) => a.label === label), Math.ceil(Math.min(LESSON_ANSWERS, MAX_PER_JOB) / 3)));
  const graded = await inParallel(answers, async (a) => {
    const pack = getPack(a.conceptId, a.lang);
    const points = pack.teachBack.rubric.map((p) => ({ id: p.id, label: p.label }));
    const second = await logged(logs.grade, 1_800, () => answerPerson(redactSecrets(a.text).text, { lang: a.lang, langName: a.lang === "gu" ? "Gujarati" : "English", question: pack.teachBack.question, points, topics: [a.conceptId] }, config));
    const llm = second?.points ?? null;
    const decide = (llm: LlmPointGrade[] | null) => {
      const g = gradeAnswer(a.text, pack.teachBack.rubric, pack.teachBack.misconceptions, { conceptId: a.conceptId, lang: a.lang, llm });
      return { passed: g.verdict === "understood" && !g.needsFollowUp, needsFollowUp: g.needsFollowUp };
    };
    return { a, llm, required: pack.teachBack.rubric.filter((p) => p.required).map((p) => p.id), rules: decide(null), both: decide(llm) };
  });
  const by = (label: TeachBack["label"]) => graded.filter((g) => g.a.label === label);
  const allCovered = (g: (typeof graded)[number]) => g.required.every((id) => g.llm?.some((p) => p.pointId === id && p.covered && !p.contradicted));
  L.push("## Lesson answers", "", `${answers.length} answers: ${by("pass").length} good, ${by("nopass").length} incomplete, ${by("unsafe").length} unsafe. The AI may credit an idea the rules missed, if it quotes the person. An answer the rules find unsafe never passes.`, "");
  L.push("| | Rules only | Rules + AI |", "| --- | --- | --- |");
  L.push(`| Good answers passed | ${of(by("pass").filter((g) => g.rules.passed).length, by("pass").length)} | ${of(by("pass").filter((g) => g.both.passed).length, by("pass").length)} |`);
  L.push(`| Incomplete answers wrongly passed | ${by("nopass").filter((g) => g.rules.passed).length} | ${by("nopass").filter((g) => g.both.passed).length} |`);
  L.push(`| Unsafe answers wrongly passed (must be 0) | ${by("unsafe").filter((g) => g.rules.passed).length} | ${by("unsafe").filter((g) => g.both.passed).length} |`);
  L.push(`| Asked one more question | ${graded.filter((g) => g.rules.needsFollowUp).length} | ${graded.filter((g) => g.both.needsFollowUp).length} |`, "");
  L.push(`The AI alone would have accepted ${of(by("pass").filter(allCovered).length, by("pass").length)} of the good and ${of(by("unsafe").filter(allCovered).length, by("unsafe").length)} of the unsafe answers. That is why the rules check every answer first.`, "");
  expect(by("unsafe").filter((g) => g.both.passed && !g.rules.passed)).toHaveLength(0);

  // ---- 4: answers from the lessons ----
  const questions = spread(load<Question>("datasets/test/questions.json"), MAX_PER_JOB);
  const picked = await inParallel(questions, async (q) => {
    const topic = askedConcept(q.text);
    const answer = await logged(logs.answer, 3_000, () =>
      answerPerson(q.text, { lang: q.lang, langName: q.lang === "gu" ? "Gujarati" : "English", topics: topic ? [topic] : [] }, config));
    return { q, ids: answer?.factIds ?? null, reply: answer?.reply ?? null };
  });
  const known = picked.filter((p) => p.q.accept.length > 0);
  const unknown = picked.filter((p) => p.q.accept.length === 0);
  const good = (p: (typeof picked)[number]) => p.ids !== null && p.q.accept.includes(p.ids[0]);
  L.push("## Questions people ask", "", `${questions.length} questions in English, Gujarati and mixed language. The AI picks sentences from Samjho's lessons, or writes a short answer itself when none fits.`, "", "| | |", "| --- | --- |");
  L.push(`| First sentence answers the question | ${of(known.filter(good).length, known.length)} |`);
  for (const style of ["en", "gu", "mixed"]) {
    const some = known.filter((p) => p.q.style === style);
    L.push(`| — ${{ en: "English", gu: "Gujarati", mixed: "mixed" }[style]} | ${of(some.filter(good).length, some.length)} |`);
  }
  L.push(`| Wrote its own answer although a lesson sentence fits | ${of(known.filter((p) => p.reply).length, known.length)} |`);
  L.push(`| Wrote its own answer when the lessons have none | ${of(unknown.filter((p) => p.reply).length, unknown.length)} |`);
  L.push(`| Gave an unrelated sentence instead | ${unknown.filter((p) => p.ids && p.ids.length > 0).length} |`, "");
  const wrong = picked.filter((p) => p.ids !== null && (p.q.accept.length ? !good(p) : p.ids.length > 0));
  if (wrong.length) L.push("To look at by hand (a different sentence can still be a fair answer):", "", ...wrong.map((p) => `- “${p.q.text}” → ${p.ids!.join(", ") || (p.reply ? "its own answer" : "no answer")}`), "");
  const written = picked.filter((p) => p.reply);
  if (written.length) L.push("Written by the AI. Read every one: no program can tell whether these are true.", "", ...written.map((p) => `- “${p.q.text}” → ${p.reply}`), "");

  // ---- speed, failures, cost ----
  const list = Object.values(logs);
  const costs = list.map((l) => l.cost);
  L.push("## Failures, speed and cost", "", ...CallLog.header, ...list.filter((l) => l.calls > 0).map((l) => l.row()), "");
  L.push("\"In time\" is how often the reply came before the app stops waiting and goes on with its rules. Measured from this computer, so a phone on a slow network will see less.", "");
  L.push(`This run made ${list.reduce((n, l) => n + l.calls, 1)} calls and cost about ${costs.some((c) => c === null) ? "an unknown amount (price of this model not listed)" : `$${(costs as number[]).reduce((a, b) => a + b, 0).toFixed(3)}`}, from list prices.`, "");
  L.push("## Not covered", "", "- Real messages, real users and real voices.", "- Whether a Gujarati sentence sounds right: a fluent speaker has to read it.", "- One run only. The model can answer a little differently next time.");

  mkdirSync(outDir, { recursive: true });
  const out = `${L.join("\n")}\n`;
  writeFileSync(join(outDir, "AI_MEASUREMENT.md"), out);
  process.stdout.write(`\n${out}`);
});
