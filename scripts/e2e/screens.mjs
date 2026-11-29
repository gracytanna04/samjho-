// 360 px Gujarati screenshots of every screen → docs/screens/ (demo server :3100).
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const base = "http://localhost:3100";
const out = process.env.OUT || "/root/work/samjho/docs/screens";
mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const day = (d) => new Date(Date.now() - d * 86400000);
const iso = (d) => day(d).toISOString();
const key = (d) => { const x = day(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };

async function page(seed) {
  const ctx = await browser.createBrowserContext();
  const p = await ctx.newPage();
  await p.evaluateOnNewDocument((seed) => {
    if (sessionStorage.getItem("__s")) return;
    sessionStorage.setItem("__s", "1");
    localStorage.setItem("samjho.settings.v1", JSON.stringify({ language: "gu" }));
    for (const [k, v] of Object.entries(seed || {})) localStorage.setItem(k, JSON.stringify(v));
  }, seed);
  await p.setViewport({ width: 360, height: 780, deviceScaleFactor: 2 });
  p.ctx = ctx;
  return p;
}
async function shot(p, name, full = true) {
  // Full-page shots start from the top so the sticky header and RUKO bar sit in place.
  if (full) await p.evaluate(() => window.scrollTo(0, 0));
  await sleep(350);
  await p.screenshot({ path: `${out}/${name}.png`, fullPage: full });
  console.log("saved", name);
}
async function click(p, sel) {
  await p.waitForSelector(sel, { visible: true });
  await p.$eval(sel, (e) => e.scrollIntoView({ block: "center" }));
  await sleep(80);
  await p.click(sel);
}

const companion = { onboarded: true, name: "કાંતાબેન", learningDays: [key(9), key(7), key(5), key(3), key(2), key(1)], lastVisitAt: iso(0.1) };
const learned = (id, d) => ({ status: "learned", startedAt: iso(d), learnedAt: iso(d), levelsSeen: ["simple", "analogy"], teachBackAttempts: 1, lastVerdict: "understood", missingPointIds: [], misconceptionIds: [], intervalIndex: 0, nextReviewAt: iso(d - 1), reviewHistory: [], updatedAt: iso(d) });
const progress = { version: 2, concepts: { otp: learned("otp", 3), "upi-pin": learned("upi-pin", 0.5) } };

// Onboarding
{
  const p = await page({});
  await p.goto(base + "/welcome", { waitUntil: "networkidle0" });
  await shot(p, "01-welcome-language");
  await click(p, "[data-testid=welcome-lang-gu]");
  await p.type("[data-testid=welcome-name]", "કાંતાબેન");
  await shot(p, "02-welcome-name");
  await click(p, "[data-testid=welcome-next]");
  await shot(p, "03-welcome-promise");
  await p.ctx.close();
}
// Home (with a due revision), viewport + full
{
  const p = await page({ "samjho.companion.v1": companion, "samjho.progress.v2": progress });
  await p.goto(base + "/", { waitUntil: "networkidle0" });
  await p.waitForSelector("[data-testid=today-card][data-kind]");
  await shot(p, "04-home-above-the-fold", false);
  await shot(p, "05-home-full");
  await p.ctx.close();
}
// Welcome back
{
  const p = await page({ "samjho.companion.v1": { ...companion, lastVisitAt: iso(4) } });
  await p.goto(base + "/", { waitUntil: "networkidle0" });
  await p.waitForSelector("[data-testid=welcome-back]");
  await shot(p, "06-home-welcome-back", false);
  await p.ctx.close();
}
// Today's Talk: story, answered, end card; lesson; revision
{
  const p = await page({ "samjho.companion.v1": companion });
  await p.goto(base + "/today?story=diwali-offer", { waitUntil: "networkidle0" });
  await shot(p, "07-today-story");
  await click(p, "[data-testid=answer-no]");
  await p.waitForSelector(".celebration");
  await shot(p, "08-today-story-celebration", false);
  await click(p, "[data-testid=today-finish]");
  await p.waitForSelector("[data-testid=see-you]");
  await shot(p, "09-today-see-you-tomorrow");
  await p.goto(base + "/today?learn=kyc", { waitUntil: "networkidle0" });
  await shot(p, "10-today-lesson");
  await p.ctx.close();
}
{
  const p = await page({ "samjho.companion.v1": companion, "samjho.progress.v2": progress });
  await p.goto(base + "/today?revise=otp", { waitUntil: "networkidle0" });
  await shot(p, "11-today-revision");
  await p.ctx.close();
}
// Safety check (navy) and result, RUKO
{
  const p = await page({ "samjho.companion.v1": companion });
  await p.goto(base + "/check", { waitUntil: "networkidle0" });
  await shot(p, "12-safety-check");
  await p.type("#situation", "બેંકમાંથી ફોન આવ્યો, કહે છે તમારું ખાતું બ્લોક થશે, OTP કહો");
  await click(p, "button[class*=checkBtn]");
  await sleep(900);
  await p.evaluate(() => document.querySelectorAll("[data-testid=sources]").forEach((d) => (d.open = true)));
  await shot(p, "13-safety-result");
  await p.goto(base + "/ruko", { waitUntil: "networkidle0" });
  await shot(p, "14-ruko");
  await p.ctx.close();
}
// Other screens
for (const [path, name, seed] of [
  ["/learn", "15-learn", {}],
  ["/learn/otp", "16-lesson-otp", {}],
  ["/talk", "17-talk", {}],
  ["/revise", "18-revise", { "samjho.progress.v2": progress }],
  ["/family", "19-family", {}],
  ["/settings", "20-settings", {}],
  ["/privacy", "21-privacy", {}],
  ["/about", "22-about", {}],
  ["/this-page-does-not-exist", "23-not-found", {}],
]) {
  const p = await page({ "samjho.companion.v1": companion, ...seed });
  await p.goto(base + path, { waitUntil: "networkidle0" });
  await shot(p, name);
  await p.ctx.close();
}
// Offline state
{
  const p = await page({ "samjho.companion.v1": companion });
  await p.goto(base + "/", { waitUntil: "networkidle0" });
  await p.setOfflineMode(true);
  await p.evaluate(() => window.dispatchEvent(new Event("offline")));
  await shot(p, "24-offline", false);
  await p.ctx.close();
}
await browser.close();
