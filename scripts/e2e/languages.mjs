// Preview (machine-translated) languages end to end at 360×640, against the live build on 3101
// with the FAKE Sarvam (scripts/e2e/mock-sarvam.mjs on 4010). The fake "translates" by putting a
// script marker in front of the English ("த Talk to Samjho", "हि …"): plumbing, NOT quality.
//
// Needs a build made AFTER a (simulated) freeze of hi + ta and a (simulated) Hindi safety lock:
//   restart.sh → freeze-translations.mjs hi,ta → lock-safety.mjs hi → restart.sh → this script.
import puppeteer from "puppeteer-core";

const BASE = process.env.BASE ?? "http://localhost:3101";
const DEMO = process.env.DEMO ?? "http://localhost:3100";
const MOCK = "http://127.0.0.1:4010";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const errors = [];
const ok = (name, cond, extra = "") => { results.push(cond); console.log(`${cond ? "PASS" : "FAIL"} ${name}${extra ? " · " + extra : ""}`); };
const mock = (path, body) => fetch(MOCK + path, body ? { method: "POST", body: JSON.stringify(body) } : undefined).then((r) => r.json());
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });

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
  await sleep(800); // the status check decides which preview languages are offered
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
const englishOutCalls = async () => (await mock("/__mock/stats")).translateLog?.filter((t) => t.from === "en-IN").length ?? 0;

await mock("/__mock/reset", {});

// L1: Gujarati first, English second, then "Preview languages (machine translated)": only frozen ones
{
  const p = await page();
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  await sleep(800);
  await p.click(".lang__button");
  await p.waitForSelector(".lang__menu");
  const opts = await p.$$eval(".lang__option", (o) => o.map((x) => x.innerText.split("\n")[0]));
  ok("L1 Gujarati first, English second", opts[0] === "ગુજરાતી" && opts[1] === "English", opts.join(" "));
  ok("L1 only the frozen preview languages are offered (Hindi, Tamil)", opts.length === 4 && opts.includes("हिन्दी") && opts.includes("தமிழ்"));
  const group = await p.$eval(".lang__group", (g) => g.textContent).catch(() => "");
  ok("L1 grouped under 'Preview languages (machine translated)'", group === "Preview languages (machine translated)", group);
  ok("L1 the menu fits a 360×640 screen", await p.$eval(".lang__menu", (m) => m.getBoundingClientRect().bottom <= window.innerHeight + 1));
  await p.ctx.close();
}

