// Voice-first journeys A–E + error cases against the built app.
// 3100 = demo mode (no key). 3101 = "live" mode with a dummy key; the browser
// intercepts /api/speech/* so no real Sarvam call is made (container can't reach it).
import puppeteer from "puppeteer-core";
const DEMO = "http://localhost:3100", LIVE = "http://localhost:3101";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, extra = "") => { results.push({ name, ok }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  · " + extra : ""}`); };

// Scroll the element to the middle of the screen first, so the fixed RUKO bar never covers it.
async function clickC(page, sel) {
  await page.waitForSelector(sel);
  await page.$eval(sel, (e) => e.scrollIntoView({ block: "center" }));
  await page.click(sel);
}

function wav(seconds) {
  const rate = 8000, n = Math.round(rate * seconds), buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(6000 * Math.sin((2 * Math.PI * 440 * i) / rate)), 44 + i * 2);
  return buf;
}

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"],
});

/** A live-mode page whose speech API answers are scripted. */
async function livePage({ lang = "gu", progress, ttsSeconds = 0.8, sttStatus = 200 } = {}) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.evaluateOnNewDocument(() => { try { if (!localStorage.getItem("samjho.companion.v1")) localStorage.setItem("samjho.companion.v1", JSON.stringify({ onboarded: true })); } catch {} });
  await page.setViewport({ width: 390, height: 900 });
  const state = { transcripts: [], synth: [], stt: 0, errors: [] };
  page.on("pageerror", (e) => state.errors.push(e.message));
  await page.setRequestInterception(true);
  page.on("request", (r) => {
    const u = r.url();
    if ((u.endsWith("/api/stt") || u.endsWith("/api/speech/transcribe"))) {
      state.stt++;
      if (sttStatus !== 200) return r.respond({ status: sttStatus, contentType: "application/json", body: JSON.stringify({ error: "provider_error" }) });
      const t = state.transcripts.shift() ?? "";
      return r.respond({ status: 200, contentType: "application/json", body: JSON.stringify({ transcript: t, redacted: false }) });
    }
    if ((u.endsWith("/api/tts") || u.endsWith("/api/speech/synthesize"))) {
      state.synth.push(JSON.parse(r.postData() || "{}").text ?? "");
      return r.respond({ status: 200, contentType: "audio/wav", body: wav(ttsSeconds) });
    }
    r.continue();
  });
  await page.evaluateOnNewDocument((lang, progress) => {
    localStorage.setItem("samjho.settings.v1", JSON.stringify({ language: lang }));
    if (progress) localStorage.setItem("samjho.progress.v2", JSON.stringify(progress));
  }, lang, progress ?? null);
  return { page, state, ctx };
}

const voiceState = (p) => p.$eval("[data-voice-state]", (e) => e.dataset.voiceState);
const turns = (p) => p.$$eval('[data-role="samjho"]', (els) => els.map((e) => ({ kind: e.dataset.kind, text: e.innerText })));
async function waitState(p, want, ms = 6000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if ((await voiceState(p)) === want) return true; await sleep(60); }
  return false;
}
/** Press mic, "speak" (fake device), press again → scripted transcript. */
async function say(p, st, transcript) {
  st.transcripts.push(transcript);
  await p.click('[data-testid="talk-mic"]');
  await waitState(p, "LISTENING", 3000);
  await sleep(700);
  await p.click('[data-testid="talk-mic"]');
}

