// Budget-phone pass (Part A3): a 2 GB Android Go-class phone, emulated in desktop Chrome.
// Chrome Android user agent, 360×640 @2x, touch, 4× CPU throttle, Slow 4G, small storage quota.
// The phone's own Noto fonts are emulated by the Noto fonts installed on this test machine
// (Android ships Noto Sans for every Indian script). Hindi and Tamil screens use PSEUDO-LOCALISED
// text (real letters of each script at realistic length, from the fake Sarvam), not translations.
// What can't be emulated here (audio after the screen locks, a real install prompt, real mic
// hardware) is listed as a manual check in docs/DEVICE_TEST.md.
//
// Needs: build on BASE made after a pseudo-localised freeze of hi + ta (see docs/TESTING.md).
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE ?? "http://localhost:3101";
const OUT = process.env.OUT ?? "/root/work/samjho/docs/screens/budget";
mkdirSync(OUT, { recursive: true });
const UA = "Mozilla/5.0 (Linux; Android 13; Go Edition) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const errors = [];
const ok = (name, cond, extra = "") => { results.push(cond); console.log(`${cond ? "PASS" : "FAIL"} ${name}${extra ? " · " + extra : ""}`); };
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required", "--use-fake-device-for-media-stream"] });

async function phone({ lang = "gu", textSize = "large", throttle = true, quotaMb = 0 } = {}) {
  const ctx = await b.createBrowserContext();
  const p = await ctx.newPage();
  await p.setUserAgent(UA);
  await p.setViewport({ width: 360, height: 640, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument((l, ts) => {
    if (sessionStorage.getItem("seeded")) return;
    localStorage.setItem("samjho.companion.v1", JSON.stringify({ onboarded: true }));
    localStorage.setItem("samjho.settings.v1", JSON.stringify({ language: l, textSize: ts }));
    sessionStorage.setItem("seeded", "1");
  }, lang, textSize);
  p.on("pageerror", (e) => errors.push(e.message));
  const cdp = await p.createCDPSession();
  if (throttle) {
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  }
  if (quotaMb) await cdp.send("Storage.overrideQuotaForOrigin", { origin: new URL(BASE).origin, quotaSize: quotaMb * 1024 * 1024 });
  return { p, ctx, cdp };
}
const overflowX = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const clipped = (p) => p.evaluate(() => {
  // text cut off inside its box (overflow hidden) or running out of the screen
  const bad = [];
  for (const el of document.querySelectorAll("main *, header *, nav *")) {
    if (el.closest(".sr-only")) continue; // screen-reader text is clipped on purpose
    if (!el.childElementCount && el.textContent.trim() && el.getClientRects().length) {
      const r = el.getBoundingClientRect();
      if (r.right > window.innerWidth + 1 || r.left < -1) bad.push(el.textContent.trim().slice(0, 30));
      const s = getComputedStyle(el);
      if (s.overflow === "hidden" && el.scrollWidth > el.clientWidth + 2 && s.textOverflow !== "ellipsis") bad.push("cut: " + el.textContent.trim().slice(0, 30));
    }
  }
  return bad;
});

// B1: load on the budget profile
{
  const { p, ctx } = await phone();
  const t0 = Date.now();
  await p.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector("[data-testid=today-card][data-kind]", { timeout: 30000 });
  const ms = Date.now() - t0;
  ok("B1 Home usable on a budget phone (4× CPU, Slow 4G), Gujarati", ms < 3000, `${ms} ms`);
  await sleep(1500);
  await p.screenshot({ path: `${OUT}/home-gu.png` });
  await ctx.close();
}

// B2: microphone permission denied → clear message, typing still works
{
  const { p, ctx, cdp } = await phone({ throttle: false });
  await cdp.send("Browser.setPermission", { permission: { name: "audioCapture" }, setting: "denied", origin: new URL(BASE).origin }).catch(() => {});
  await p.goto(BASE + "/talk", { waitUntil: "networkidle0" });
  await sleep(800);
  await p.click("[data-testid=talk-mic]").catch(() => {});
  await sleep(1500);
  const txt = await p.evaluate(() => document.body.innerText);
  ok("B2 mic blocked → says the permission is off and how to allow it", /પરવાનગી|permission/.test(txt), (txt.match(/[^\n]*(માઇક્રોફોન|icrophone)[^\n]*/) ?? [""])[0].slice(0, 90));
  ok("B2 mic blocked → typing is still offered", !!(await p.$("#talk-typed")));
  await p.screenshot({ path: `${OUT}/mic-denied-gu.png` });
  await ctx.close();
}

// B3: installable (PWA) and offline lessons
{
  const { p, ctx, cdp } = await phone({ throttle: false });
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  const man = await p.evaluate(async () => {
    const href = document.querySelector("link[rel=manifest]")?.getAttribute("href");
    return href ? (await fetch(href)).json() : null;
  });
  ok("B3 manifest: standalone, start_url, 192 + 512 + maskable icons", !!man && man.display === "standalone" && man.start_url === "/" && ["192x192", "512x512"].every((s) => man.icons.some((i) => i.sizes === s)) && man.icons.some((i) => i.purpose === "maskable"));
  await p.waitForFunction(() => navigator.serviceWorker?.controller || navigator.serviceWorker?.ready, { timeout: 10000 }).catch(() => {});
  await p.reload({ waitUntil: "networkidle0" });
  await sleep(3000); // precache lesson pages
  const sw = await p.evaluate(() => !!navigator.serviceWorker?.controller);
  ok("B3 service worker controls the page (works like an installed app)", sw);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await p.goto(BASE + "/learn/otp", { waitUntil: "domcontentloaded" }).catch(() => {});
  await sleep(1500);
  const lesson = await p.evaluate(() => document.querySelector("main")?.innerText ?? "");
  ok("B3 offline: the OTP lesson still opens", /OTP/.test(lesson) && lesson.length > 100, `${lesson.length} chars`);
  await p.goto(BASE + "/", { waitUntil: "domcontentloaded" }).catch(() => {});
  await sleep(1500);
  const home = await p.evaluate(() => document.body.innerText);
  ok("B3 offline: Home opens and says there is no internet", /ઇન્ટરનેટ|internet/i.test(home));
  await p.screenshot({ path: `${OUT}/offline-gu.png` });
  await ctx.close();
}

// B4: low storage (5 MB quota): lessons and audio still work, nothing crashes
{
  const { p, ctx } = await phone({ throttle: false, quotaMb: 5 });
  await p.goto(BASE + "/learn/otp", { waitUntil: "networkidle0" });
  await sleep(800);
  const before = errors.length;
  await p.evaluate(async () => { try { const c = await caches.open("fill"); await c.put("/x", new Response(new Blob([new Uint8Array(6 * 1024 * 1024)]))); } catch { /* quota hit: expected */ } });
  await p.goto(BASE + "/today", { waitUntil: "networkidle0" });
  await sleep(1500);
  ok("B4 storage full → lesson still plays, no page errors", errors.length === before && !!(await p.$("[data-testid=today-playbar], .label-demo")));
  await ctx.close();
}

// B5: Huge text, Gujarati / Hindi / Tamil: no sideways scrolling, nothing cut off, fonts render
for (const lang of ["gu", "hi", "ta"]) {
  const SCREENS = ["/", "/learn/otp", "/today", "/check", "/ruko", "/settings", "/revise", "/talk", "/family", "/my-learning", "/about", "/privacy", "/learn", "/demo"];
  const font = { gu: ["Noto Sans Gujarati", "ક"], hi: ["Noto Sans Devanagari", "क"], ta: ["Noto Sans Tamil", "க"] }[lang];
  const { p, ctx } = await phone({ lang, textSize: "huge", throttle: false });
  let worst = 0;
  const cut = [];
  for (const path of SCREENS) {
    await p.goto(BASE + path, { waitUntil: "networkidle0" });
    await sleep(900);
    const ox = await overflowX(p);
    if (ox > 1) cut.push(`${path}: sideways ${ox}px (${await p.evaluate(() => [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > innerWidth + 1).slice(0, 2).map((e) => e.tagName + "." + String(e.className).slice(0, 25) + " " + e.textContent.trim().slice(0, 20)).join(", "))})`);
    worst = Math.max(worst, ox);
    cut.push(...(await clipped(p)).map((c) => `${path}: ${c}`));
    if (path === "/" || path === "/ruko" || path === "/check") await p.screenshot({ path: `${OUT}/huge-${lang}${path === "/" ? "-home" : path.replace("/", "-")}.png` });
  }
  const scriptShown = await p.evaluate(() => document.body.innerText);
  const fontOk = await p.evaluate(([f, ch]) => document.fonts.check(`20px "${f}"`, ch), font);
  ok(`B5 ${lang}: shown in its own script`, lang === "gu" ? /[઀-૿]/.test(scriptShown) : lang === "hi" ? /[ऀ-ॿ]/.test(scriptShown) : /[஀-௿]/.test(scriptShown));
  ok(`B5 ${lang}: ${font[0]} renders (phone font, or downloaded if missing)`, fontOk);
  ok(`B5 ${lang} at Huge text: no sideways scrolling on 14 screens`, worst <= 1, `${worst}px`);
  ok(`B5 ${lang} at Huge text: no text cut off or off-screen`, cut.length === 0, cut.slice(0, 3).join(" | "));
  await ctx.close();
}

await b.close();
const passed = results.filter(Boolean).length;
console.log(`\n${passed}/${results.length} checks passed · page errors: ${errors.length ? [...new Set(errors)].slice(0, 3).join(" | ") : "none"}`);
process.exit(passed === results.length && !errors.length ? 0 : 1);
