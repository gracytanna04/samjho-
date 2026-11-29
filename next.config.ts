import type { NextConfig } from "next";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

// Changes whenever frozen or locked translations change, so phones fetch the new version.
const i18nRev = createHash("sha256")
  .update(readFileSync("src/i18n/extra/frozen.json"))
  .update(readFileSync("src/i18n/extra/locked.json"))
  .digest("hex")
  .slice(0, 10);

// Security headers for every response.
// - CSP: everything comes from our own origin. Sarvam is called ONLY by our
//   server, so the browser never needs to talk to api.sarvam.ai (connect-src 'self').
//   'unsafe-inline' for scripts is needed by Next's static pages without nonces
//   (see node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md).
// - Microphone allowed only for our own origin; camera, location, payment off.
const isDev = process.env.NODE_ENV === "development";
const onHttps = Boolean(process.env.VERCEL); // Vercel always serves HTTPS

export const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "media-src 'self' blob: data:",
  "font-src 'self' data:",
  "connect-src 'self' blob:", // blob: = audio/files made in this page; never another site
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(onHttps ? ["upgrade-insecure-requests"] : []),
].join("; ");

export const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "microphone=(self), camera=(), geolocation=(), payment=(), usb=(), bluetooth=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  // Lets tests build a second copy (e.g. NEXT_DIST_DIR=.next-strict) side by side.
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  cacheComponents: true,
  partialPrefetching: true,
  // Styles arrive with the HTML: no render-blocking CSS request on slow 3G/4G (Part 5 speed).
  experimental: { inlineCss: true },
  poweredByHeader: false,
  env: { NEXT_PUBLIC_I18N_REV: i18nRev }, // a content hash, not a secret
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
};

export default nextConfig;
