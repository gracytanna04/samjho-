// "Read nothing" check (Part A2) at 360×640, Gujarati and English, against a build on BASE.
// For every core screen it counts the words a person can SEE above the fold (header and the
// RUKO bar included), checks each visible text block has at most 6 words or a speaker button
// that reads it aloud, and that the safety result is clear from icon + colour + one word.
// Writes docs/screens/readnothing/*.png. Usage: node readnothing.mjs [--report]
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE ?? "http://localhost:3101";
const OUT = process.env.OUT ?? "/root/work/samjho/docs/screens/readnothing";
const MAX_WORDS = 25;
const report = process.argv.includes("--report");
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const ok = (name, cond, extra = "") => { results.push(cond); console.log(`${cond ? "PASS" : "FAIL"} ${name}${extra ? " · " + extra : ""}`); };

const SCREENS = [
  { id: "home", path: "/" },
  { id: "lesson", path: "/learn/otp" },
  { id: "teachback", path: "/today", prep: async (p) => { await clickTestId(p, "today-start"); } },
  { id: "revise", path: "/revise" },
  { id: "check", path: "/check" },
  { id: "result", path: "/check", prep: async (p, lang) => {
      await p.type("#situation", lang === "gu" ? "કોઈએ ફોન કરીને મારો OTP માંગ્યો" : "Someone called and asked for my OTP");
      await clickTestId(p, "check-submit");
      await p.waitForSelector("[data-testid=check-verdict]", { timeout: 8000 }).catch(() => {});
    } },
  { id: "ruko", path: "/ruko" },
];

async function clickTestId(p, id) {
  const el = await p.$(`[data-testid=${id}]`);
  if (el) { await el.evaluate((e) => e.scrollIntoView({ block: "center" })); await el.click(); await sleep(600); }
}

/** Visible words above the fold, and text blocks over 6 words without a speaker button. */
function measure() {
  const H = window.innerHeight;
  const visible = (el) => {
    const s = getComputedStyle(el);
    if (s.visibility === "hidden" || s.display === "none" || Number(s.opacity) === 0) return false;
    if (el.closest("[aria-hidden=true], .sr-only, .visually-hidden")) return false;
    const d = el.closest("details:not([open])"); // folded away: only its summary shows
    return !d || !!el.closest("summary");
  };
  let words = 0;
  const blocks = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.textContent.trim();
    if (!t || !n.parentElement || !visible(n.parentElement)) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    if (r.width === 0 || r.bottom <= 0 || r.top >= H) continue;
    // covered by the fixed bottom bar (RUKO / Where am I?) or another layer: not visible
    const cx = Math.min(window.innerWidth - 1, Math.max(0, r.left + Math.min(r.width, 40) / 2));
    const cy = Math.min(H - 1, Math.max(0, r.top + r.height / 2));
    const top = document.elementFromPoint(cx, cy);
    if (top && !n.parentElement.contains(top) && !top.contains(n.parentElement)) continue;
    const w = t.split(/\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length;
    words += w;
    const block = n.parentElement.closest("p, li, h1, h2, h3, button, a, label, section, div");
    if (w > 6) {
      // has a speaker button nearby (in the same card) that reads it?
      // a speaker button in the same card, or a page-level "read aloud" that reads every block
      let speaker = !!document.querySelector("main [data-speak-page]");
      for (let a = n.parentElement; a && !speaker && a !== document.body; a = a.parentElement) {
        if (a.querySelector(":scope > [data-speak], :scope > * > [data-speak], :scope > * > * > [data-speak]")) speaker = true;
      }
      if (!speaker) blocks.push(`${w}w: ${t.slice(0, 50)}`);
    }
    void block;
  }
  return { words, longBlocks: blocks };
}

const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
for (const lang of ["gu", "en"]) {
  for (const s of SCREENS) {
    const ctx = await b.createBrowserContext();
    const p = await ctx.newPage();
    await p.evaluateOnNewDocument((l) => {
      if (sessionStorage.getItem("seeded")) return;
      localStorage.setItem("samjho.companion.v1", JSON.stringify({ onboarded: true }));
      localStorage.setItem("samjho.settings.v1", JSON.stringify({ language: l }));
      sessionStorage.setItem("seeded", "1");
    }, lang);
    await p.setViewport({ width: 360, height: 640 });
    await p.goto(BASE + s.path, { waitUntil: "networkidle0" });
    await sleep(700);
    if (s.prep) await s.prep(p, lang);
    if (s.id !== "result") await p.evaluate(() => window.scrollTo(0, 0)); // the result scrolls itself into view
    await sleep(200);
    const m = await p.evaluate(measure);
    await p.screenshot({ path: `${OUT}/${s.id}-${lang}.png` });
    ok(`${lang} ${s.id}: ≤ ${MAX_WORDS} visible words above the fold`, m.words <= MAX_WORDS, `${m.words} words`);
    ok(`${lang} ${s.id}: every block over 6 words has a speaker button`, m.longBlocks.length === 0, m.longBlocks.slice(0, 3).join(" | "));
    if (s.id === "result") {
      const v = await p.evaluate(() => {
        const el = document.querySelector("[data-testid=check-verdict]");
        if (!el) return null;
        const word = el.querySelector("[data-testid=verdict-word]")?.textContent?.trim() ?? "";
        return { icon: !!el.querySelector("svg"), bg: getComputedStyle(el).backgroundColor, word };
      });
      ok(`${lang} result: understood from icon + colour + one word`, !!v && v.icon && v.word.split(/\s+/).length <= 2 && v.bg !== "rgba(0, 0, 0, 0)", JSON.stringify(v));
    }
    await ctx.close();
  }
}
await b.close();
const passed = results.filter(Boolean).length;
console.log(`\n${passed}/${results.length} checks passed`);
if (!report) process.exit(passed === results.length ? 0 : 1);
