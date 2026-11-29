"use client";

// Registers the service worker (production builds only) and asks it to keep
// every lesson page for offline use.

import { useEffect } from "react";
import { CONCEPTS } from "@/content/concepts";

export function OfflineSupport() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js")
      .then(async () => {
        const reg = await navigator.serviceWorker.ready;
        reg.active?.postMessage({ type: "precache", urls: CONCEPTS.map((c) => `/learn/${c.id}`) });
      })
      .catch(() => {
        /* offline support is optional */
      });
  }, []);
  return null;
}
