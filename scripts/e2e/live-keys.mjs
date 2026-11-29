// Browser journeys for the key / provider-safety work.
// NO request interception: the real Samjho server routes run, and they call a
// LOCAL FAKE Sarvam (scripts/e2e/mock-sarvam.mjs on :4010). Everything Sarvam
// "says" here is SIMULATED; what is real is our server, routes, redaction,
// retry, error mapping, UI fallback and the key never reaching the browser.
//   3100 = demo build (no key) · 3101 = live build (fake canary key, SARVAM_API_BASE → mock)
import puppeteer from "puppeteer-core";
import { writeFileSync, unlinkSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const DEMO = "http://localhost:3100", LIVE = "http://localhost:3101", MOCK = "http://127.0.0.1:4010";
const CANARY = process.env.CANARY ?? "";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, extra = "") => { results.push({ name, ok }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  · " + extra : ""}`); };
const mock = async (path, body) => (await fetch(MOCK + path, body ? { method: "POST", body: JSON.stringify(body) } : {})).json();

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"],
});
async function page(base, path, lang = "en") {
  const ctx = await browser.createBrowserContext();
  const p = await ctx.newPage();
  const seen = { bodies: [], errors: [], apiCalls: [] };
  p.on("pageerror", (e) => seen.errors.push(e.message));
  p.on("response", async (r) => {
    if (!r.url().includes("/api/")) return;
    seen.apiCalls.push(new URL(r.url()).pathname);
    try { seen.bodies.push(await r.text()); } catch {}
  });
  await p.evaluateOnNewDocument((l) => {
    localStorage.setItem("samjho.companion.v1", JSON.stringify({ onboarded: true }));
    localStorage.setItem("samjho.settings.v1", JSON.stringify({ language: l }));
  }, lang);
  await p.setViewport({ width: 390, height: 900 });
  await p.goto(base + path, { waitUntil: "networkidle0" });
  return { p, ctx, seen };
}
const voiceState = (p) => p.$eval("[data-voice-state]", (e) => e.dataset.voiceState).catch(() => null);
async function waitState(p, want, ms = 8000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if ((await voiceState(p)) === want) return true; await sleep(80); }
  return false;
}
async function speak(p) {
  await p.$eval('[data-testid="talk-mic"]', (e) => e.scrollIntoView({ block: "center" }));
  await p.click('[data-testid="talk-mic"]');
  await waitState(p, "LISTENING", 3000);
  await sleep(1200);
  await p.click('[data-testid="talk-mic"]');
}
const turns = (p) => p.$$eval('[data-role="samjho"]', (els) => els.map((e) => e.innerText));
const you = (p) => p.$$eval('[data-role="you"]', (els) => els.map((e) => e.innerText));