// L2–L5: Tamil
{
  const p = await page();
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  const ttsBefore = (await mock("/__mock/stats")).ttsModels.length;
  ok("L2 Tamil found in the menu", await chooseLanguage(p, "Tamil"));
  await p.waitForFunction(() => document.querySelector(".home-greeting__sub")?.textContent?.startsWith("த "), { timeout: 20000 }).catch(() => {});
  const greet = await p.$eval(".home-greeting__sub", (e) => e.textContent);
  ok("L2 Home switches to Tamil in one step", greet.startsWith("த "), greet);
  const note = await p.$eval(".lang__note", (e) => e.textContent).catch(() => "");
  ok("L2 a one-line note in Tamil: new language, ask family", note.includes("த This language is new. Ask a family member"), note.slice(0, 70));
  await sleep(1500);
  const tts = (await mock("/__mock/stats")).ttsModels.slice(ttsBefore);
  ok("L2 the note is spoken with the Tamil voice", tts.some((m) => m.endsWith("/ta-IN")), tts.at(-1) ?? "no TTS");
  const h = await p.$eval("[data-testid=app-header]", (e) => Math.round(e.getBoundingClientRect().height));
  ok("L2 header still ≤ 56 px", h <= 56, `${h}px`);
  ok("L2 the promise is NOT machine translated (English + checked Hindi)", /Samjho will NEVER ask for your OTP[^\n]* \/ हि Samjho will NEVER ask/.test(await p.evaluate(() => document.body.innerText)) && !(await p.evaluate(() => document.body.innerText)).includes("த Samjho will NEVER"));

  // L3: Check in Tamil. Verdict, steps and golden rules come from locked text only.
  await p.goto(BASE + "/check", { waitUntil: "networkidle0" });
  await p.waitForSelector("#situation");
  await sleep(500);
  await p.type("#situation", "த Someone called saying they are from my bank and asked for my OTP");
  ok("L3 Check button found (translated)", await clickButtonStarting(p, "த Check"));
  await p.waitForSelector("[data-testid=golden-rules]", { timeout: 10000 }).catch(() => {});
  const txt = await p.evaluate(() => document.body.innerText);
  ok("L3 Tamil OTP request → High risk", /High risk: stop now/.test(txt), (txt.match(/[^\n]*High risk[^\n]*/) ?? [""])[0]);
  ok("L3 verdict shown in English + checked Hindi, never an unchecked Tamil translation", txt.includes("High risk: stop now / हि High risk: stop now") && !txt.includes("த High risk"));
  ok("L3 golden rules, 1930 and cybercrime.gov.in intact", !!(await p.$("[data-testid=golden-rules]")) && txt.includes("1930") && txt.includes("cybercrime.gov.in") && !txt.includes("த Never share an OTP"));
  ok("L3 the person's words were pivoted to English for the rules", (await mock("/__mock/stats")).lastTranslate?.to === "en-IN");

  // L4: the OTP lesson arrives in Tamil; its safety notes stay English
  await p.goto(BASE + "/learn/otp", { waitUntil: "networkidle0" });
  await p.waitForFunction(() => /(^|\n)த /.test(document.querySelector("main")?.innerText ?? ""), { timeout: 20000 }).catch(() => {});
  const lesson = await p.evaluate(() => document.querySelector("main")?.innerText ?? "");
  ok("L4 the OTP lesson shows in Tamil", (lesson.match(/(^|\n)த /g) ?? []).length >= 3, lesson.slice(0, 80).replace(/\n/g, " / "));

  // L5: reload stays Tamil
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  await p.waitForFunction(() => document.querySelector(".home-greeting__sub")?.textContent?.startsWith("த "), { timeout: 15000 }).catch(() => {});
  ok("L5 after reload the app is still Tamil", (await p.$eval(".home-greeting__sub", (e) => e.textContent)).startsWith("த "));
  await p.ctx.close();
}

// L6: production never translates frozen content: zero English→language calls in this whole run
ok("L6 no translation call to Sarvam while browsing (frozen + locked only)", (await englishOutCalls()) === 0, `${await englishOutCalls()} calls`);

// L7: Sarvam completely down → preview languages still work (they are in the code)
{
  await mock("/__mock/mode", { mode: "down" });
  const p = await page();
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  await chooseLanguage(p, "Hindi");
  await p.waitForFunction(() => document.querySelector(".home-greeting__sub")?.textContent?.startsWith("हि "), { timeout: 20000 }).catch(() => {});
  ok("L7 with Sarvam down, Hindi still opens (frozen in the code)", (await p.$eval(".home-greeting__sub", (e) => e.textContent)).startsWith("हि "));
  await mock("/__mock/mode", { mode: "ok" });
  await p.ctx.close();
}

// L8: demo build (no key) offers only Gujarati and English; /demo says it honestly
{
  const p = await page();
  await p.goto(DEMO + "/demo", { waitUntil: "networkidle0" });
  await sleep(800);
  const status = await p.$eval("[data-testid=demo-langstatus]", (e) => e.textContent).catch(() => "");
  ok("L8 /demo language line is honest", status.startsWith("Gujarati first (native-speaker review in progress)") && !/supports 11/i.test(status), status);
  const langs = await p.$$eval(".demo__lang", (x) => x.length);
  ok("L8 without a key only Gujarati and English are offered", langs === 2, `${langs}`);
  await p.ctx.close();
}

await b.close();
const passed = results.filter(Boolean).length;
console.log(`\n${passed}/${results.length} checks passed · page errors: ${errors.length ? errors.slice(0, 3).join(" | ") : "none"}`);
process.exit(passed === results.length && !errors.length ? 0 : 1);
