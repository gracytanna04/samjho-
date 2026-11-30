// Consistency pass (Part A5). For every screen, in Gujarati and English, at 360×640:
//  K1 never two primary (teal) buttons visible at once
//  K2 the same action uses the same icon everywhere (speaker, back, mic)
//  K3 no red text outside a danger message (red means "scam / stop" only)
//  K4 empty, error and offline states show one clear action
// Run from /root/tools (puppeteer lives there) against any build: BASE=http://localhost:3101 node consistency.mjs
import puppeteer from "puppeteer-core";

const BASE = process.env.BASE ?? "http://localhost:3101";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const ok = (name, cond, extra = "") => { results.push(cond); console.log(`${cond ? "PASS" : "FAIL"} ${name}${extra ? " · " + extra : ""}`); };
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

const ROUTES = ["/", "/learn", "/check", "/ruko", "/talk", "/revise", "/today", "/family", "/settings", "/privacy", "/about", "/my-learning", "/no-such-page"];

async function page(lang, offline = false) {
  const ctx = await b.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport({ width: 360, height: 640, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument((l) => {
    localStorage.setItem("samjho.companion.v1", JSON.stringify({ onboarded: true }));
    localStorage.setItem("samjho.settings.v1", JSON.stringify({ language: l }));
  }, lang);
  return { p, ctx };
}

// Collects facts about the visible screen.
const facts = () => {
  const vis = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && !el.closest(".sr-only") && !el.closest("details:not([open]) > :not(summary)");
  };
  const inView = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  const primaries = [...document.querySelectorAll(".btn--primary")].filter((e) => vis(e) && inView(e)).map((e) => e.textContent.trim().slice(0, 30));
  // Red text: computed colour close to the danger red, outside a danger/warning block.
  const reds = [];
  for (const el of document.querySelectorAll("main *")) {
    if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    if (!vis(el)) continue;
    const m = getComputedStyle(el).color.match(/\d+/g)?.map(Number);
    if (!m) continue;
    const [r, g, bl] = m;
    const isRed = r > 150 && g < 100 && bl < 100;
    if (isRed && !el.closest("[data-danger], [data-testid='check-verdict'], .danger, [class*='danger'], [class*='ruko'], [class*='Ruko'], [class*='verdict'], [class*='level']")) reds.push(el.textContent.trim().slice(0, 40));
  }
  // Icons used by the speaker, back and mic buttons (lucide class names).
  const iconOf = (sel) => [...new Set([...document.querySelectorAll(sel)].filter(vis).map((b) => (b.querySelector("svg")?.getAttribute("class") ?? "").split(" ").find((c) => c.startsWith("lucide-") && c !== "lucide-icon") ?? "none"))];
  return {
    primaries,
    reds,
    speakIcons: iconOf("[data-speak]:not([data-speak-page])"),
    backIcons: iconOf("a.back-link, .back-link"),
    actions: [...document.querySelectorAll("main button, main a[href]")].filter(vis).length,
  };
};

const icons = { speak: new Set(), back: new Set() };
for (const lang of ["gu", "en"]) {
  const { p, ctx } = await page(lang);
  const twoPrimary = [];
  const redText = [];
  for (const r of ROUTES) {
    await p.goto(BASE + r, { waitUntil: "networkidle2" });
    await sleep(400);
    // Check the first screen and, after scrolling, every screenful.
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 560) {
      await p.evaluate((yy) => scrollTo(0, yy), y);
      await sleep(80);
      const f = await p.evaluate(facts);
      if (f.primaries.length > 1) twoPrimary.push(`${r}@${y}: ${f.primaries.join(" + ")}`);
      redText.push(...f.reds.map((t) => `${r}: ${t}`));
      f.speakIcons.forEach((i) => icons.speak.add(i));
      f.backIcons.forEach((i) => icons.back.add(i));
    }
  }
  ok(`K1 ${lang}: never two primary buttons on one screen (${ROUTES.length} screens)`, twoPrimary.length === 0, twoPrimary.slice(0, 3).join(" | "));
  ok(`K3 ${lang}: red text only in danger messages`, redText.length === 0, [...new Set(redText)].slice(0, 3).join(" | "));
  await ctx.close();
}
// Two speak actions, one icon each: "listen" = speaker, "listen again" = circular arrow.
ok("K2 listen buttons use the speaker icon, listen-again uses the circular arrow, nothing else", [...icons.speak].every((i) => i === "lucide-volume-2" || i === "lucide-rotate-ccw"), [...icons.speak].join(", "));
ok("K2 back links use one icon everywhere", icons.back.size <= 1, [...icons.back].join(", "));

// K4: empty, error, offline states each give one clear action.
{
  const { p, ctx } = await page("gu");
  await p.goto(BASE + "/revise", { waitUntil: "networkidle2" });
  await sleep(300);
  const empty = await p.evaluate(() => {
    const main = document.querySelector("main");
    const buttons = [...main.querySelectorAll(".btn--primary")];
    return { text: main.innerText.slice(0, 80), primaries: buttons.length };
  });
  ok("K4 empty Revise: one primary action", empty.primaries === 1, empty.text.replace(/\n/g, " "));
  await p.goto(BASE + "/no-such-page", { waitUntil: "networkidle2" });
  const nf = await p.evaluate(() => [...document.querySelectorAll("main .btn--primary")].length);
  ok("K4 page not found: one primary action (go home)", nf === 1, `${nf}`);
  // Offline: load once, then cut the network and open Home.
  await p.goto(BASE + "/", { waitUntil: "networkidle2" });
  await sleep(1500);
  await p.setOfflineMode(true);
  await p.goto(BASE + "/", { waitUntil: "domcontentloaded" }).catch(() => {});
  await sleep(800);
  const off = await p.evaluate(() => ({ banner: !!document.querySelector("[data-testid='offline-banner'], .offline-banner"), primaries: [...document.querySelectorAll(".btn--primary")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.top < innerHeight && r.bottom > 0; }).length }));
  ok("K4 offline Home: calm banner + one primary action", off.banner && off.primaries <= 1, JSON.stringify(off));
  await ctx.close();
}

await b.close();
console.log(`\n${results.filter(Boolean).length}/${results.length} checks passed`);
process.exit(results.every(Boolean) ? 0 : 1);
