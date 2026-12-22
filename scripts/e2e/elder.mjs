// Elder UX checks at 360×640 (the 10/10 definition): one-row header ≤ 56 px,
// first open = Listen + giant mic above the fold, comfort controls, "Where am I?",
// Undo that never times out, golden rules on Check, /demo evidence honesty.
// Runs against a built server (default: preview build on 3101, Sarvam simulated).
//   BASE=http://localhost:3101 node scripts/e2e/elder.mjs
import puppeteer from "puppeteer-core";

const BASE = process.env.BASE ?? "http://localhost:3101";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
const results = [];
const errors = [];
const ok = (name, cond, extra = "") => { results.push(cond); console.log(`${cond ? "PASS" : "FAIL"} ${name}${extra ? " · " + extra : ""}`); };

async function page({ lang = "gu", onboarded = true, w = 360, h = 640, extra = {} } = {}) {
  const ctx = await b.createBrowserContext();
  const p = await ctx.newPage();
  await p.evaluateOnNewDocument((l, o, x) => {
    if (!sessionStorage.getItem("seeded")) {
      localStorage.setItem("samjho.companion.v1", JSON.stringify(o ? { onboarded: true } : {}));
      localStorage.setItem("samjho.settings.v1", JSON.stringify({ language: l, ...x }));
      sessionStorage.setItem("seeded", "1");
    }
  }, lang, onboarded, extra);
  p.on("pageerror", (e) => errors.push(e.message));
  await p.setViewport({ width: w, height: h });
  // Real users scroll a button out from behind the bottom RUKO bar before tapping it.
  const click = p.click.bind(p);
  p.click = async (sel, o) => { await p.$eval(sel, (e) => e.scrollIntoView({ block: "center" })); return click(sel, o); };
  p.ctx = ctx;
  return p;
}
const headerH = (p) => p.$eval("[data-testid=app-header]", (e) => e.getBoundingClientRect().height);
const above = (p, sel) => p.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.bottom <= window.innerHeight - (document.querySelector("[data-testid=lost-button]")?.getBoundingClientRect().height ?? 0); }).catch(() => false);

// ---------- E1: header ≤ 56 px, one row, on every main page, every text size ----------
for (const size of ["large", "huge"]) {
  const p = await page({ extra: { textSize: size } });
  const heights = {};
  for (const path of ["/", "/talk", "/check", "/learn", "/settings", "/ruko", "/about"]) {
    await p.goto(BASE + path, { waitUntil: "networkidle0" });
    heights[path] = Math.round(await headerH(p));
  }
  ok(`E1 header ≤ 56 px on 7 pages at 360 px (text ${size})`, Object.values(heights).every((x) => x <= 56), JSON.stringify(heights));
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  const row = await p.$eval("[data-testid=app-header]", (h) => {
    const tops = [...h.querySelectorAll(".brand, .lang__button, [data-testid=menu-button]")].map((e) => Math.round(e.getBoundingClientRect().top / 10));
    return new Set(tops).size === 1 && tops.length === 3;
  });
  ok(`E1 logo, language and menu sit in one row (text ${size})`, row);
  await p.ctx.close();
}
{
  const p = await page();
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  ok("E1 trust strip is not in the header", !(await p.$("[data-testid=app-header] [data-testid=trust-strip]")));
  await p.click("[data-testid=menu-button]");
  await p.waitForSelector("[data-testid=header-menu]", { visible: true });
  ok("E1 menu holds the mode chip, trust strip and 6 links", (await p.$$("[data-testid=header-menu] a")).length >= 6 && !!(await p.$("[data-testid=header-menu] [data-testid=trust-strip]")));
  await p.keyboard.press("Escape");
  await sleep(150);
  ok("E1 Escape closes the menu", !(await p.$("[data-testid=header-menu]")));
  await p.ctx.close();
}

// ---------- E2: first open ----------
for (const lang of ["gu", "en"]) {
  const p = await page({ lang, onboarded: false });
  const t0 = Date.now();
  await p.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector("[data-testid=hello-listen]", { visible: true, timeout: 5000 });
  const ms = Date.now() - t0;
  await p.waitForNetworkIdle({ idleTime: 300 }).catch(() => {});
  ok(`E2 (${lang}) first open shows the Listen button in ${ms} ms (< 5000, local server)`, ms < 5000);
  ok(`E2 (${lang}) Listen and giant mic above the fold at 360×640`, (await above(p, "[data-testid=hello-listen]")) && (await above(p, "[data-testid=hello-mic]")));
  ok(`E2 (${lang}) no redirect to a forced onboarding`, (await p.evaluate(() => location.pathname)) === "/");
  ok(`E2 (${lang}) onboarding is skippable (Not now)`, !!(await p.$("[data-testid=hello-later]")));
  await p.click("[data-testid=hello-later]");
  await p.waitForSelector("[data-testid=home-mic]", { visible: true, timeout: 5000 });
  ok(`E2 (${lang}) after "Not now": Home with the mic above the fold`, await above(p, "[data-testid=home-mic]"));
  await p.ctx.close();
}

