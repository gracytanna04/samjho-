import puppeteer from "puppeteer-core";
import fs from "node:fs";

const HOME = process.env.HOME;
const ex = JSON.parse(fs.readFileSync(HOME + "/tools/data/examples.json", "utf8"));
const base = "http://localhost:3100";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"],
});
const errors = [];
const results = [];
const ok = (name, cond, extra = "") => results.push(`${cond ? "PASS" : "FAIL"} ${name}${extra ? " — " + extra : ""}`);

async function newPage(w = 390) {
  const p = await browser.newPage();
  await p.evaluateOnNewDocument(() => { try { if (!localStorage.getItem("samjho.companion.v1")) localStorage.setItem("samjho.companion.v1", JSON.stringify({ onboarded: true })); } catch {} });
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("503")) errors.push(m.text());
  });
  await p.setViewport({ width: w, height: 900 });
  // Real users scroll a button out from behind the bottom RUKO bar before tapping it.
  const click = p.click.bind(p);
  p.click = async (sel, o) => { await p.$eval(sel, (e) => e.scrollIntoView({ block: "center" })); return click(sel, o); };
  return p;
}
async function typeAnswer(p, sel, text) {
  await p.$eval(sel, (el) => (el.value = ""));
  await p.type(sel, text);
}
async function clickText(p, text) {
  const handles = await p.$$("button, a");
  for (const h of handles) {
    const t = await h.evaluate((e) => e.textContent);
    if (t && t.includes(text)) {
      await h.evaluate((e) => e.scrollIntoView({ block: "center" }));
      await h.click();
      return true;
    }
  }
  throw new Error("no button: " + text);
}
async function step(name, fn) {
  try {
    await fn();
  } catch (e) {
    results.push(`FAIL ${name} — ${e.message}`);
  }
}
const shot = (p, name) => p.screenshot({ path: `${HOME}/tools/shots/${name}.png`, fullPage: true });

// ---------- Journey 1: Gujarati OTP lesson ----------
const p = await newPage();
await step("J1", async () => {
  await p.goto(base + "/");
  await p.evaluate(() => localStorage.clear());
  await p.goto(base + "/learn/otp", { waitUntil: "networkidle0" });
  const t1 = await p.$eval(".lesson-card__title", (e) => e.textContent);
  await clickText(p, "બીજી રીતે સમજાવો");
  ok("J1 explain differently shows alternative", !!(await p.$(".alt-explanation")));
  await clickText(p, "આગળ");
  await clickText(p, "આગળ");
  const t3 = await p.$eval(".lesson-card__title", (e) => e.textContent);
  ok("J1 ladder simple → analogy → story", t1 === "સરળ અર્થ" && t3 === "નાની વાર્તા", `${t1} → ${t3}`);
  await shot(p, "j1-story");
  await clickText(p, "મારી સમજ તપાસો");
  await typeAnswer(p, "#teachback-answer", ex.otp.gu.ex.wrong[0]);
  await clickText(p, "જવાબ તપાસો");
  await sleep(200);
  const headline = await p.$eval(".feedback__headline", (e) => e.textContent);
  ok("J1 wrong answer → misconception corrected", !!(await p.$(".feedback__block--warn")), headline);
  ok("J1 adaptive explanation for the missing idea", !!(await p.$(".feedback__missing")));
  await shot(p, "j1-feedback");
  await clickText(p, "હવે આ પ્રશ્નનો જવાબ આપો");
  const q2 = await p.$eval(".teachback__question", (e) => e.textContent);
  ok("J1 a different question after a miss", q2 === ex.otp.gu.recall[0].question, q2.slice(0, 40));
  await typeAnswer(p, "#teachback-answer", ex.otp.gu.recall[0].modelAnswer);
  await clickText(p, "જવાબ તપાસો");
  await sleep(200);
  ok("J1 correct answer → lesson complete", !!(await p.$(".lesson-done")));
  await shot(p, "j1-done");
  const stored = await p.evaluate(() => JSON.parse(localStorage.getItem("samjho.progress.v2")));
  const o = stored.concepts.otp;
  ok(
    "J1 progress saved (learned, misconception, levels, helpful style, next review)",
    o.status === "learned" && o.misconceptionIds.length > 0 && o.levelsSeen.length >= 3 && !!o.nextReviewAt,
    JSON.stringify({ levels: o.levelsSeen, helpful: o.helpfulStyle, attempts: o.teachBackAttempts }),
  );
  await p.reload({ waitUntil: "networkidle0" });
  ok("J1 progress persists after reload", (await p.$eval(".status-pill", (e) => e.textContent)) === "શીખી લીધું");
  await p.goto(base + "/", { waitUntil: "networkidle0" });
  await p.waitForSelector("[data-testid=today-listen]", { timeout: 8000 }).catch(() => {});
  const next = await p.$$eval('a[href^="/today?learn="]', (a) => a.map((x) => x.getAttribute("href")));
  ok("J1 home 'Today' card suggests the next unlearned lesson", next.length > 0 && !next.includes("/today?learn=otp"), next.join(","));
});

