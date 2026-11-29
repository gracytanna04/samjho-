import "server-only";

// Privacy-friendly server monitoring: one JSON line per event in the server log
// (Vercel → Logs). Stores NO transcripts, NO audio, NO text, NO IP addresses,
// NO user agents: only the route, an error code, and timings/counts.

type Fields = Record<string, string | number | boolean | undefined>;

const ALLOWED = /^[a-z0-9_.:/-]{1,80}$/i;

function clean(fields: Fields): Fields {
  const out: Fields = {};
  for (const [k, v] of Object.entries(fields)) {
    if (typeof v === "number" || typeof v === "boolean") out[k] = v;
    else if (typeof v === "string" && ALLOWED.test(v)) out[k] = v; // short codes only; free text is dropped
  }
  return out;
}

export function logEvent(level: "info" | "warn" | "error", event: string, fields: Fields = {}): void {
  const line = JSON.stringify({ t: new Date().toISOString(), level, event, ...clean(fields) });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.info(line);
}