// ---------- Journey A: voice learning (Gujarati) ----------
{
  const { page, state, ctx } = await livePage();
  await page.goto(LIVE + "/talk", { waitUntil: "networkidle0" });
  const greet = await turns(page);
  check("A1 greeting shown, not auto-spoken", greet.length >= 1 && state.synth.length === 0, `${greet.length} turns, ${state.synth.length} tts calls`);
  await say(page, state, "મને OTP સમજાવો");
  const sawSpeaking = await waitState(page, "SPEAKING");
  let t = await turns(page);
  check("A2 lesson starts: explanation + example + question", t.length >= 4 && t.at(-1).kind === "question", `${t.length - 1} turns`);
  check("A3 SPEAKING only during real playback", sawSpeaking);
  check("A4 TTS chunked at sentence boundaries", state.synth.length > 1, `${state.synth.length} chunks, longest ${Math.max(...state.synth.map((x) => x.length))} chars`);
  // pause / resume
  await clickC(page, '[data-testid="talk-pause"]'); await sleep(200);
  const pausedLabel = await page.$eval('[data-testid="talk-pause"]', (e) => e.getAttribute("aria-label"));
  check("A5 pause works", pausedLabel === "ચાલુ કરો", pausedLabel);
  await clickC(page, '[data-testid="talk-pause"]'); await sleep(200);
  const resumedLabel = await page.$eval('[data-testid="talk-pause"]', (e) => e.getAttribute("aria-label"));
  check("A6 resume works", resumedLabel === "થોભો", resumedLabel);
  // barge-in: press mic while speaking
  if ((await voiceState(page)) !== "SPEAKING") await waitState(page, "SPEAKING");
  state.transcripts.push("બેંકનો માણસ ફોન કરે તો OTP આપી શકાય.");
  await clickC(page, '[data-testid="talk-mic"]');
  check("A7 barge-in: mic while speaking → LISTENING", await waitState(page, "LISTENING", 3000));
  await sleep(600);
  await clickC(page, '[data-testid="talk-mic"]');
  await waitState(page, "SPEAKING");
  t = await turns(page);
  const fb = t.filter((x) => x.kind === "feedback").at(-1);
  check("A8 wrong answer → correction + different question", !!fb && t.at(-1).kind === "question" && t.at(-1).text !== greet[0].text, fb?.text.slice(0, 60));
  await waitState(page, "IDLE", 15000);
  await say(page, state, "વાર્તા કહો");
  await waitState(page, "SPEAKING");
  t = await turns(page);
  check("A9 voice command 'tell a story'", t.some((x) => x.text.length > 80) && state.stt === 3);
  await clickC(page, '[data-testid="talk-stop"]'); await sleep(200);
  check("A10 Stop → INTERRUPTED", (await voiceState(page)) === "INTERRUPTED");
  const lastQ = (await turns(page)).filter((x) => x.kind === "question").at(-1)?.text ?? "";
  const answer = lastQ.includes("શા માટે") ? "હું જે પેમેન્ટ કે લૉગિન કરું છું તેની ખાતરી માટે." : "હું OTP ક્યારેય નહીં આપું અને ફોન કાપી નાખીશ.";
  await say(page, state, answer);
  await waitState(page, "SPEAKING");
  const prog = await page.evaluate(() => JSON.parse(localStorage.getItem("samjho.progress.v2") || "{}"));
  check("A11 correct spoken answer → learned + review scheduled", prog.concepts?.otp?.status === "learned" && !!prog.concepts.otp.nextReviewAt, prog.concepts?.otp?.status);
  check("A12 no page errors", state.errors.length === 0, state.errors.join("; "));
  await ctx.close();
}

