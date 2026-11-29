# Testing Samjho

Everything below was run on 29 Nov 2026 on the production build (`next build` + `next start`).
Results are only claimed for what actually ran.

## 1. Unit tests (no browser, no network)

```bash
npm test            # vitest: 562 passed, 1 skipped (a live-Sarvam test that needs a real key)
npx tsc --noEmit    # types
npx eslint .        # lint
npm run build       # production build
```

Key suites: conversation engine, safety rules (63 cases), content packs, read-back, LLM hint
validation, VAD, audio cache keys, backup, family link, **companion** (learning days never reset,
reminders OFF by default, welcome back), **Today pick** (revision → lesson → story), **sources**
(every safety step, lesson and story has a source), **stories**, **promise string** (present on Home,
Settings and onboarding), **colour contrast** (every token pair, read from `globals.css`).

## 2. Browser journeys (headless Chrome)

Scripts live in `scripts/e2e/`. They need `puppeteer-core` and Chrome at `/usr/bin/google-chrome`:

```bash
npm i -D puppeteer-core     # once (not a runtime dependency)
npm run build
npx next start -p 3100                                   # demo server (no key)
SARVAM_API_KEY=dummy-test-key npx next start -p 3101     # "live" server: speech calls are intercepted in the browser
node scripts/e2e/journeys.mjs    # 29 checks: learn, revise, check, RUKO, language, a11y basics
node scripts/e2e/voice.mjs       # 34 checks: voice state machine, read-back + Fix, barge-in (simulated audio)
node scripts/e2e/family.mjs      # 6 checks: Family Voice consent, play, delete
node scripts/e2e/m4.mjs          # 20 checks: backup, family link, offline app, fonts per script
node scripts/e2e/companion.mjs   # 43 checks: onboarding → Today's Talk → celebration, welcome back,
                                 # navy safety → RUKO, story, delete everything, privacy/about,
                                 # offline banner, 200% text at 360 px, tap targets, Slow 4G timing
node scripts/e2e/screens.mjs     # 24 screenshots → docs/screens/
```

Last results: journeys 29/29, voice 34/34, family 6/6, M4 20/20, companion 43/43, no page errors.

## 3. What is simulated (not proven yet)

| Area | How it was tested | Not yet proven |
|---|---|---|
| Sarvam speech (STT/TTS) | Browser intercepts `/api/speech/*` with canned audio/text | Real Gujarati recognition, voice quality, latency (see `LIVE_VOICE_TEST.md`) |
| End-of-speech detection | Synthetic audio levels | A real room, a real elder's voice |
| LLM understanding | Off by default; bogus key returns `hint:null` quickly | Real model outputs |
| Daily reminders | Unit tests + headless shows the honest "blocked/not supported" note | A real installed PWA on Android Chrome showing a notification |
| Slow 4G timing | Chrome network + 4x CPU throttling against `localhost` | A real Moto-class phone over a real network/CDN |
| WhatsApp share | Button opens share sheet / `wa.me` link | Not opened in a real WhatsApp |
| Gujarati copy | Machine-checked for tone rules only | Native-speaker review (all Gujarati is DRAFT) |

## Keys, language matrix and provider safety (29 Nov 2026)

| Check | How | Real or simulated |
| --- | --- | --- |
| Config validation, demo fallback, no key in messages | `src/server/config.test.ts` | real code, fake env |
| Retry (429 / 5xx / timeout), error mapping, redaction before every call, v3 for ml/od, chunking, dict_id, keyterms | `src/server/speech/sarvam.test.ts`, `handlers.test.ts` | real code, mocked fetch |
| Visibility rule, Gujarati first, matrix fields | `src/config/languages.test.ts` | real |
| Browser code never imports server code; only config reads the key | `src/server/boundary.test.ts` + ESLint rule | real |
| Key-shaped strings in tracked/staged files | `scripts/check-secrets.test.ts`, `.githooks/pre-commit` | real |
| Key not in `.next/static` | `npm run build && SARVAM_API_KEY=… npm run check:bundle` | real build, canary key |
| Browser: live mode, provider down, key rejected, demo, health, logs | `scripts/e2e/live-keys.mjs` with `scripts/e2e/mock-sarvam.mjs` | our server real, **Sarvam simulated** |
| Real Sarvam quality per language | `npm run probe:languages` → `docs/LANGUAGE_REPORT.md` | **real, run on your machine** (not run yet) |

## Launch, study and demo (29 Nov 2026)

| Check | How | Real or simulated |
| --- | --- | --- |
| Security headers, manifest, ping, bundle, secrets, budget env | `npm run check:launch -- http://localhost:3102` | real build |
| Headers, voice resting (provider down, budget used up), content gate strict vs preview, study mode + CSV, My learning, /demo | `scripts/e2e/launch.mjs` | our server real, **Sarvam simulated** |
| Judge path on a real URL | `node scripts/e2e/live-smoke.mjs <url>` | run locally only so far |
| 360/1280 × gu/en × states (slow 4G, 200% text, mic denied, offline, provider down, a11y names) | `scripts/e2e/qa.mjs` | headless Chrome |
| Review import diff/apply | `npm run review:import -- docs/REVIEW_SHEET.csv [--apply]` | real (tested apply-then-revert) |
| Monitoring keeps no text | `src/server/monitor.test.ts` | real |
