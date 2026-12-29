// Browser journeys for the warm daily companion (demo server on :3100).
//  C1 first-time onboarding → Today's Talk → celebration → See you tomorrow
//  C2 returning after 4 days → welcome back (no missed-day counts)
//  C3 safety check (navy, calm, steps first, sources) → RUKO
//  C4 Scam of the week story → right answer → celebration
//  C5 Settings: promise, reminder OFF by default, delete everything
//  C6 Privacy + About pages; offline banner
//  C7 accessibility: 200% font at 360 px (no sideways scroll), tap targets
//  C8 performance: Home interactive time on throttled "Slow 4G" + 4x CPU
import puppeteer from "puppeteer-core";

const base = process.env.BASE || "http://localhost:3100";
const results = [];
const errors = [];
const ok = (name, pass, detail = "") => {
  results.push(pass);
  console.log(`${pass ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

async function newPage({ w = 360, h = 780, onboarded = true, lang = "gu", extra } = {}) {
  const ctx = await browser.createBrowserContext();
  const p = await ctx.newPage();
  await p.evaluateOnNewDocument(
    (onboarded, lang, extra) => {
      try {
        if (sessionStorage.getItem("__seeded")) return;
        sessionStorage.setItem("__seeded", "1");
        localStorage.setItem("samjho.settings.v1", JSON.stringify({ language: lang }));
        if (onboarded) localStorage.setItem("samjho.companion.v1", JSON.stringify({ onboarded: true, ...(extra || {}) }));
      } catch {}
    },
    onboarded,
    lang,
    extra ?? null,
  );
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && !/503|Failed to load resource/.test(m.text()) && errors.push(m.text()));
  await p.setViewport({ width: w, height: h });
  p.ctx = ctx;
  return p;
}
async function click(p, sel) {
  await p.waitForSelector(sel, { visible: true, timeout: 8000 });
  await p.$eval(sel, (e) => e.scrollIntoView({ block: "center" }));
  await sleep(80);
  await p.click(sel);
}
const text = (p, sel) => p.$eval(sel, (e) => e.textContent.trim());
const store = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("samjho.companion.v1") || "null"));

// ---------- C1 ----------
{
  const p = await newPage({ onboarded: false });
  await p.goto(base + "/", { waitUntil: "networkidle0" });
  await p.waitForSelector("[data-testid=first-hello]", { timeout: 8000 });
  const hello = await p.evaluate(() => {
    const vh = window.innerHeight;
    const r = (s) => document.querySelector(s)?.getBoundingClientRect();
    return { listen: r("[data-testid=hello-listen]")?.bottom <= vh, mic: r("[data-testid=hello-mic]")?.bottom <= vh, path: location.pathname };
  });
  ok("C1 first visit stays on Home: a big Listen button and the giant mic, both above the fold", hello.listen && hello.mic && hello.path === "/", JSON.stringify(hello));
  ok("C1 first screen is Gujarati (Listen = સાંભળો)", (await text(p, "[data-testid=hello-listen]")).includes("સાંભળો"));
  await click(p, "[data-testid=hello-setup]");
  await p.waitForFunction(() => location.pathname === "/welcome", { timeout: 8000 });
  ok("C1 optional setup opens the welcome (onboarding)", true);
  ok("C1 step 1 of 3: choose language", (await p.$eval("[data-testid=welcome]", (e) => e.dataset.step)) === "1");
  await click(p, "[data-testid=welcome-lang-gu]");
  await p.waitForSelector("[data-testid=welcome-name]");
  await p.type("[data-testid=welcome-name]", "કાંતાબેન");
  await click(p, "[data-testid=welcome-next]");
  await p.waitForSelector("[data-testid=promise-text]");
  const promise = await text(p, "[data-testid=promise-text]");
  ok("C1 step 3 shows Samjho's promise (OTP, PIN, CVV, password)", ["OTP", "PIN", "CVV", "પાસવર્ડ"].every((w) => promise.includes(w)), promise.slice(0, 60));
  ok("C1 mic explained in one line, no permission prompt", (await text(p, ".welcome__mic")).length > 10);
  await click(p, "[data-testid=welcome-start]");
  await p.waitForFunction(() => location.pathname === "/", { timeout: 8000 });
  await p.waitForSelector("[data-testid=today-card][data-kind]");
  const greet = await text(p, "[data-testid=greeting]");
  ok("C1 Home greets by name", greet.includes("કાંતાબેન"), greet);
  ok("C1 Home shows the trust strip and the promise", !!(await p.$("[data-testid=trust-strip]")) && !!(await p.$("[data-testid=promise-card]")));
  ok("C1 Today card offers the first lesson", (await p.$eval("[data-testid=today-card]", (e) => e.dataset.kind)) === "lesson");
  const above = await p.evaluate(() => {
    const vh = window.innerHeight;
    const r = (s) => document.querySelector(s)?.getBoundingClientRect();
    return { mic: r("[data-testid=home-mic]")?.bottom <= vh, check: r("[data-testid=home-safety]")?.top < vh - 96 };
  });
  // Redesign: the jobs people come for (ask, check) lead; Today sits under "Keep learning".
  ok("C1 the mic and the message check are above the fold at 360 px", above.mic && above.check, JSON.stringify(above));
  await click(p, "[data-testid=today-listen]");
  await p.waitForSelector("[data-testid=today-lesson]");
  ok("C1 Today's Talk opens the lesson player", (await p.evaluate(() => location.search)).includes("learn="));
  await click(p, "[data-testid=today-no]"); // "Want an example?" → no, straight to the question
  await p.waitForSelector("#today-answer", { timeout: 4000 });
  await p.type("#today-answer", "OTP એક વખતનો કોડ છે, જે પેમેન્ટ કે લૉગિનની ખાતરી માટે આવે છે. તે ક્યારેય કોઈને ન આપવો.");
  await click(p, ".talk-item__question .btn--primary");
  await p.waitForSelector(".celebration", { timeout: 4000 });
  ok("C1 correct teach-back → celebration (diya + 'Bahu saras')", (await text(p, ".celebration")).includes("બહુ સરસ"));
  ok("C1 lesson feedback is positive", (await p.$eval("[data-testid=lesson-feedback]", (e) => e.dataset.right)) === "true");
  await click(p, "[data-testid=today-finish]");
  await p.waitForSelector("[data-testid=see-you]");
  ok("C1 'See you tomorrow' end card", (await text(p, "#see-you-title")).length > 0);
  ok("C1 days learned this month = 1", (await text(p, "[data-testid=days-this-month]")).includes("1"));
  ok("C1 reminder is OFF by default", (await p.$eval("[data-testid=reminder-switch]", (e) => e.getAttribute("aria-checked"))) === "false");
  await click(p, "[data-testid=reminder-switch]");
  await p.waitForSelector("[data-testid=reminder-note]", { timeout: 5000 }).catch(() => {});
  const stillOff = (await p.$eval("[data-testid=reminder-switch]", (e) => e.getAttribute("aria-checked"))) === "false";
  const note = (await p.$("[data-testid=reminder-note]")) ? await text(p, "[data-testid=reminder-note]") : "";
  ok("C1 reminder honest when the browser can't schedule (stays off, explains)", stillOff && note.length > 0, note.slice(0, 50));
  const prog = await p.evaluate(() => JSON.parse(localStorage.getItem("samjho.progress.v2")));
  ok("C1 lesson recorded as learned", prog.concepts.otp.status === "learned");
  await p.screenshot({ path: "/root/tools/shots/c1-seeyou.png" });
  await p.ctx.close();
}

// ---------- C2 ----------
{
  const fourDaysAgo = new Date(Date.now() - 4 * 86400000).toISOString();
  const p = await newPage({ extra: { name: "Ba", lastVisitAt: fourDaysAgo, learningDays: ["2026-11-01"] } });
  await p.goto(base + "/", { waitUntil: "networkidle0" });
  await p.waitForSelector("[data-testid=welcome-back]", { timeout: 6000 }).catch(() => {});
  const wb = (await p.$("[data-testid=welcome-back]")) ? await text(p, "[data-testid=welcome-back]") : "";
  ok("C2 returning after 4 days → 'Welcome back'", wb.includes("ફરી સ્વાગત"), wb);
  ok("C2 never counts missed days", !/\d/.test(wb));
  const plantLeaves = await p.$$eval(".tulsi-progress__plant ellipse", (l) => l.length);
  ok("C2 the plant kept its leaf (no reset after a break)", plantLeaves >= 1, `${plantLeaves} leaf`);
  await p.reload({ waitUntil: "networkidle0" });
  await sleep(300);
  ok("C2 next visit the same day: no welcome back", !(await p.$("[data-testid=welcome-back]")));
  await p.ctx.close();
}

// ---------- C3 ----------
{
  const p = await newPage();
  await p.goto(base + "/check", { waitUntil: "networkidle0" });
  const bg = await p.$eval("[data-testid=safety-zone]", (e) => getComputedStyle(e).backgroundColor);
  // Redesign: the check page stays calm and light; only the verdict card carries colour.
  ok("C3 safety screen stays calm (cream, not dark or red)", bg === "rgb(251, 247, 240)", bg);
  ok("C3 calm line: 'you are not in trouble'", (await text(p, "[data-testid=safety-calm]")).includes("મુશ્કેલીમાં નથી"));
  await p.type("#situation", "બેંકમાંથી ફોન આવ્યો, કહે છે તમારું ખાતું બ્લોક થશે, OTP કહો");
  await click(p, "button[class*=checkBtn]");
  await sleep(900);
  const order = await p.evaluate(() => {
    const steps = document.querySelector("[data-testid=check-steps]");
    const signs = [...document.querySelectorAll("section h2")].find((h) => /ચેતવણી|Warning/.test(h.textContent));
    return steps && (!signs || steps.compareDocumentPosition(signs) & Node.DOCUMENT_POSITION_FOLLOWING) ? "steps-first" : "other";
  });
  ok("C3 result first, then numbered steps", order === "steps-first");
  ok("C3 'Where this comes from' sources shown", (await p.$$eval("[data-testid=sources] a", (l) => l.length)) > 0);
  ok("C3 1930 and cybercrime.gov.in buttons", !!(await p.$("a[href='tel:1930']")) && !!(await p.$("a[href^='https://cybercrime.gov.in']")));
  await click(p, 'button[aria-label^="RUKO"]');
  await p.waitForFunction(() => location.pathname === "/ruko", { timeout: 6000 });
  ok("C3 RUKO: 'You are not in trouble'", (await text(p, "#ruko-title")).includes("મુશ્કેલીમાં નથી"));
  ok("C3 RUKO steps have sources", (await p.$$eval("[data-testid=sources] a", (l) => l.length)) > 0);
  await p.ctx.close();
}

// ---------- C4 ----------
{
  const p = await newPage();
  await p.goto(base + "/today?story=diwali-offer", { waitUntil: "networkidle0" });
  await p.waitForSelector("[data-testid=today-story]");
  ok("C4 story, question and Yes/No shown", !!(await p.$("[data-testid=answer-no]")) && (await text(p, ".talk-item__qtext")).length > 5);
  await click(p, "[data-testid=answer-no]");
  await p.waitForSelector("[data-testid=story-feedback]");
  ok("C4 right answer praised + celebration", (await p.$eval("[data-testid=story-feedback]", (e) => e.dataset.right)) === "true" && !!(await p.$(".celebration")));
  ok("C4 safe action + sources", (await text(p, ".talk-item__action")).length > 5 && !!(await p.$("[data-testid=sources]")));
  const c = await store(p);
  ok("C4 story marked done and today counted", c.storiesDone.includes("diwali-offer") && c.learningDays.length === 1);
  await p.ctx.close();
}

// ---------- C5 ----------
{
  const p = await newPage({ extra: { name: "Ba", learningDays: ["2026-11-02"] } });
  await p.goto(base + "/settings", { waitUntil: "networkidle0" });
  ok("C5 Settings shows the promise", !!(await p.$("[data-testid=promise-card]")));
  ok("C5 Settings reminder OFF by default", (await p.$eval("[data-testid=reminder-switch]", (e) => e.getAttribute("aria-checked"))) === "false");
  await click(p, "[data-testid=delete-everything]");
  await click(p, "[data-testid=delete-yes]");
  await p.waitForSelector("[data-testid=delete-done]");
  const left = await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("samjho.")));
  ok("C5 delete everything clears all Samjho data (incl. name and days)", left.length === 0, left.join(","));
  await p.ctx.close();
}

// ---------- C6 ----------
{
  const p = await newPage();
  await p.goto(base + "/", { waitUntil: "networkidle0" });
  await click(p, "[data-testid=trust-strip]");
  await p.waitForFunction(() => location.pathname === "/privacy", { timeout: 6000 });
  ok("C6 trust strip opens the privacy page", !!(await p.$("[data-testid=privacy]")));
  ok("C6 privacy page has the 30-second audio summary", (await text(p, "#privacy-audio")).includes("30"));
  await p.goto(base + "/about", { waitUntil: "networkidle0" });
  const about = await p.$eval("[data-testid=about]", (e) => e.innerText);
  ok("C6 About says what it can't do and that RBI/NPCI don't endorse it", about.includes("1930") && about.includes("RBI"));
  await p.setOfflineMode(true);
  await p.evaluate(() => window.dispatchEvent(new Event("offline")));
  await sleep(200);
  ok("C6 offline banner: 'saved lessons still work'", !!(await p.$("[data-testid=offline-banner]")));
  await p.setOfflineMode(false);
  await p.ctx.close();
}

// ---------- C7 ----------
{
  const p = await newPage();
  const pages = ["/", "/today?story=diwali-offer", "/check", "/ruko", "/settings", "/welcome", "/privacy", "/about", "/learn"];
  const overflow = [];
  for (const path of pages) {
    await p.goto(base + path, { waitUntil: "networkidle0" });
    await p.evaluate(() => (document.documentElement.style.fontSize = "200%"));
    await sleep(150);
    const o = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (o > 1) overflow.push(`${path}:${o}px`);
  }
  ok("C7 200% text size at 360 px: no sideways scrolling", overflow.length === 0, overflow.join(" "));
  await p.goto(base + "/", { waitUntil: "networkidle0" });
  const small = await p.evaluate(() => {
    const bad = [];
    for (const el of document.querySelectorAll("main button, main a.btn, main .entry, main .today-card__listen, main .yesno__btn, .trust-strip, .lang__button, .icon-button")) {
      const r = el.getBoundingClientRect();
      if (r.width === 0) continue;
      if (r.height < 44 || r.width < 44) bad.push(`${el.className.split(" ")[0]}:${Math.round(r.width)}x${Math.round(r.height)}`);
    }
    // The round call button on Home (the old layout used .home-mic__button).
    const mic = (document.querySelector("[data-testid=home-mic] .hx-call__ring") ?? document.querySelector(".home-mic__button")).getBoundingClientRect();
    return { bad, mic: Math.round(mic.width) };
  });
  ok("C7 tap targets ≥ 44–48 px on Home", small.bad.length === 0, small.bad.join(" "));
  ok("C7 mic ≥ 96 px", small.mic >= 96, `${small.mic}px`);
  await p.ctx.close();
}

// ---------- C8 ----------
{
  // Lighthouse "Slow 4G" profile: 150 ms RTT, 1.6 Mbps down, 750 kbps up; 4x CPU slowdown. Cold cache each run.
  const runs = [];
  let kb = 0;
  for (let i = 0; i < 3; i++) {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.evaluateOnNewDocument(() => localStorage.setItem("samjho.companion.v1", JSON.stringify({ onboarded: true })));
    await p.setViewport({ width: 360, height: 780 });
    const cdp = await p.createCDPSession();
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    const t0 = Date.now();
    await p.goto(base + "/", { waitUntil: "domcontentloaded" });
    // "Interactive" = React has hydrated and the Today card has been chosen on the device.
    await p.waitForSelector("[data-testid=today-card][data-kind]", { timeout: 30000 });
    runs.push(Date.now() - t0);
    kb = (await p.evaluate(() => performance.getEntriesByType("resource").reduce((s, r) => s + (r.transferSize || 0), 0) + (performance.getEntriesByType("navigation")[0]?.transferSize || 0))) / 1024;
    await ctx.close();
  }
  const median = [...runs].sort((a, b) => a - b)[1];
  ok("C8 Home interactive < 2.5 s on Slow 4G + 4x CPU (median of 3 cold loads)", median < 2500, `runs ${runs.join("/")} ms, ~${kb.toFixed(0)} KB`);
}

ok("no page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
console.log(`${results.filter(Boolean).length}/${results.length} checks passed`);
await browser.close();
