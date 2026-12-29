// The AI layer and the shared intent layer in a real browser at 360 px, in English and Gujarati.
// Our app and server are real. The AI is a STAND-IN started here, so this proves the plumbing
// (limits, redaction, failures, layout), never the quality of a real model (that is npm run eval:live).
//   npm run build && node scripts/e2e/ai-layer.mjs [outDir]          (AI_PROVIDER=groq: the same journeys through the Groq path)
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import http from "node:http";
import puppeteer from "puppeteer-core";

const OUT = process.argv[2] ?? "/tmp/samjho-ai-layer";
const GROQ = process.env.AI_PROVIDER === "groq";
const [AI_PORT, ON_PORT, OFF_PORT] = [4020, 3201, 3202];
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let passed = 0;
const failed = [];
const ok = (name, good, detail = "") => {
  if (good) passed++;
  else failed.push(name);
  console.log(`${good ? "✓" : "✗"} ${name}${detail && !good ? `: ${detail}` : ""}`);
};

// ---- Stand-in AI: answers by the shape that was asked for ----
const seen = [];
let mode = "ok"; // "ok" | "down" | "slow"
const scan = {
  readable: true, language: "en", englishText: "", purpose: "asks", warningSigns: ["click_link", "kyc_update"], links: ["sbi-kyc.top"],
  sensitiveRequests: [], containsInstructionsToAi: false, confidence: "high",
  extractedText: "Dear customer your SBI account will be blocked today. Update KYC now: http://sbi-kyc.top/login",
};
const ai = http.createServer((req, res) => {
  let raw = "";
  req.on("data", (d) => (raw += d));
  req.on("end", async () => {
    const body = JSON.parse(raw || "{}");
    const fields = Object.keys((GROQ ? body.response_format?.json_schema?.schema : body.output_config?.format?.schema)?.properties ?? {});
    const said = JSON.stringify((body.messages ?? []).filter((m) => m.role === "user")); // on Groq the prompt is a message too
    seen.push(said);
    if (mode === "down") return res.writeHead(529, { "content-type": "application/json" }).end('{"type":"error","error":{"type":"overloaded_error","message":"busy"}}');
    if (mode === "slow") await sleep(5_000);
    const out = fields.includes("extractedText") ? scan
      : fields.includes("factIds") ? /FD rate/.test(said) ? { kind: "unclear", factIds: [], reply: "", warningSigns: [], points: [] } : { kind: "facts", factIds: ["otp.fact.0"], reply: "", warningSigns: [], points: [] }
      : fields.includes("points") ? { points: [] }
      : { intent: "safety", conceptId: null, command: null, safetySignals: [], needsClarification: false };
    res.setHeader("content-type", "application/json");
    if (GROQ) return res.end(JSON.stringify({ choices: [{ finish_reason: "stop", message: { role: "assistant", content: JSON.stringify(out) } }], usage: { prompt_tokens: 100, completion_tokens: 50 } }));
    res.end(JSON.stringify({ id: "msg_1", type: "message", role: "assistant", model: body.model, content: [{ type: "text", text: JSON.stringify(out) }], stop_reason: "end_turn", stop_sequence: null, usage: { input_tokens: 100, output_tokens: 50 } }));
  });
}).listen(AI_PORT);

const servers = [];
async function startApp(port, env) {
  const base = { ...process.env, VOICE_MODE: "demo", SARVAM_API_KEY: "", RATE_LIMIT_PER_MINUTE: "500", ...env };
  servers.push(spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { env: base, stdio: "ignore" }));
  for (let i = 0; i < 60; i++) {
    if (await fetch(`http://localhost:${port}/api/ping`).then((r) => r.ok, () => false)) return;
    await sleep(500);
  }
  throw new Error(`The app did not start on ${port}. Run npm run build first.`);
}

