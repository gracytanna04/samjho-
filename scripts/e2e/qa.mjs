// Fresh-eyes QA sweep: every screen at 360 and 1280 px, Gujarati and English,
// plus 200% text. Checks overflow, tap targets, accessible names (what a screen
// reader announces), one h1, html lang, console errors. Saves screenshots.
//   node scripts/e2e/qa.mjs [base=http://localhost:3101] [outDir=/root/tools/shots/qa]
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const BASE = process.argv[2] || "http://localhost:3101";
const OUT = process.argv[3] || "/root/tools/shots/qa";
mkdirSync(OUT, { recursive: true });
const ROUTES = ["/", "/today", "/talk", "/learn", "/learn/otp", "/check", "/revise", "/ruko", "/family", "/settings", "/my-learning", "/demo", "/about", "/privacy", "/welcome"];
const issues = [];
let checks = 0;

const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });

async function audit(route, width, lang, { zoom = 1 } = {}) {
  const ctx = await browser.createBrowserContext();
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && errors.push(m.text()));
  await p.evaluateOnNewDocument((l) => {
    localStorage.setItem("samjho.companion.v1", JSON.stringify({ onboarded: true, name: "કાંતાબેન" }));
    localStorage.setItem("samjho.settings.v1", JSON.stringify({ language: l }));
  }, lang);
  await p.setViewport({ width, height: width < 800 ? 780 : 900 });
  await p.goto(BASE + route, { waitUntil: "networkidle0" });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = `${z * 100}%`; }, zoom);
  await new Promise((r) => setTimeout(r, 400));
  const r = await p.evaluate(() => {
    const vis = (e) => { const b = e.getBoundingClientRect(); const s = getComputedStyle(e); return b.width > 0 && b.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
    const name = (e) => (e.getAttribute("aria-label") || e.getAttribute("aria-labelledby") && document.getElementById(e.getAttribute("aria-labelledby"))?.textContent || e.textContent || e.getAttribute("title") || e.querySelector("img[alt]")?.getAttribute("alt") || "").trim();
    const interactive = [...document.querySelectorAll("a[href], button, input:not([type=hidden]), select, textarea, [role=button]")].filter(vis);
    const unnamed = interactive.filter((e) => {
      if (e.matches("input, select, textarea")) return !(e.labels?.length || e.getAttribute("aria-label") || e.getAttribute("placeholder"));
      return !name(e);
    }).map((e) => e.outerHTML.slice(0, 80));
    const small = interactive.filter((e) => {
      if (e.matches("input[type=checkbox], input[type=radio]") && e.closest("label")) return false;
      if (e.closest("p, li") && e.matches("a") && getComputedStyle(e).display === "inline") return false; // inline text links
      const b = e.getBoundingClientRect();
      return b.height < 44 || b.width < 44;
    }).map((e) => `${e.tagName.toLowerCase()} "${(e.textContent || e.getAttribute("aria-label") || "").trim().slice(0, 30)}" ${Math.round(e.getBoundingClientRect().width)}×${Math.round(e.getBoundingClientRect().height)}`);
    const over = document.documentElement.scrollWidth > window.innerWidth + 1;
    const wide = over ? [...document.querySelectorAll("main *")].filter((e) => e.getBoundingClientRect().right > window.innerWidth + 1).slice(0, 3).map((e) => e.tagName + "." + e.className) : [];
    const imgs = [...document.querySelectorAll("img")].filter((i) => !i.hasAttribute("alt")).length;
    const h1 = [...document.querySelectorAll("h1")].filter(vis).length;
    return { over, wide, unnamed, small, imgs, h1, lang: document.documentElement.lang };
  });
  const tag = `${route} ${width}px ${lang}${zoom !== 1 ? " 200%" : ""}`;
  const add = (kind, detail) => issues.push(`${tag}: ${kind}${detail ? " — " + detail : ""}`);
  checks++;
  if (r.over) add("horizontal overflow", r.wide.join(", "));
  if (r.unnamed.length) add("controls without an accessible name", r.unnamed.join(" | "));
  if (r.small.length && zoom === 1) add("tap targets under 44 px", r.small.slice(0, 4).join("; "));
  if (r.imgs) add(`${r.imgs} image(s) without alt`);
  if (r.h1 !== 1) add(`${r.h1} visible h1 (want 1)`);
  if (r.lang !== lang) add(`html lang=${r.lang}`);
  if (errors.length) add("console/page errors", errors.slice(0, 2).join(" | "));
  if (zoom === 1) await p.screenshot({ path: `${OUT}/${route === "/" ? "home" : route.slice(1).replace(/\//g, "-")}-${width}-${lang}.png`, fullPage: false });
  await ctx.close();
}

for (const route of ROUTES) for (const width of [360, 1280]) for (const lang of ["gu", "en"]) await audit(route, width, lang);
for (const route of ["/", "/today", "/talk", "/learn/otp", "/check", "/ruko", "/settings", "/demo", "/my-learning"]) await audit(route, 360, "gu", { zoom: 2 });

console.log(`QA sweep: ${checks} screen/state combinations, ${issues.length} issue(s)`);
for (const i of issues) console.log("  - " + i);
await browser.close();