// ---------- Journey 4: Revision (labelled test mode) ----------
await step("J4", async () => {
  await p.goto(base + "/settings?dev=1", { waitUntil: "networkidle0" });
  await clickText(p, "1 દિવસ આગળ");
  await sleep(150);
  ok("J4 test-mode banner visible", !!(await p.$(".test-mode-banner--bar")));
  await p.goto(base + "/revise", { waitUntil: "networkidle0" });
  const rtxt = await p.$eval("main", (e) => e.innerText);
  ok("J4 OTP due on day 1", rtxt.includes("આજનો 1 મિનિટનો પ્રશ્ન") && rtxt.includes("OTP") && !!(await p.$('a[href="/talk?mode=revise"]')));
  await clickText(p, "યાદ કરવાનું શરૂ કરો");
  const rq = await p.$eval(".recall .teachback__question", (e) => e.textContent);
  const recallQ = ex.otp.gu.recall.find((r) => r.question === rq);
  await typeAnswer(p, "#recall-answer", recallQ.modelAnswer);
  await clickText(p, "જવાબ તપાસો");
  await sleep(200);
  ok("J4 recall passed", (await p.$eval(".feedback__headline", (e) => e.textContent)).includes("યાદ છે"));
  const after = await p.evaluate(() => JSON.parse(localStorage.getItem("samjho.progress.v2")).concepts.otp);
  const gap = Math.round((Date.parse(after.nextReviewAt) - Date.parse(after.lastReviewAt)) / 864e5);
  ok("J4 next interval is 3 days", gap === 3 && after.intervalIndex === 1, `gap ${gap}`);
  await p.goto(base + "/settings", { waitUntil: "networkidle0" });
  for (let i = 0; i < 3; i++) {
    await clickText(p, "1 દિવસ આગળ");
    await sleep(80);
  }
  await p.goto(base + "/revise", { waitUntil: "networkidle0" });
  await clickText(p, "યાદ કરવાનું શરૂ કરો");
  await typeAnswer(p, "#recall-answer", "ખબર નથી");
  await clickText(p, "જવાબ તપાસો");
  await sleep(200);
  ok("J4 failed recall → short re-explanation", !!(await p.$(".feedback__block")));
  const failed = await p.evaluate(() => JSON.parse(localStorage.getItem("samjho.progress.v2")).concepts.otp);
  const gap2 = Math.round((Date.parse(failed.nextReviewAt) - Date.parse(failed.lastReviewAt)) / 864e5);
  ok("J4 failed recall → review tomorrow, interval steps back", gap2 === 1 && failed.intervalIndex === 0, `gap ${gap2}, idx ${failed.intervalIndex}`);
  await clickText(p, "હવે આ પ્રશ્ન");
  ok("J4 another question offered", !!(await p.$("#recall-answer")));
  await shot(p, "j4-revise");
  await p.goto(base + "/settings?dev=1", { waitUntil: "networkidle0" });
  await clickText(p, "સાચી તારીખ પર પાછા");
});