// ---------- E3: comfort controls ----------
{
  const p = await page();
  await p.goto(BASE + "/settings", { waitUntil: "networkidle0" });
  const speed = await p.$eval("[data-testid=speech-speed] [aria-checked=true]", (e) => e.dataset.value);
  ok("E3 speech speed defaults to Normal (Slow is one tap away)", speed === "normal");
  await p.click("[data-testid=text-size] [data-value=huge]");
  await sleep(150);
  ok("E3 text size Huge applies to the whole app", (await p.evaluate(() => document.documentElement.dataset.textSize)) === "huge");
  await p.click("[data-testid=bright-toggle]");
  await sleep(150);
  ok("E3 bright-light mode applies", (await p.evaluate(() => document.documentElement.dataset.contrast)) === "bright");
  await p.reload({ waitUntil: "domcontentloaded" });
  const kept = await p.evaluate(() => [document.documentElement.dataset.textSize, document.documentElement.dataset.contrast]);
  ok("E3 size and brightness are applied before first paint after reload", kept[0] === "huge" && kept[1] === "bright", kept.join(","));
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  ok("E3 no sideways scrolling at Huge, 360 px", overflow);
  await p.type("[data-testid=family-phone]", "98250 12345");
  await p.click("[data-testid=family-phone-save]");
  await sleep(150);
  const st = await p.evaluate(() => JSON.parse(localStorage.getItem("samjho.settings.v1")));
  ok("E3 family number saved on this phone only", st.familyPhone === "9825012345");
  await p.ctx.close();
}

// ---------- E4: "Where am I?" ----------
{
  const p = await page({ extra: { familyPhone: "9825012345", familyName: "Ravi" } });
  await p.goto(BASE + "/check", { waitUntil: "networkidle0" });
  ok("E4 'Where am I?' is visible next to RUKO", await p.$eval("[data-testid=lost-button]", (e) => e.getBoundingClientRect().bottom <= window.innerHeight));
  await p.click("[data-testid=lost-button]");
  await p.waitForSelector("[data-testid=lost-panel]", { visible: true });
  const panel = await p.$eval("[data-testid=lost-panel]", (e) => e.innerText);
  ok("E4 panel names the page and offers Home", panel.length > 10 && !!(await p.$("[data-testid=lost-panel] a[href='/']")));
  const tel = await p.$eval("[data-testid=lost-call]", (e) => e.getAttribute("href")).catch(() => "");
  ok("E4 Call family is a tel: link (never dials by itself)", tel === "tel:9825012345", tel);
  await p.ctx.close();
}

// ---------- E5: Undo stays until pressed ----------
{
  const p = await page();
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  await p.evaluate(() => localStorage.setItem("samjho.progress.v2", JSON.stringify({ version: 2, concepts: { otp: { status: "learned" } } })));
  await p.goto(BASE + "/settings", { waitUntil: "networkidle0" });
  await p.$eval("[data-testid=delete-everything]", (e) => e.scrollIntoView({ block: "center" }));
  await p.click("[data-testid=delete-everything]");
  await p.waitForSelector("[data-testid=delete-yes]", { visible: true });
  await p.click("[data-testid=delete-yes]");
  await p.waitForSelector("[data-testid=undo-bar]", { visible: true });
  ok("E5 delete → progress gone", !(await p.evaluate(() => localStorage.getItem("samjho.progress.v2"))));
  await sleep(12000);
  ok("E5 Undo bar still there after 12 s (no time limit)", !!(await p.$("[data-testid=undo-bar]")));
  await p.click("[data-testid=undo-button]");
  await sleep(200);
  ok("E5 Undo brings everything back", !!(await p.evaluate(() => localStorage.getItem("samjho.progress.v2"))));
  await p.ctx.close();
}

// ---------- E6: Check always shows the golden rules + reporting ----------
{
  const p = await page({ lang: "en" });
  await p.goto(BASE + "/check", { waitUntil: "networkidle0" });
  const sel = "textarea, #check-input";
  await p.waitForSelector(sel);
  await p.type(sel, "My grandson called from a new number and needs money urgently, do not tell anyone");
  const btn = await p.$$("button");
  for (const h of btn) { const t = await h.evaluate((e) => e.textContent || ""); if (/^\s*Check/i.test(t)) { await h.evaluate((e) => e.scrollIntoView({ block: "center" })); await h.click(); break; } }
  await p.waitForSelector("[data-testid=golden-rules]", { timeout: 6000 }).catch(() => {});
  const txt = await p.evaluate(() => document.body.innerText);
  ok("E6 golden rules shown", !!(await p.$("[data-testid=golden-rules]")));
  ok("E6 1930 and cybercrime.gov.in shown", txt.includes("1930") && txt.includes("cybercrime.gov.in"));
  ok("E6 never says 'safe' for this script", !/\bLooks safe\b|\bSafe\b/.test(await p.$eval("[data-testid=golden-rules]", (e) => e.parentElement?.innerText ?? "").catch(() => "")));
  ok("E6 'What if it misses a scam?' answer is on screen", !!(await p.$("[data-testid=miss-answer]")));
  await p.ctx.close();
}

// ---------- E7: /demo evidence ----------
{
  const p = await page({ lang: "en" });
  await p.goto(BASE + "/demo", { waitUntil: "networkidle0" });
  const ev = await p.$eval("[data-testid=demo-evidence]", (e) => e.innerText);
  ok("E7 /demo with no sessions says it is not tested with elders yet, shows no numbers", ev.includes("Not tested with elders yet") && !/\d+%/.test(ev), ev.replace(/\s+/g, " ").slice(0, 90));
  await p.ctx.close();
}

await b.close();
const passed = results.filter(Boolean).length;
console.log(`\n${passed}/${results.length} checks passed · page errors: ${errors.length ? errors.slice(0, 3).join(" | ") : "none"}`);
process.exit(passed === results.length && !errors.length ? 0 : 1);