// ---------- K: live mode with a key ----------
await mock("/__mock/reset", {});
{
  const { p, ctx, seen } = await page(LIVE, "/settings");
  const text = await p.$eval("main", (e) => e.innerText);
  check("K1 live: Settings says Live mode", text.includes("Live mode"));
  check("K2 live: languages show 'Voice not tested yet' until a real probe passes", text.includes("Voice not tested yet") && !text.includes("Voice tested\n"));
  check("K3 live: the key never reaches the browser (API responses)", CANARY.length > 8 && !seen.bodies.some((b) => b.includes(CANARY.slice(0, 10))));
  await ctx.close();
}
{
  const { p, ctx, seen } = await page(LIVE, "/talk", "gu");
  const ttsBefore = (await mock("/__mock/stats")).tts;
  await mock("/__mock/transcript", { text: "OTP એટલે શું? મારો OTP 482913 છે" });
  await speak(p);
  await sleep(2500);
  const st = await mock("/__mock/stats");
  const mine = await you(p);
  check("K4 live: mic → /api/stt → (simulated) Sarvam → transcript shown", st.stt >= 1 && mine.some((t) => t.includes("OTP")), mine.at(-1)?.slice(0, 60));
  check("K5 live: secret digits redacted before display", !mine.join(" ").includes("482913"));
  check("K6 live: reply spoken via /api/tts with the Gujarati v4-flash voice", st.tts > ttsBefore && st.ttsModels.at(-1) === "bulbul:v4-flash/pooja_gu_conversational/gu-IN", st.ttsModels.at(-1));
  check("K7 live: the server sent the real key to Sarvam (browser never had it)", st.keyOk === true && seen.apiCalls.includes("/api/stt") && seen.apiCalls.includes("/api/tts"));
  check("K8 live: no page errors", seen.errors.length === 0, seen.errors.join("; "));
  await ctx.close();
}
{
  const { p, ctx } = await page(LIVE, "/settings");
  const r = await p.evaluate(async () => {
    const tts = await fetch("/api/tts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "Your OTP is 482913. Card 4111 1111 1111 1111. Call 1930.", languageCode: "en" }) });
    return { status: tts.status, type: tts.headers.get("content-type"), redacted: tts.headers.get("x-redacted"), ms: tts.headers.get("x-tts-ms") };
  });
  const st = await mock("/__mock/stats");
  r.odia = await p.evaluate(async () => (await fetch("/api/tts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "ନମସ୍କାର।", languageCode: "od" }) })).headers.get("x-tts-voice"));
  check("K9 /api/tts redacts BEFORE calling the provider", r.status === 200 && r.redacted === "1" && !/482913|4111/.test(st.lastTtsText) && st.lastTtsText.includes("1930"), st.lastTtsText);
  check("K10 /api/tts returns audio + timing", r.type === "audio/mpeg" && Number(r.ms) >= 0, `${r.type} ${r.ms}ms`);
  check("K11 Odia uses the bulbul:v3 fallback", r.odia === "bulbul:v3/shreya", r.odia);
  await ctx.close();
}

// ---------- P: provider down / key rejected → text fallback ----------
for (const [mode, label] of [["down", "P1 provider down (503 twice)"], ["auth", "P2 key rejected (403)"]]) {
  await mock("/__mock/mode", { mode });
  const { p, ctx, seen } = await page(LIVE, "/talk");
  await speak(p);
  const errored = await waitState(p, "ERROR", 8000);
  const msg = await p.$eval("[data-voice-state]", (e) => e.innerText).catch(() => "");
  check(`${label} → friendly 'Voice is resting' message`, errored && /Voice is resting/.test(msg), `${errored ? "ERROR state" : "state " + (await voiceState(p))} · ${msg.replace(/\s+/g, " ").slice(0, 90)}`);
  const raw = seen.bodies.join(" ");
  check(`${label} → no raw provider error, no dev hint, no key in responses`, !/simulated|Invalid API key|Service unavailable|devHint/.test(raw) && !raw.includes(CANARY.slice(0, 10)));
  await p.type("#talk-typed", "What is OTP?");
  await p.keyboard.press("Enter");
  await sleep(800);
  const t = await turns(p);
  check(`${label} → typing still works`, t.some((x) => /OTP/.test(x) && x.length > 40), `${t.length} turns`);
  await ctx.close();
}
await mock("/__mock/mode", { mode: "ok" });

// ---------- D: demo mode without a key ----------
{
  const { p, ctx, seen } = await page(DEMO, "/talk");
  check("D1 demo: no mic button, no Sarvam call possible", !(await p.$('[data-testid="talk-mic"]')));
  const r = await p.evaluate(async () => (await fetch("/api/tts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "hi", languageCode: "en" }) })).status);
  check("D2 demo: /api/tts answers 503 no_key", r === 503);
  await p.type("#talk-typed", "What is OTP?");
  await p.keyboard.press("Enter");
  await sleep(600);
  check("D3 demo: typed conversation works", (await turns(p)).length >= 3);
  check("D4 demo: no page errors", seen.errors.length === 0, seen.errors.join("; "));
  await ctx.close();
}

// ---------- S: server-side checks ----------
{
  const h = await (await fetch(LIVE + "/api/health?dev=1")).text();
  const j = JSON.parse(h);
  check("S1 /api/health?dev=1 → keyPresent, mode, sttOk, ttsOk (simulated provider), no key", j.keyPresent && j.mode === "live" && j.sttOk && j.ttsOk && !h.includes(CANARY.slice(0, 10)), JSON.stringify({ keyPresent: j.keyPresent, mode: j.mode, sttOk: j.sttOk, ttsOk: j.ttsOk }));
  check("S2 /api/health hidden in production without ?dev=1", (await fetch(LIVE + "/api/health")).status === 404);
  const log = readFileSync("/tmp/live.log", "utf8");
  check("S3 server log has no key, no transcript, no spoken text", !log.includes(CANARY.slice(0, 10)) && !log.includes("482913") && !log.includes("એટલે"), log.split("\n").filter((l) => /\[(stt|tts)\]/.test(l)).slice(-2).join(" / "));
  // bundle scan, plus proof that the scanner catches a planted leak
  let clean = true;
  try { execFileSync("node", ["scripts/check-bundle.mjs"], { env: { ...process.env, SARVAM_API_KEY: CANARY }, stdio: "pipe" }); } catch { clean = false; }
  writeFileSync(".next/static/zz-planted-leak.js", `var k="${CANARY}";`);
  let caught = false;
  try { execFileSync("node", ["scripts/check-bundle.mjs"], { env: { ...process.env, SARVAM_API_KEY: CANARY }, stdio: "pipe" }); } catch { caught = true; }
  unlinkSync(".next/static/zz-planted-leak.js");
  check("S4 key not in .next/static, and the scanner catches a planted leak", clean && caught);
}

console.log(`\n${results.filter((r) => r.ok).length}/${results.length} checks passed`);
await browser.close();
process.exit(results.every((r) => r.ok) ? 0 : 1);
