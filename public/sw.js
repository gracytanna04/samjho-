// Samjho service worker: makes lessons, the RUKO screen and typed
// conversations work offline once visited or installed.
// Never caches API calls (speech, understanding) or anything the user said.

const SHELL = "samjho-shell-v1";
const STATIC = "samjho-static-v1";
const AUDIO = "samjho-audio-v1"; // pre-generated lesson audio (/audio/*)
const PREFS = "samjho-prefs-v1"; // the opt-in reminder choice (a service worker can't read localStorage)
const PREFS_URL = "/__samjho/reminder.json";
const KEEP = [SHELL, STATIC, AUDIO, PREFS, "samjho-tts-v1"]; // samjho-tts-v1 = on-device lesson audio cache
const CORE = [
  "/", "/talk", "/today", "/learn", "/revise", "/check", "/ruko", "/settings", "/family",
  "/privacy", "/about", "/welcome", "/manifest.webmanifest",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => undefined)))).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("samjho-") && !KEEP.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// The app sends the list of lesson pages to keep for offline use.
self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type === "precache" && Array.isArray(data.urls)) {
    const urls = data.urls.filter((u) => typeof u === "string" && u.startsWith("/") && !u.startsWith("/api/"));
    event.waitUntil(caches.open(SHELL).then((c) => Promise.all(urls.map((u) => c.add(u).catch(() => undefined)))));
  }
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return; // always live, never cached

  // Hashed build files and pre-generated audio never change: cache first.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") || url.pathname.startsWith("/audio/")) {
    const name = url.pathname.startsWith("/audio/") ? AUDIO : STATIC;
    event.respondWith(
      caches.open(name).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) {
          cache.put(req, res.clone());
          if (name === STATIC) trim(STATIC, 300);
        }
        return res;
      }),
    );
    return;
  }

  // Pages: network first (so updates arrive), the saved copy when offline.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) caches.open(SHELL).then((c) => c.put(url.pathname, res.clone()));
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(SHELL);
          return (await cache.match(url.pathname)) || (await cache.match("/ruko")) || (await cache.match("/")) || Response.error();
        }),
    );
  }
});

// ---------- Opt-in daily reminder (OFF by default) ----------
// Woken by periodic background sync (installed PWAs, Chrome on Android).
// Shows at most ONE gentle notification per day, only inside the time window
// the person chose. No guilt, no urgency, no counts. One tap turns it off.

function localDay(d) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

async function readPrefs() {
  const cache = await caches.open(PREFS);
  const res = await cache.match(PREFS_URL);
  return res ? res.json() : null;
}

async function writePrefs(p) {
  const cache = await caches.open(PREFS);
  await cache.put(PREFS_URL, new Response(JSON.stringify(p), { headers: { "Content-Type": "application/json" } }));
}

async function maybeRemind() {
  const p = await readPrefs();
  if (!p || p.enabled !== true || !Array.isArray(p.window)) return;
  const now = new Date();
  const h = now.getHours();
  const today = localDay(now);
  if (h < p.window[0] || h >= p.window[1] || p.lastShownDay === today) return;
  await self.registration.showNotification(p.title || "Samjho", {
    body: p.body || "Aaj ni vaat taiyar chhe: 1 minute",
    icon: "/icons/icon-192.png",
    badge: "/icons/icon-192.png",
    tag: "samjho-daily",
    data: { url: "/today" },
    actions: [{ action: "off", title: p.offLabel || "Turn off reminders" }],
  });
  await writePrefs({ ...p, lastShownDay: today });
}

self.addEventListener("periodicsync", (event) => {
  if (event.tag === "samjho-daily-talk") event.waitUntil(maybeRemind());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  if (event.action === "off") {
    event.waitUntil(
      (async () => {
        const p = (await readPrefs()) || {};
        await writePrefs({ ...p, enabled: false, offByNotification: true });
        try {
          await self.registration.periodicSync.unregister("samjho-daily-talk");
        } catch (e) {
          /* not supported */
        }
        const clients = await self.clients.matchAll({ type: "window" });
        clients.forEach((c) => c.postMessage({ type: "reminder-off" }));
      })(),
    );
    return;
  }
  event.waitUntil(
    self.clients.matchAll({ type: "window" }).then((clients) => {
      const open = clients.find((c) => "focus" in c);
      if (open) return open.navigate("/today").then((c) => c && c.focus());
      return self.clients.openWindow("/today");
    }),
  );
});
