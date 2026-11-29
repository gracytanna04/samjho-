// Machine-translated languages (Hindi, Tamil, …) end to end at 360×640, against the
// live build on 3101 with the FAKE Sarvam (scripts/e2e/mock-sarvam.mjs on 4010).
// The fake "translates" by putting a native-script marker in front of the English
// (e.g. "த Talk to Samjho"), so these checks prove the plumbing, NOT translation quality.
import puppeteer from "puppeteer-core";

const BASE = process.env.BASE ?? "http://localhost:3101";
const DEMO = process.env.DEMO ?? "http://localhost:3100";
const MOCK = "http://127.0.0.1:4010";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const errors = [];
const ok = (name, cond, extra = "") => { results.push(cond); console.log(`${cond ? "PASS" : "FAIL"} ${name}${extra ? " · " + extra : ""}`); };
const mock = (path, body) => fetch(MOCK + path, body ? { method: "POST", body: JSON.stringify(body) } : undefined).then((r) => r.json());
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

async function page(lang = "en") {
  const ctx = await b.createBrowserContext();
  const p = await ctx.newPage();
  await p.evaluateOnNewDocument((l) => {
    if (!sessionStorage.getItem("seeded")) {
      localStorage.setItem("samjho.companion.v1", JSON.stringify({ onboarded: true }));
      localStorage.setItem("samjho.settings.v1", JSON.stringify({ language: l }));
      sessionStorage.setItem("seeded", "1");
    }
  }, lang);
  p.on("pageerror", (e) => errors.push(e.message));
  await p.setViewport({ width: 360, height: 640 });
  p.ctx = ctx;
  return p;
}
async function chooseLanguage(p, englishName) {
  await p.waitForSelector(".lang__button");
  await sleep(800); // wait for the voice/translate status check
  await p.click(".lang__button");
  await p.waitForSelector(".lang__menu");
  for (const o of await p.$$(".lang__option")) {
    if ((await o.evaluate((e) => e.innerText)).includes(englishName)) {
      await o.evaluate((e) => e.scrollIntoView({ block: "center" }));
      await o.click();
      return true;
    }
  }
  return false;
}
async function clickButtonStarting(p, prefix) {
  for (const x of await p.$$("button")) {
    if ((await x.evaluate((e) => (e.textContent || "").trim())).startsWith(prefix)) {
      await x.evaluate((e) => e.scrollIntoView({ block: "center" }));
      await x.click();
      return true;
    }
  }
  return false;
}

await mock("/__mock/reset", {});

// L1: the menu offers 11 languages, 9 labelled machine-translated
{
  const p = await page();
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  await sleep(800);
  await p.click(".lang__button");
  await p.waitForSelector(".lang__menu");
  const opts = await p.$$eval(".lang__option", (o) => o.map((x) => x.innerText));
  ok("L1 live build offers 11 languages", opts.length === 11, opts.map((x) => x.split("\n")[0]).join(" "));
  ok("L1 the 9 new ones are labelled machine translated", opts.filter((x) => /machine/i.test(x)).length === 9);
  const menuFits = await p.$eval(".lang__menu", (m) => m.getBoundingClientRect().bottom <= window.innerHeight + 1);
  ok("L1 the language menu fits a 360×640 screen (scrolls inside)", menuFits);
  await p.ctx.close();
}