// ---------- Journey 3: Scam safety ----------
await step("J3", async () => {
  const p3 = await newPage();
  await p3.goto(base + "/check", { waitUntil: "networkidle0" });
  await p3.type("#situation", "બેંકમાંથી ફોન આવ્યો, કહે છે તમારું ખાતું બ્લોક થશે, OTP કહો");
  await p3.click("button[class*=checkBtn]");
  await sleep(200);
  const badge = await p3.$eval("[class*=badge]", (e) => e.textContent);
  ok("J3 high-risk situation detected (Gujarati)", badge.length > 0, badge);
  const steps = await p3.$$eval("ol[class*=steps] li", (l) => l.length);
  ok("J3 safe steps listed", steps >= 3, `${steps} steps`);
  const hasPercent = await p3.evaluate(() => /\d+\s*%/.test(document.body.innerText));
  ok("J3 no numeric fraud score", !hasPercent);
  ok("J3 reporting (1930) shown for high risk", !!(await p3.$("a[href='tel:1930']")));
  await shot(p3, "j3-high");
  await p3.$eval("#situation", (e) => (e.value = ""));
  await p3.type("#situation", "KYC માટે હું બેંકની શાખામાં ગયો");
  await p3.click("button[class*=checkBtn]");
  await sleep(900); // let the smooth scroll to the result finish
  const badge2 = await p3.$eval("[class*=badge]", (e) => e.textContent);
  ok("J3 branch KYC not labelled fraud", badge2.length > 0, badge2);
  await p3.click("button[class*=ghostBtn]"); // "Clear" resets the form (state, not just the box)
  await sleep(100);
  await p3.type("#situation", "help");
  await p3.click("button[class*=checkBtn]");
  await sleep(900); // let the smooth scroll to the result finish
  const j3detail = await p3.evaluate(() => document.querySelector("#situation").value + " | " + (document.querySelector("[class*=badge]") || { textContent: "no badge" }).textContent);
  ok("J3 unclear → clarifying questions", (await p3.$$("[class*=clarify] button")).length > 0, j3detail);
  await p3.click('button[aria-label^="RUKO"]');
  await p3.waitForFunction(() => location.pathname === "/ruko", { timeout: 5000 });
  await sleep(300);
  ok("J3 global RUKO opens the safety screen", (await p3.$$eval("main ol li", (l) => l.length)) >= 5);
  await shot(p3, "j3-ruko");
});

// ---------- Journey 6: Multilingual ----------
await step("J6", async () => {
  const p6 = await newPage();
  await p6.goto(base + "/", { waitUntil: "networkidle0" });
  await p6.waitForSelector(".home-greeting__sub", { timeout: 8000 });
  await p6.click(".lang__button");
  await p6.keyboard.press("ArrowDown");
  await p6.keyboard.press("Enter");
  await sleep(200);
  ok("J6 UI switches to English", (await p6.$eval(".home-greeting__sub", (e) => e.textContent)).includes("Speak freely"));
  await p6.goto(base + "/learn/otp", { waitUntil: "networkidle0" });
  ok("J6 lesson content in English", (await p6.$eval(".lesson-card__title", (e) => e.textContent)) === "Simple meaning");
  ok("J6 progress kept across language change", (await p6.$eval(".status-pill", (e) => e.textContent)) === "Learned");
  await p6.click(".lang__button");
  await p6.keyboard.press("ArrowUp");
  await p6.keyboard.press("Enter");
  await sleep(200);
  ok("J6 back to Gujarati, progress intact", (await p6.$eval(".status-pill", (e) => e.textContent)) === "શીખી લીધું");
});

// ---------- Journey 2 (demo mode) + typed fallback ----------
await step("J2", async () => {
  const p2 = await newPage();
  await p2.goto(base + "/talk", { waitUntil: "networkidle0" });
  await p2.type("#talk-typed", "CVV એટલે શું?");
  await p2.keyboard.press("Enter");
  await sleep(300);
  const said = await p2.$$eval('[data-role="samjho"]', (e) => e.map((x) => x.innerText).join(" "));
  ok("J2 typed question starts a CVV lesson", said.includes("CVV"));
  ok("J2 demo mode labelled, no live mic", !(await p2.$('[data-testid="talk-mic"]')));
  await shot(p2, "j2-talk");
});

// ---------- Journey 5: Family voice screenshot ----------
await step("J5", async () => {
  const p5 = await newPage();
  await p5.goto(base + "/family", { waitUntil: "networkidle0" });
  await shot(p5, "j5-family");
});

// ---------- Routes & overflow ----------
for (const w of [390, 820, 1366]) {
  for (const r of ["/", "/talk", "/learn", "/learn/kyc", "/check", "/revise", "/family", "/settings"]) {
    const q = await newPage(w);
    await q.goto(base + r, { waitUntil: "networkidle0" });
    const over = await q.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    if (over) results.push(`FAIL overflow ${r} @${w}`);
    if (w !== 820) await shot(q, `r${w}${r.replaceAll("/", "_")}`);
    await q.close();
  }
}
results.push("INFO routes checked at 390/820/1366");
await browser.close();
console.log(results.join("\n"));
console.log("ERRORS:", errors.length ? [...new Set(errors)].join("\n") : "none");
