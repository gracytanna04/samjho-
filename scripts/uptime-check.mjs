#!/usr/bin/env node
// Simple uptime check: home page loads and /api/ping answers. Never calls Sarvam (free).
//   node scripts/uptime-check.mjs https://your-app.vercel.app
// Exit 0 = up, 1 = down. Used by .github/workflows/uptime.yml every 30 minutes.
const base = (process.argv[2] || process.env.SAMJHO_URL || "").replace(/\/+$/, "");
if (!base) { console.error("Usage: node scripts/uptime-check.mjs <url>"); process.exit(2); }
async function timed(path) {
  const t0 = performance.now();
  const res = await fetch(base + path, { redirect: "follow", signal: AbortSignal.timeout(15000) });
  return { res, ms: Math.round(performance.now() - t0) };
}
try {
  const home = await timed("/");
  const html = await home.res.text();
  const ping = await timed("/api/ping");
  const pj = await ping.res.json().catch(() => ({}));
  const ok = home.res.ok && /Samjho/i.test(html) && ping.res.ok && pj.ok === true;
  console.log(`${ok ? "UP" : "DOWN"}  home ${home.res.status} ${home.ms}ms · ping ${ping.res.status} ${ping.ms}ms · voice ${pj.mode ?? "?"}`);
  process.exit(ok ? 0 : 1);
} catch (e) {
  console.log(`DOWN  ${e.name}`);
  process.exit(1);
}
