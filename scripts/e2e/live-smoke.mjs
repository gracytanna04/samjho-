// Judge-path smoke test against a REAL deployed URL (no fakes, no interception).
//   node scripts/e2e/live-smoke.mjs https://samjho-xxxx.vercel.app
// Uses the real Sarvam voice if the site is in live mode (costs a few paise).
import puppeteer from "puppeteer-core";

const BASE = (process.argv[2] || process.env.SAMJHO_URL || "").replace(/\/+$/, "");
if (!BASE) { console.error("Usage: node scripts/e2e/live-smoke.mjs <url>"); process.exit(2); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, extra = "") => { results.push(ok); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  · " + extra : ""}`); };
const GOOD_EN = "An OTP is a one-time code that confirms a payment or login I am making. I should never share it with anyone.";

const browser = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
const ctx = await browser.createBrowserContext();
const p = await ctx.newPage();
const errors = [];
const tts = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("response", (r) => { if (r.url().endsWith("/api/tts")) tts.push(r.status()); });
await p.setViewport({ width: 390, height: 860 });
await p.evaluateOnNewDocument(() => localStorage.setItem("samjho.settings.v1", JSON.stringify({ language: "en" })));

const t0 = Date.now();
await p.goto(BASE + "/demo", { waitUntil: "networkidle0" });
await p.waitForSelector('[data-testid="demo-qr"] svg', { timeout: 8000 }).catch(() => {});
check("Demo page with QR", !!(await p.$('[data-testid="demo-qr"] svg')));
const status = await p.evaluate(async () => (await fetch("/api/speech/status")).json());
check("Voice mode is live", status.live === true, JSON.stringify({ live: status.live }));
await p.click('[data-testid="demo-hear"]');
await sleep(4000);
check("Gujarati voice plays (TTS 200)", tts.includes(200), `tts statuses ${tts.join(",")}`);
await p.click('[data-testid="demo-path-learn"]');
await p.waitForSelector("#talk-typed");
await sleep(2000);
await p.type("#talk-typed", GOOD_EN);
await p.keyboard.press("Enter");
await sleep(2500);
const prog = await p.evaluate(() => JSON.parse(localStorage.getItem("samjho.progress.v2") || "{}"));
check("Lesson completed by teach-back", prog.concepts?.otp?.status === "learned");
await p.goto(BASE + "/check", { waitUntil: "networkidle0" });
await p.click("details summary").catch(() => {});
const chip = await p.$('[class*="exampleChip"]');
if (chip) { await chip.evaluate((e) => e.scrollIntoView({ block: "center" })); await chip.click(); }
await sleep(1000);
check("Safety check result with 1930", /1930/.test(await p.$eval("main", (e) => e.innerText)));
await p.goto(BASE + "/ruko", { waitUntil: "networkidle0" });
check("RUKO opens", /RUKO|Stop/i.test(await p.$eval("main", (e) => e.innerText)));
check("Judge path under 3 minutes (automation)", Date.now() - t0 < 180000, `${Math.round((Date.now() - t0) / 1000)}s`);
check("No page errors", errors.length === 0, errors.join("; "));
check("/api/health hidden", (await fetch(BASE + "/api/health")).status === 404);

console.log(`\n${results.filter(Boolean).length}/${results.length} live checks passed`);
await browser.close();
process.exit(results.every(Boolean) ? 0 : 1);
