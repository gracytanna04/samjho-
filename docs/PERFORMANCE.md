# Performance (Part 5)

Measured 29 Nov 2026 on this sandbox, home page, **first visit** (empty storage), production builds in
strict content mode. "Before" = commit 5216103 (launch build). "After" = this build. These are lab numbers
from a server on the same machine, not from a real phone on a real network: see [DEVICE_TEST.md](DEVICE_TEST.md).

## Lighthouse 12.8.2, mobile preset (simulated Slow 4G + 4× CPU), median of 3 runs

| | Performance | Accessibility | Best practices | First paint (FCP) | LCP | Interactive (TTI) | Blocking time | Layout shift (CLS) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Before | 88 | 96 | 100 | 1.1 s | 3.6 s | 3.6 s | 148 ms | 0.051 |
| After | 88–90 (runs: 88, 90, 91) | **100** | 100 | 1.1 s | 3.5–3.7 s | 3.7 s | 116–134 ms | **0.001** |

## Applied throttling (Chrome "Slow 4G" preset: 562 ms latency, 1.4 Mbit/s, + 4× CPU), median of 5 cold loads

`/root/tools/tti.mjs`: time until the first-open Listen button (or Home mic) is on screen **and** wired up by React.

| | First paint | Interactive |
| --- | --- | --- |
| Before | 1.55 s | 3.28 s |
| After | **0.73 s** | 3.08 s |

## What changed

- **CSS inlined in the HTML** (`experimental.inlineCss`): no render-blocking stylesheet request. First paint halves on real Slow 4G.
- **No layout jump on first open**: a 1-line script in `<head>` decides "first open vs returning" before paint, the server HTML now
  carries the right `lang` for the default language (Gujarati line-heights were applied to English text and then removed), and the
  welcome line is always on screen instead of appearing when the voice check finishes. CLS 0.051 → 0.001.
- **8 planned-language font families removed** from the first load (only Manrope + Noto Sans Gujarati 500/700 remain).
- **Welcome audio fetched in advance** in live mode, so the first tap on Listen plays at once.
- **Dev panel and celebration load after the page** (`next/dynamic`, `src/components/LazyExtras.tsx`).
- **Accessibility 100**: RUKO's small "Stop" label had 4.1:1 contrast (now darker red, ≥ 4.5:1), and its accessible name now starts with the visible words "RUKO Stop".
- Images: the only `<img>` (maker photo) is lazy-loaded with fixed size; all scenes are inline SVG.

## Not reached (honest)

- **Target "interactive ≤ 1.8 s on Slow 4G" is NOT met** (3.1 s applied, 3.7 s Lighthouse). The page shows in 0.7 s but needs ≈ 300 KB of
  JavaScript (≈ 110 KB is React + Next itself) before buttons respond. The next big win is shipping only the chosen language's text
  (today every Gujarati and English string is in the first bundle, ≈ 50 KB compressed), then splitting the Talk engine out of Home.
- **Performance ≥ 90 is borderline** (88–91 across runs).
- The companion suite's own speed check (C8, < 2.5 s, different preset) is also borderline: 2.56–2.71 s.