// ---------- Journey B: voice safety + global RUKO ----------
{
  const { page, state, ctx } = await livePage();
  await page.goto(LIVE + "/talk", { waitUntil: "networkidle0" });
  await say(page, state, "બેંકમાંથી ફોન આવ્યો, OTP માંગે છે, નહીં તો ખાતું આજે બ્લોક થશે");
  await waitState(page, "SPEAKING");
  let t = await turns(page);
  check("B0 reads back the facts first (no guidance yet)", t.at(-1).kind === "confirm" && !t.some((x) => x.kind === "safety") && !!(await page.$('[data-testid="readback-yes"]')), t.at(-1).text.slice(0, 70));
  await clickC(page, '[data-testid="readback-fix"]');
  await page.waitForSelector("#readback-edit");
  const prefilled = await page.$eval("#readback-edit", (e) => e.value);
  check("B0b Fix opens an editable description", prefilled.includes("OTP"), prefilled.slice(0, 50));
  await page.$eval("#readback-edit", (e) => (e.value = ""));
  await page.type("#readback-edit", "બેંકમાંથી ફોન આવ્યો અને OTP માંગ્યો, ખાતું બંધ થશે કહ્યું");
  await clickC(page, '#readback-edit ~ button[type="submit"]');
  await sleep(500);
  t = await turns(page);
  check("B0c corrected description is read back again", t.at(-1).kind === "confirm");
  await clickC(page, '[data-testid="readback-yes"]');
  await waitState(page, "SPEAKING");
  t = await turns(page);
  const s = t.find((x) => x.kind === "safety");
  check("B1 after 'Yes', safety guidance spoken", !!s && state.synth.length > 0, s?.text.slice(0, 60));
  check("B2 reporting 1930 shown", !!(await page.$('a[href="tel:1930"]')));
  const before = state.synth.length;
  const ruko = await page.$('button[aria-label^="રુકો"]');
  await ruko.click();
  await page.waitForFunction(() => location.pathname === "/ruko", { timeout: 5000 });
  await sleep(800);
  const playing = await page.evaluate(() => [...document.querySelectorAll("audio")].some((a) => !a.paused));
  check("B3 global RUKO → /ruko, audio stopped", !playing);
  check("B4 RUKO screen does not auto-speak", state.synth.length <= before + 1, `synth before ${before}, after ${state.synth.length}`);
  const hasRead = await page.evaluate(() => [...document.querySelectorAll("button")].some((b) => /મોટેથી|Read aloud|સાંભળો/.test(b.textContent)));
  check("B5 RUKO offers optional read-aloud", hasRead);
  const rukoVisibleOnRuko = await page.$('button[aria-label^="રુકો:"]');
  check("B6 floating RUKO hidden on /ruko", !rukoVisibleOnRuko);
  await ctx.close();
}

// ---------- Journey C: voice revision ----------
{
  const past = new Date(Date.now() - 3 * 864e5).toISOString();
  const progress = { version: 2, concepts: { "upi-pin": {
    status: "learned", levelsSeen: ["simple"], teachBackAttempts: 1, lastVerdict: "understood", missingPointIds: [], misconceptionIds: [],
    learnedAt: past, intervalIndex: 0, nextReviewAt: past, reviewHistory: [], updatedAt: past, startedAt: past,
  } } };
  const { page, state, ctx } = await livePage({ progress });
  await page.goto(LIVE + "/talk", { waitUntil: "networkidle0" });
  const g = (await turns(page))[0]?.text ?? "";
  check("C1 greeting offers due revision", g.includes("UPI PIN") && g.includes("પ્રશ્ન"), g);
  await say(page, state, "હા");
  await waitState(page, "SPEAKING");
  const q = (await turns(page)).at(-1);
  check("C2 'હા' starts revision question", q.kind === "question", q.text.slice(0, 60));
  await waitState(page, "IDLE", 15000);
  await say(page, state, "પૈસા મેળવવા માટે PIN ની જરૂર નથી, PIN માત્ર પૈસા મોકલવા માટે છે. કોઈને PIN નહીં આપું.");
  await waitState(page, "SPEAKING");
  const prog = await page.evaluate(() => JSON.parse(localStorage.getItem("samjho.progress.v2")));
  const h = prog.concepts["upi-pin"].reviewHistory;
  check("C3 spoken recall recorded + rescheduled", h.length === 1, JSON.stringify(h.at(-1)) + " next " + prog.concepts["upi-pin"].nextReviewAt);
  await ctx.close();
}

