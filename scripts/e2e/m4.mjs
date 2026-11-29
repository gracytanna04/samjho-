// Milestone 4 browser checks: backup export/import, family summary link,
// offline (service worker), fonts per script, PWA manifest, dev-only clock,
// audit UI items. Runs against the demo server on 3100.
import puppeteer from "puppeteer-core";
import { writeFileSync } from "node:fs";
const base = "http://localhost:3100";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, extra = "") => { results.push(ok); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  · " + extra : ""}`); };
const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const errors = [];

async function page(w = 390, lang = "gu", progress) {
  const ctx = await browser.createBrowserContext();
  const p = await ctx.newPage();
  await p.evaluateOnNewDocument(() => { try { if (!localStorage.getItem("samjho.companion.v1")) localStorage.setItem("samjho.companion.v1", JSON.stringify({ onboarded: true })); } catch {} });
  p.on("pageerror", (e) => errors.push(e.message));
  await p.setViewport({ width: w, height: 900 });
  await p.evaluateOnNewDocument((lang, progress) => {
    if (!sessionStorage.getItem("seeded")) {
      localStorage.setItem("samjho.settings.v1", JSON.stringify({ language: lang }));
      if (progress) localStorage.setItem("samjho.progress.v2", JSON.stringify(progress));
      sessionStorage.setItem("seeded", "1");
    }
  }, lang, progress ?? null);
  return { p, ctx };
}
const past = new Date(Date.now() - 3 * 864e5).toISOString();
const learned = { version: 2, concepts: { otp: { status: "learned", levelsSeen: ["simple"], teachBackAttempts: 1, lastVerdict: "understood", missingPointIds: [], misconceptionIds: [], learnedAt: past, startedAt: past, intervalIndex: 0, nextReviewAt: past, reviewHistory: [], updatedAt: past } } };

// ---- Backup export / import ----
{
  const { p, ctx } = await page(390, "gu", learned);
  await p.goto(base + "/settings", { waitUntil: "networkidle0" });
  // Capture the downloaded file's contents instead of saving to disk.
  await p.evaluate(() => {
    const orig = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      if (this.download) { window.__dl = { name: this.download }; fetch(this.href).then((r) => r.text()).then((t) => (window.__dl.text = t)); return; }
      return orig.call(this);
    };
  });
  await p.$eval('[data-testid="backup-export"]', (e) => e.scrollIntoView({ block: "center" }));
  await p.click('[data-testid="backup-export"]');
  await sleep(600);
  const dl = await p.evaluate(() => window.__dl);
  const file = dl?.name;
  const json = dl?.text ? JSON.parse(dl.text) : null;
  check("M4.1 progress file downloads with learned OTP", json?.kind === "samjho-progress-backup" && json.progress.concepts.otp.status === "learned", file);
  check("M4.2 backup holds no recordings / family data", json && !JSON.stringify(json).includes("family") && !JSON.stringify(json).includes("audio"));
  // import into a fresh profile
  const fresh = await page(390, "gu");
  await fresh.p.goto(base + "/settings", { waitUntil: "networkidle0" });
  json.settings.language = "en";
  writeFileSync("/tmp/samjho-import.json", JSON.stringify(json));
  const input = await fresh.p.$('[data-testid="backup-file"]');
  await input.uploadFile("/tmp/samjho-import.json");
  await sleep(400);
  const confirmText = await fresh.p.$eval('[role="alertdialog"]', (e) => e.innerText).catch(() => "");
  check("M4.3 import asks before replacing", confirmText.includes("1"), confirmText.slice(0, 60));
  const btn = await fresh.p.$$('[role="alertdialog"] button');
  await Promise.all([fresh.p.waitForNavigation({ waitUntil: "networkidle0" }), btn[0].click()]);
  const restored = await fresh.p.evaluate(() => JSON.parse(localStorage.getItem("samjho.progress.v2")).concepts.otp?.status);
  const h1 = await fresh.p.$eval("h1", (e) => e.textContent);
  check("M4.4 import restores progress and language", restored === "learned" && /[A-Za-z]/.test(h1), `${restored} · ${h1}`);
  writeFileSync("/tmp/samjho-bad.json", '{"hello":1}');
  await (await fresh.p.$('[data-testid="backup-file"]')).uploadFile("/tmp/samjho-bad.json");
  await sleep(300);
  check("M4.5 wrong file rejected", (await fresh.p.$eval('[role="status"]', (e) => e.innerText).catch(() => "")).length > 0);
  await fresh.ctx.close();
  await ctx.close();
}