// L2–L5: switch to Tamil
{
  const p = await page();
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  const i18nCalls = [];
  p.on("request", (r) => { if (r.url().includes("/api/i18n/ta")) i18nCalls.push(r.url()); });
  ok("L2 Tamil found in the menu", await chooseLanguage(p, "Tamil"));
  await p.waitForFunction(() => document.querySelector(".home-greeting__sub")?.textContent?.startsWith("த "), { timeout: 30000 }).catch(() => {});
  const greet = await p.$eval(".home-greeting__sub", (e) => e.textContent);
  ok("L2 Home switches to Tamil in one step", greet.startsWith("த "), greet);
  ok("L2 <html lang> follows", (await p.evaluate(() => document.documentElement.lang)) === "ta");
  const h = await p.$eval("[data-testid=app-header]", (e) => Math.round(e.getBoundingClientRect().height));
  ok("L2 header still ≤ 56 px in Tamil", h <= 56, `${h}px`);
  ok("L2 Tamil text came from our own server (never straight from Sarvam)", i18nCalls.length > 0, `${i18nCalls.length} requests`);

  // L3: Check in Tamil: the English rules decide
  await p.goto(BASE + "/check", { waitUntil: "networkidle0" });
  await p.waitForSelector("#situation");
  await sleep(500);
  await p.type("#situation", "த Someone called saying they are from my bank and asked for my OTP");
  ok("L3 Check button found (translated)", await clickButtonStarting(p, "த Check"));
  await p.waitForSelector("[data-testid=golden-rules]", { timeout: 10000 }).catch(() => {});
  const txt = await p.evaluate(() => document.body.innerText);
  ok("L3 Tamil OTP-request description rated high risk", /த [^\n]*High risk/i.test(txt), (txt.match(/[^\n]*risk[^\n]*/i) ?? [""])[0]);
  ok("L3 golden rules + 1930 + cybercrime.gov.in shown", !!(await p.$("[data-testid=golden-rules]")) && txt.includes("1930") && txt.includes("cybercrime.gov.in"));
  ok("L3 the person's words were pivoted to English", (await mock("/__mock/stats")).lastTranslate?.to === "en-IN");

  // L4: a lesson arrives in Tamil
  await p.goto(BASE + "/learn/otp", { waitUntil: "networkidle0" });
  await p.waitForFunction(() => /(^|\n)த /.test(document.querySelector("main")?.innerText ?? ""), { timeout: 20000 }).catch(() => {});
  const lesson = await p.evaluate(() => document.querySelector("main")?.innerText ?? "");
  ok("L4 the OTP lesson shows in Tamil", (lesson.match(/(^|\n)த /g) ?? []).length >= 3, lesson.slice(0, 80).replace(/\n/g, " / "));

  // L5: reload stays Tamil, no new translation
  const n = (await mock("/__mock/stats")).translate;
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  await p.waitForFunction(() => document.querySelector(".home-greeting__sub")?.textContent?.startsWith("த "), { timeout: 15000 }).catch(() => {});
  ok("L5 after reload the app is still Tamil", (await p.$eval(".home-greeting__sub", (e) => e.textContent)).startsWith("த "));
  const n2 = (await mock("/__mock/stats")).translate;
  ok("L5 no new translation on reload", n2 === n, `${n} → ${n2}`);
  await p.ctx.close();
}

// L6: another visitor gets Tamil from the server cache; Talk uses the Tamil voice
{
  const n = (await mock("/__mock/stats")).translate;
  const p = await page();
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  await chooseLanguage(p, "Tamil");
  await p.waitForFunction(() => document.querySelector(".home-greeting__sub")?.textContent?.startsWith("த "), { timeout: 30000 }).catch(() => {});
  const n2 = (await mock("/__mock/stats")).translate;
  ok("L6 second visitor pays for no new translation", n2 === n, `${n} → ${n2}`);
  await p.goto(BASE + "/talk", { waitUntil: "networkidle0" });
  await sleep(1500);
  // the greeting is deliberately not auto-spoken; tapping a bubble reads it aloud
  await p.waitForSelector("[data-testid=bubble-tap]", { timeout: 10000 }).catch(() => {});
  if (await p.$("[data-testid=bubble-tap]")) await p.click("[data-testid=bubble-tap]");
  await sleep(2500);
  const models = (await mock("/__mock/stats")).ttsModels;
  ok("L6 Talk speaks with the Tamil voice (ta-IN)", models.some((m) => m.endsWith("/ta-IN")), models.at(-1) ?? "no TTS call");
  await p.ctx.close();
}

// L7: translator down → stays in English with a calm message
{
  await mock("/__mock/mode", { mode: "down" });
  const p = await page();
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  await chooseLanguage(p, "Bengali");
  await p.waitForSelector(".lang__error", { timeout: 40000 }).catch(() => {});
  const stayed = (await p.evaluate(() => document.documentElement.lang)) === "en";
  ok("L7 if a language can't be fetched, the app stays in English and says so", !!(await p.$(".lang__error")) && stayed);
  await mock("/__mock/mode", { mode: "ok" });
  await p.ctx.close();
}

// L8: demo build (no key) never offers machine-translated languages
{
  const p = await page();
  await p.goto(DEMO + "/", { waitUntil: "networkidle0" });
  await sleep(800);
  await p.click(".lang__button");
  await p.waitForSelector(".lang__menu");
  ok("L8 without a key only Gujarati and English are offered", (await p.$$(".lang__option")).length === 2);
  await p.ctx.close();
}

await b.close();
const passed = results.filter(Boolean).length;
console.log(`\n${passed}/${results.length} checks passed · page errors: ${errors.length ? errors.slice(0, 3).join(" | ") : "none"}`);
process.exit(passed === results.length && !errors.length ? 0 : 1);