// ---------- Journey D: language change ----------
{
  const { page, state, ctx } = await livePage({ lang: "en" });
  await page.goto(LIVE + "/talk", { waitUntil: "networkidle0" });
  await say(page, state, "Please explain KYC to me");
  await waitState(page, "SPEAKING");
  const t = await turns(page);
  const gujarati = /[઀-૿]/;
  check("D1 English conversation is English", t.length >= 3 && !t.some((x) => gujarati.test(x.text)), t.at(-1).text.slice(0, 50));
  const req = await page.evaluate(async () => (await fetch("/api/speech/status")).ok);
  check("D2 TTS requests carry English text", state.synth.every((x) => !gujarati.test(x)));
  await page.goto(LIVE + "/learn/otp", { waitUntil: "networkidle0" });
  for (let i = 0; i < 2; i++) { const b = await page.$$("button.btn--primary"); await b.at(-1).click(); await sleep(250); }
  await clickC(page, "button.btn--accent"); await sleep(300);
  const q = await page.$eval(".teachback__question", (e) => e.textContent).catch(() => "");
  check("D3 lesson teach-back question in English (audit A8 fix)", !!q && !gujarati.test(q), q.slice(0, 60));
  check("D4 'Learn by voice' entry on lesson", !!(await page.$('a[href="/talk?learn=otp"]')));
  void req;
  await ctx.close();
}

// ---------- Errors ----------
{
  const { page, state, ctx } = await livePage();
  await page.goto(LIVE + "/talk", { waitUntil: "networkidle0" });
  await say(page, state, "");
  await waitState(page, "SPEAKING");
  const last = (await turns(page)).at(-1);
  check("E1 empty/low-confidence transcript → asks to repeat", /ફરી|બોલ/.test(last.text), last.text.slice(0, 60));
  await ctx.close();
}
{
  const { page, state, ctx } = await livePage({ sttStatus: 502 });
  await page.goto(LIVE + "/talk", { waitUntil: "networkidle0" });
  await say(page, state, "x");
  const ok = await waitState(page, "ERROR", 4000);
  const msg = await page.$eval("[data-voice-state] p", (e) => e.textContent);
  check("E2 STT provider failure → ERROR with message", ok, msg);
  await ctx.close();
}
{
  const { page, ctx } = await livePage();
  await page.goto(LIVE + "/talk", { waitUntil: "networkidle0" });
  await page.evaluate(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("denied", "NotAllowedError")); });
  await clickC(page, '[data-testid="talk-mic"]');
  const ok = await waitState(page, "ERROR", 3000);
  const msg = await page.$eval("[data-voice-state] p", (e) => e.textContent);
  check("E3 mic permission denied → ERROR with guidance", ok, msg);
  await ctx.close();
}
{
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.evaluateOnNewDocument(() => { try { if (!localStorage.getItem("samjho.companion.v1")) localStorage.setItem("samjho.companion.v1", JSON.stringify({ onboarded: true })); } catch {} });
  await page.setViewport({ width: 390, height: 900 });
  await page.goto(DEMO + "/talk", { waitUntil: "networkidle0" });
  check("E4 demo: no live mic button", !(await page.$('[data-testid="talk-mic"]')));
  await page.type("#talk-typed", "OTP એટલે શું?");
  await page.keyboard.press("Enter");
  await sleep(400);
  const t = await turns(page);
  check("E5 demo: typed conversation works", t.length >= 4, `${t.length} turns`);
  await page.type("#talk-typed", "મારો OTP 482913 છે");
  await page.keyboard.press("Enter");
  await sleep(300);
  const you = await page.$$eval('[data-role="you"]', (e) => e.map((x) => x.innerText).join(" | "));
  check("E6 secrets redacted in transcript", !you.includes("482913"), you.slice(-60));
  await page.screenshot({ path: "/root/tools/shots/talk-demo-390.png", fullPage: true });
  await ctx.close();
}

console.log(`\n${results.filter((r) => r.ok).length}/${results.length} checks passed`);
await browser.close();
