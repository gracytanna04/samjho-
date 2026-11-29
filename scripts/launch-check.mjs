#!/usr/bin/env node
// Automated part of docs/LAUNCH_CHECKLIST.md. Run against a production build
// (`npm run build && npm start`) or the live URL. Free: never calls Sarvam.
//   node scripts/launch-check.mjs http://localhost:3000
//   node scripts/launch-check.mjs https://your-app.vercel.app --live
import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const base = (process.argv[2] || "http://localhost:3000").replace(/\/+$/, "");
const live = process.argv.includes("--live");
const results = [];
const check = (name, ok, extra = "") => { results.push(ok); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  · " + extra : ""}`); };
const get = (p, init) => fetch(base + p, { redirect: "manual", ...init });

const home = await get("/");
const html = await home.text();
const h = home.headers;
check("Home page loads", home.status === 200, String(home.status));
const csp = h.get("content-security-policy") ?? "";
check("CSP: self only, no third-party hosts, connect-src 'self'", /default-src 'self'/.test(csp) && /connect-src 'self'( blob:)?(;|$)/.test(csp) && !/https?:\/\//.test(csp) && /frame-ancestors 'none'/.test(csp));
check("CSP does not allow api.sarvam.ai in the browser (server-only)", !csp.includes("sarvam"));
check("HSTS", /max-age=\d{7,}/.test(h.get("strict-transport-security") ?? ""));
check("X-Content-Type-Options: nosniff", h.get("x-content-type-options") === "nosniff");
check("Referrer-Policy", /strict-origin-when-cross-origin|no-referrer/.test(h.get("referrer-policy") ?? ""));
check("Permissions-Policy: microphone only on self", /microphone=\(self\)/.test(h.get("permissions-policy") ?? "") && /camera=\(\)/.test(h.get("permissions-policy") ?? ""));
check("No X-Powered-By header", !h.get("x-powered-by"));
check("Theme colour meta", /<meta name="theme-color" content="#10243A"/i.test(html));
check("Favicon + apple touch icon linked", /rel="icon"/.test(html) && /rel="apple-touch-icon"/.test(html));
const man = await (await get("/manifest.webmanifest")).json().catch(() => null);
check("PWA manifest: name, start_url, standalone, theme colour, 3 icons", !!man && man.start_url === "/" && man.display === "standalone" && man.theme_color === "#10243A" && man.icons?.length >= 3);
for (const icon of man?.icons ?? []) {
  const r = await get(icon.src);
  check(`Icon ${icon.src} (${icon.sizes}) served as PNG`, r.status === 200 && (r.headers.get("content-type") ?? "").includes("png"));
}
check("Favicon /favicon.ico", (await get("/favicon.ico")).status === 200);
const health = await get("/api/health");
check("/api/health hidden in production (404 without ?dev=1)", health.status === 404, String(health.status));
const ping = await (await get("/api/ping")).json().catch(() => ({}));
check("/api/ping answers (uptime check)", ping.ok === true, `voice mode: ${ping.mode}`);
if (live) check("VOICE_MODE is live on the deployed site", ping.mode === "live", String(ping.mode));
const demo = await get("/demo");
check("/demo landing page loads", demo.status === 200);
const tts = await get("/api/tts", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
const ttsBody = await tts.text();
check("/api/tts never leaks provider errors (bad request → short code)", ttsBody.length < 300 && !/sarvam|stack|Error:/i.test(ttsBody));

if (!live) {
  if (existsSync(".next/static")) {
    let ok = true;
    try { execFileSync("node", ["scripts/check-bundle.mjs"], { stdio: "pipe" }); } catch { ok = false; }
    check("No key or Sarvam details in .next/static", ok);
  }
  let secrets = true;
  try { execFileSync("node", ["scripts/check-secrets.mjs"], { stdio: "pipe" }); } catch { secrets = false; }
  check("No key-shaped strings in tracked files", secrets);
  const env = existsSync(".env.local") ? readFileSync(".env.local", "utf8") : "";
  check("SARVAM_DAILY_CHAR_BUDGET set in .env.local (set it on Vercel too)", /^\s*SARVAM_DAILY_CHAR_BUDGET\s*=\s*\d+/m.test(env), env ? "" : "no .env.local here");
}

console.log(`\n${results.filter(Boolean).length}/${results.length} automated checks passed`);
process.exit(results.every(Boolean) ? 0 : 1);
