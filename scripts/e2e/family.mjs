import puppeteer from "puppeteer-core";
const base = "http://localhost:3100";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"],
});
const p = await browser.newPage();
await p.evaluateOnNewDocument(() => { try { if (!localStorage.getItem("samjho.companion.v1")) localStorage.setItem("samjho.companion.v1", JSON.stringify({ onboarded: true })); } catch {} });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
await p.setViewport({ width: 390, height: 900 });
const rawClick = p.click.bind(p);
p.click = async (sel, o) => { await p.$eval(sel, (e) => e.scrollIntoView({ block: "center" })); return rawClick(sel, o); };
await p.goto(base + "/");
await p.evaluate(() => localStorage.setItem("samjho.settings.v1", JSON.stringify({ language: "en" })));
await p.goto(base + "/family", { waitUntil: "networkidle0" });
const out = [];
const ok = (n, c, x = "") => out.push(`${c ? "PASS" : "FAIL"} ${n}${x ? " — " + x : ""}`);
async function clickText(text) {
  for (const h of await p.$$("button")) {
    const t = await h.evaluate((e) => e.textContent);
    if (t && t.includes(text)) { await h.evaluate((e) => e.scrollIntoView({ block: "center" })); await h.click(); return; }
  }
  throw new Error("no button " + text);
}
try {
  await clickText("Start recording");
  await p.type("input[type=text]", "Riya (granddaughter)");
  // Try recording without consent
  await p.click("button[aria-pressed]");
  await sleep(300);
  ok("J5 recording blocked without consent", !!(await p.$("[role=alert]")));
  await p.click("label input[type=checkbox]");
  await p.click("button[aria-pressed]");
  await sleep(1800);
  ok("J5 real recording state", (await p.$eval("button[aria-pressed]", (e) => e.getAttribute("aria-pressed"))) === "true");
  await p.click("button[aria-pressed]");
  await sleep(600);
  await clickText("Save message");
  await sleep(500);
  const body = await p.evaluate(() => document.body.innerText);
  ok("J5 saved recording shown with name", body.includes("Riya"));
  await p.reload({ waitUntil: "networkidle0" });
  await sleep(500);
  ok("J5 recording persists after reload (IndexedDB)", (await p.evaluate(() => document.body.innerText)).includes("Riya"));
  await clickText("Play");
  await sleep(300);
  ok("J5 playback starts", (await p.evaluate(() => document.body.innerText)).includes("Stop"));
  await p.screenshot({ path: process.env.HOME + "/tools/shots/j5-saved.png", fullPage: true });
  await clickText("Delete");
  await sleep(200);
  const confirm = "Yes, delete";
  await clickText(confirm);
  await sleep(400);
  ok("J5 recording deleted", !(await p.evaluate(() => document.body.innerText)).includes("Riya"), confirm);
} catch (e) {
  out.push("FAIL J5 " + e.message);
  await p.screenshot({ path: process.env.HOME + "/tools/shots/j5-fail.png", fullPage: true });
}
await browser.close();
console.log(out.join("\n"));
console.log("ERRORS:", errors.length ? errors.join("\n") : "none");