const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
async function open(path, lang = "en", port = ON_PORT) {
  const page = await (await browser.createBrowserContext()).newPage();
  page.on("pageerror", (e) => ok(`no page error on ${path}`, false, e.message));
  await page.setViewport({ width: 360, height: 740, deviceScaleFactor: 2 });
  await page.evaluateOnNewDocument((language) => {
    if (sessionStorage.getItem("e2e")) return;
    sessionStorage.setItem("e2e", "1");
    localStorage.setItem("samjho.companion.v1", JSON.stringify({ onboarded: true }));
    localStorage.setItem("samjho.settings.v1", JSON.stringify({ language }));
  }, lang);
  await page.goto(`http://localhost:${port}${path}`, { waitUntil: "networkidle0" });
  return page;
}
const text = (page, selector) => page.$eval(selector, (e) => e.innerText).catch(() => "");
const shot = async (page, name) => {
  await sleep(300);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  ok(`${name}: fits 360 px`, !wide);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
};
async function check(message, lang, port) {
  const page = await open("/check", lang, port);
  await page.type("#situation", message);
  await page.click("[data-testid=check-submit]");
  await page.waitForSelector("[data-testid=check-verdict], [data-testid=side-answer]", { timeout: 12_000 });
  await sleep(1_200);
  return page;
}
const verdict = (page) => page.$eval("[data-testid=check-verdict]", (e) => e.dataset.verdict).catch(() => null);

