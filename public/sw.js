// Samjho service worker: makes lessons, the RUKO screen and typed
// conversations work offline once visited or installed.
// Never caches API calls (speech, understanding) or anything the user said.

const SHELL = "samjho-shell-v1";
const STATIC = "samjho-static-v1";
const AUDIO = "samjho-audio-v1"; // pre-generated lesson audio (/audio/*)
const KEEP = [SHELL, STATIC, AUDIO, "samjho-tts-v1"]; // samjho-tts-v1 = on-device lesson audio cache
const CORE = ["/", "/talk", "/learn", "/revise", "/check", "/ruko", "/settings", "/family", "/manifest.webmanifest"];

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
