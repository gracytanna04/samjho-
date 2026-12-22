# Performance (Part 5)

## Round 2 update (30 Nov 2026, same sandbox, same caveats)

Lighthouse 12.8.2 mobile preset, 3 runs per screen, local production build (Gujarati, simulated voice):

| Screen | Performance (3 runs) | Accessibility | LCP range | Blocking time range |
| --- | --- | --- | --- | --- |
| Home `/` | 94, 91, 95 | **100** | 2.8–3.0 s | 105–212 ms |
| Check `/check` | 95, 92, 92 | **100** | 2.3–2.9 s | 143–258 ms |
| RUKO `/ruko` | 96, 92, 94 | **100** | 2.3–2.8 s | 169–201 ms |
| Learn `/learn` | 94, 93, 93 | **100** | 2.5–3.0 s | 46–244 ms |
| Settings `/settings` | 92, 93, 95 (one earlier outlier: 59) | **100** (was 96: Odia `lang="od"` fixed to `or`) | 2.4–2.9 s | 167–237 ms |

Budget-phone emulation (`scripts/e2e/budget.mjs`: Android Go user agent, 360×640, 4× CPU, Slow 4G), Home usable in Gujarati:
**≈ 2.2 s** (2.1–2.6 s across runs). First-load JavaScript ≈ 300 KB → 286 KB (round 1 → round 2).
**The 1.5 s target is NOT met.** What's left is CPU time to parse and run the JavaScript (≈ 0.9 s at 4× throttle);
the next step is still shipping only the chosen language's strings.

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

## Samjho 2.0: voice and AI performance (Dec 2026)

What changed:
- **Streaming playback already existed:** speech is split at sentence ends and the next sentence's audio is fetched while the current one plays (`src/lib/audioPlayer.ts` `playQueue`).
- **Safety answers are now cacheable:** the spoken safety result is built only from fixed, reviewed lines (`spokenParts` in CheckScreen, `safetyPhrases` in `src/voice/fixedLines.ts`), so each line's audio is cached on the phone after first use and can be pre-generated with `npm run audio:pregenerate`. A test checks every chunk of a spoken result is a cacheable line.
- **AI calls kept small:** default model Claude Haiku 5.5 at low effort; the text hint is only asked once per check, with a 3 s cut-off; the rules answer appears at once and the AI can only add to it.
- **Measurement hooks:** `/api/health?dev=1` now reports per AI route: calls, failure rate, median and p90 latency, average tokens and estimated cost per call. The developer panel (`?dev=1`) already shows time to first audio and cached vs generated chunks per turn.

Not measured yet: none of the AI or live-voice numbers above have been measured, because this environment has neither an Anthropic nor a Sarvam key. Time to first response for the rules-only check is immediate (it runs on the phone).