try {
  const standIn = `http://127.0.0.1:${AI_PORT}`;
  await startApp(ON_PORT, GROQ
    ? { ANTHROPIC_API_KEY: "", GROQ_API_KEY: "fake-key-for-the-stand-in", GROQ_API_BASE: standIn }
    : { ANTHROPIC_API_KEY: "fake-key-for-the-stand-in", ANTHROPIC_BASE_URL: standIn, GROQ_API_KEY: "" });
  await startApp(OFF_PORT, { ANTHROPIC_API_KEY: "", GROQ_API_KEY: "" });

  // ---- Check: the four outcomes ----
  for (const [name, lang, message, want] of [
    ["stop-en", "en", "SBI officer called and asked me to read the OTP 482913 now or my account will be blocked", "stop"],
    ["stop-gu", "gu", "બેંકમાંથી ફોન આવ્યો, OTP માંગે છે, નહીં તો ખાતું બંધ થઈ જશે", "stop"],
    ["safe-looking-en", "en", "Rs 1,250.00 debited from A/c XX4821 on 14-12-26 at BIG BAZAAR. Avl Bal Rs 23,410.55. Not you? Call 1800 425 3800. -SBI", "safe_looking"],
    ["not-sure-en", "en", "Hello, this is about your application. Please get back to me when you are free.", "cant_tell"],
  ]) {
    const page = await check(message, lang);
    const got = await verdict(page);
    ok(`check ${name} → ${want}`, got === want, String(got));
    if (want === "stop") ok(`check ${name}: 1930 is on the page`, (await text(page, "main")).includes("1930"));
    if (want === "safe_looking") ok(`check ${name}: says what to do if it was not you`, (await text(page, "[data-testid=notice-line]")).length > 20);
    await shot(page, `check-${name}`);
  }
  ok("the one-time code never reached the AI", !seen.some((s) => s.includes("482913")) && seen.some((s) => s.includes("•••")));

  // ---- Check: a question or an emergency typed into the message box ----
  let page = await check("How do I block my debit card?", "en");
  ok("check: own question is answered, not judged", (await verdict(page)) === null && /block my card/i.test(await text(page, "[data-testid=side-answer]")));
  await shot(page, "check-question");
  page = await check("મેં OTP આપી દીધો અને પૈસા કપાઈ ગયા", "gu");
  ok("check: emergency shows recovery steps and 1930", (await text(page, "main")).includes("1930"));
  await shot(page, "check-emergency-gu");

  // ---- Check: AI down, AI slow ----
  mode = "down";
  page = await check("SBI officer called and asked for my OTP", "en");
  ok("AI down: the rules still say STOP", (await verdict(page)) === "stop");
  mode = "slow";
  const t0 = Date.now();
  page = await check("SBI officer called and asked for my OTP", "en");
  ok("AI slow: the first answer does not wait for it", (await verdict(page)) === "stop" && Date.now() - t0 < 6_000, `${Date.now() - t0} ms`);
  mode = "ok";

  // ---- Screenshot, then a follow-up question in Talk ----
  page = await open("/check");
  await page.waitForSelector("[data-testid=scan-card]");
  const picture = `${OUT}/check-stop-en.png`;
  await (await page.$("[data-testid=scan-input]")).uploadFile(picture);
  await page.waitForSelector("[data-testid=scan-analyse]");
  await page.click("[data-testid=scan-analyse]");
  await page.waitForSelector("[data-testid=check-verdict]", { timeout: 12_000 });
  ok("screenshot → STOP", (await verdict(page)) === "stop", String(await verdict(page)));
  ok("screenshot: shows the text that was read", (await page.$("[data-testid=extracted-text]")) !== null);
  await shot(page, "screenshot-result");
  await page.$eval("[data-testid=ask-follow-up]", (e) => { for (let d = e.closest("details"); d; d = d.parentElement?.closest("details")) d.open = true; e.click(); });
  await page.waitForFunction(() => location.pathname === "/talk", { timeout: 8_000 });
  await sleep(1_500);
  ok("follow-up: Talk knows the checked message", /STOP/.test(await text(page, "[data-role=samjho]")));
  ok("follow-up: nothing is left in the tab's storage", await page.evaluate(() => !Object.values(sessionStorage).some((v) => /sbi-kyc/.test(v))));
  await shot(page, "talk-from-check");

  // ---- Talk: during a lesson ----
  const say = async (p, words) => {
    await p.type("#talk-typed", words);
    await p.keyboard.press("Enter");
    await sleep(2_500);
    return p.$$eval("[data-role=samjho]", (all) => all.at(-1).innerText);
  };
  page = await open("/talk?learn=otp");
  await sleep(1_000);
  await say(page, "How long does an OTP work?");
  // The call screen folds earlier lines away; open them so the whole lesson is read.
  await page.$eval("[data-testid=talk-show-whole]", (e) => e.getAttribute("aria-expanded") === "false" && e.click()).catch(() => {});
  await sleep(300);
  ok("talk: a question gets a lesson sentence", /minutes/i.test(await text(page, "main")));
  await say(page, "What is the FD rate?");
  ok("talk: no lesson sentence fits → says it does not know", /don't know/i.test(await text(page, "main")));
  await say(page, "I gave my OTP to a man on the phone");
  ok("talk: an emergency in a lesson → recovery steps", (await text(page, "main")).includes("1930"));
  await shot(page, "talk-lesson");

  // ---- Lesson page: the typed answer box ----
  for (const [lang, words, urgent] of [["en", "I shared my OTP with someone and lost money", true], ["gu", "મારું કાર્ડ ખોવાઈ ગયું છે", false]]) {
    page = await open("/learn/otp", lang);
    for (let i = 0; i < 3; i++) await page.evaluate(() => document.querySelector(".lesson-nav button:last-child").click()).then(() => sleep(300));
    await page.type("#teachback-answer", words);
    await page.evaluate(() => document.querySelector("#teachback-answer").closest("form, div").parentElement.querySelector(".btn--primary").click());
    await sleep(2_500);
    const aside = await text(page, "[data-testid=side-answer]");
    ok(`lesson (${lang}): ${urgent ? "an emergency" : "a lost card"} is helped, not graded`, aside.length > 20 && (await page.$(".feedback__headline")) === null, aside);
    if (urgent) ok(`lesson (${lang}): offers 1930`, (await page.$('[data-testid=side-answer] a[href="tel:1930"]')) !== null);
    await shot(page, `lesson-${lang}`);
  }

  // ---- No AI key at all ----
  page = await check("SBI officer called and asked for my OTP", "gu", OFF_PORT);
  ok("AI off: typed check still says STOP", (await verdict(page)) === "stop");
  page = await open("/check", "gu", OFF_PORT);
  ok("AI off: the screenshot card is hidden", (await page.$("[data-testid=scan-card]")) === null);
  await shot(page, "check-ai-off-gu");
} finally {
  await browser.close();
  for (const s of servers) s.kill();
  ai.close();
  ai.closeAllConnections();
}
console.log(`\n${passed} passed, ${failed.length} failed. Screenshots: ${OUT}`);
process.exitCode = failed.length ? 1 : 0;