// ---- Family summary link ----
{
  const { p, ctx } = await page(390, "gu", learned);
  await p.goto(base + "/family", { waitUntil: "networkidle0" });
  await p.evaluate(() => {
    const box = [...document.querySelectorAll("input[type=checkbox]")].at(-1);
    box.scrollIntoView({ block: "center" });
    box.click();
  });
  await sleep(150);
  await p.evaluate(() => {
    const b = [...document.querySelectorAll("button")].filter((x) => !x.disabled).find((x) => /અહેવાલ|report/i.test(x.textContent) && !/કૉપિ|Copy/.test(x.textContent));
    b?.scrollIntoView({ block: "center" });
    b?.click();
  });
  await sleep(300);
  const hasLinkBtn = await p.$('[data-testid="family-link"]');
  check("M4.6 'Make a link' appears only after opting in", !!hasLinkBtn);
  if (hasLinkBtn) {
    await p.$eval('[data-testid="family-link"]', (e) => e.scrollIntoView({ block: "center" }));
    await p.click('[data-testid="family-link"]');
    await sleep(300);
    const url = await p.$eval("#family-link-url", (e) => e.value);
    check("M4.7 link carries the summary in the # part only", /\/family\/summary#d=/.test(url) && !url.split("#")[0].includes("d="), url.slice(0, 60));
    const v = await page(390, "gu");
    await v.p.goto(url.replace(/^https?:\/\/[^/]+/, base), { waitUntil: "networkidle0" });
    const txt = await v.p.$eval("main", (e) => e.innerText);
    check("M4.8 summary link opens and shows learned topics", txt.includes("OTP") && !txt.includes("482913"), txt.slice(0, 50).replace(/\n/g, " "));
    await v.p.goto(base + "/family/summary#d=bad", { waitUntil: "networkidle0" });
    check("M4.9 broken link shows a clear message", (await v.p.$eval("main", (e) => e.innerText)).length > 20);
    await v.ctx.close();
  }
  await ctx.close();
}

// ---- PWA + offline ----
{
  const { p, ctx } = await page(390, "gu");
  const manifest = await (await p.goto(base + "/manifest.webmanifest")).json();
  check("M4.10 web app manifest with icons", manifest.icons?.length >= 3 && manifest.display === "standalone");
  await p.goto(base + "/", { waitUntil: "networkidle0" });
  await p.waitForFunction(() => navigator.serviceWorker?.controller || navigator.serviceWorker?.ready.then(() => true), { timeout: 10000 }).catch(() => {});
  await sleep(2500); // let precache finish
  await p.goto(base + "/learn/otp", { waitUntil: "networkidle0" }); // visit once while online
  await p.goto(base + "/", { waitUntil: "networkidle0" });
  await sleep(1500);
  await p.setOfflineMode(true);
  let offlineOk = false, offlineLesson = false, offlineRuko = false, offlineTalk = false;
  try {
    await p.goto(base + "/learn/otp", { waitUntil: "domcontentloaded", timeout: 8000 });
    offlineLesson = (await p.$eval("h1", (e) => e.textContent)).includes("OTP");
    await p.goto(base + "/ruko", { waitUntil: "domcontentloaded", timeout: 8000 });
    offlineRuko = (await p.$$eval("main ol li", (l) => l.length)) >= 5;
    await p.goto(base + "/learn/sim-swap", { waitUntil: "domcontentloaded", timeout: 8000 });
    offlineOk = (await p.$eval("h1", (e) => e.textContent)).length > 0;
    await p.goto(base + "/talk", { waitUntil: "domcontentloaded", timeout: 8000 });
    await sleep(800);
    await p.type("#talk-typed", "OTP એટલે શું?");
    await p.keyboard.press("Enter");
    await sleep(500);
    offlineTalk = (await p.$$('[data-role="samjho"]')).length >= 3;
  } catch (e) {
    console.log("   offline error:", e.message);
  }
  await p.setOfflineMode(false);
  check("M4.11 lesson opens offline", offlineLesson);
  check("M4.12 RUKO screen opens offline", offlineRuko);
  check("M4.13 a never-visited lesson (precached) opens offline", offlineOk);
  check("M4.14 typed conversation works offline (engine runs on device)", offlineTalk);
  await ctx.close();
}

// ---- Fonts load only for the script on screen ----
{
  const { p, ctx } = await page(390, "gu");
  const fonts = [];
  p.on("request", (r) => r.url().endsWith(".woff2") && fonts.push(r.url().split("/").pop()));
  await p.goto(base + "/learn", { waitUntil: "networkidle0" });
  const others = fonts.filter((f) => /tamil|telugu|bengali|kannada|malayalam|gurmukhi|oriya|devanagari/.test(f));
  check("M4.15 only Gujarati/Latin fonts download on a Gujarati page", others.length === 0, `${fonts.length} fonts: ${fonts.map((f) => f.replace(/-normal.*|\.woff2/, "")).join(", ").slice(0, 120)}`);
  await ctx.close();
}

// ---- Dev-only test clock, audit UI items ----
{
  const { p, ctx } = await page(390, "gu", learned);
  await p.goto(base + "/settings", { waitUntil: "networkidle0" });
  const clockHidden = !(await p.evaluate(() => document.body.innerText.includes("1 દિવસ આગળ")));
  await p.goto(base + "/settings?dev=1", { waitUntil: "networkidle0" });
  const clockShown = await p.evaluate(() => document.body.innerText.includes("1 દિવસ આગળ"));
  check("M4.16 test clock hidden unless ?dev=1", clockHidden && clockShown);
  await p.goto(base + "/revise", { waitUntil: "networkidle0" });
  const timelineButtons = await p.$$eval(".schedule button, [class*=timeline] button", (b) => b.length);
  check("M4.17 revision timeline is not made of buttons (A19)", timelineButtons === 0);
  await p.goto(base + "/check", { waitUntil: "networkidle0" });
  await p.type("#situation", "બેંકમાંથી ફોન આવ્યો, OTP માંગે છે");
  await p.click("button[class*=checkBtn]");
  await sleep(400);
  const resultTop = await p.$eval('[aria-labelledby="check-result-title"]', (e) => e.getBoundingClientRect().top + window.scrollY).catch(() => 99999);
  const exTop = await p.$eval("details", (e) => e.getBoundingClientRect().top + window.scrollY).catch(() => 0);
  check("M4.18 check result appears before the examples (A13)", resultTop < exTop, `result ${Math.round(resultTop)} < examples ${Math.round(exTop)}`);
  const small = await p.$$eval("main a, main button, header a, header button, main input[type=checkbox]", (els) =>
    els.filter((e) => e.offsetParent && e.getBoundingClientRect().height < 44 && e.getBoundingClientRect().width < 44).map((e) => e.outerHTML.slice(0, 60)));
  check("M4.19 no tap targets under 44 px on /check (A18)", small.length === 0, small.slice(0, 2).join(" | "));
  const banners = await p.$$eval(".demo-banner, [class*=demoBanner]", (b) => b.filter((x) => x.offsetParent).length);
  check("M4.20 no demo banner without ?dev=1 (A17)", banners === 0);
  await ctx.close();
}

console.log(`\n${results.filter(Boolean).length}/${results.length} checks passed · page errors: ${errors.length ? errors.join("; ") : "none"}`);
await browser.close();
