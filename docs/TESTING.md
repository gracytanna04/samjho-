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

**AI layer and urgent words** (22 Dec 2026): `npm run build && npm run e2e:ai` starts the app twice (with a stand-in AI, and with no key) and
checks the four outcomes, questions and emergencies typed into Check, Talk and a lesson, a screenshot with a follow-up, AI down, AI slow,
and that a one-time code never reaches the AI. 36 of 36 checks passed.

## 3. What is simulated (not proven yet)

| Area | How it was tested | Not yet proven |
|---|---|---|
| Sarvam speech (STT/TTS) | Browser intercepts `/api/speech/*` with canned audio/text | Real Gujarati recognition, voice quality, latency (see `LIVE_VOICE_TEST.md`) |
| End-of-speech detection | Synthetic audio levels | A real room, a real elder's voice |
| AI layer | Unit tests against the real SDK with a local stand-in server, and `npm run e2e:ai` | Real model quality, speed and cost: `npm run eval:live` ([AI_MEASUREMENT.md](AI_MEASUREMENT.md)) |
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

## Elder UX, grader and safety hardening (29 Nov 2026, night)

| What | How | Result | Real or simulated |
| --- | --- | --- | --- |
| Unit tests | `npx vitest run` | 688 passed, 3 skipped | real code, no network |
| Layered grader | `WRITE_REPORTS=1 npx vitest run src/engine/grader.test.ts` → [GRADER_REPORT.md](GRADER_REPORT.md) | 780 answers, 0 unsafe passes, recall 93.5% (tuning set: written alongside the rules) | **synthetic answers we wrote** |
| Safety check | `WRITE_REPORTS=1 npx vitest run src/engine/safetySet.test.ts` → [SAFETY_REPORT.md](SAFETY_REPORT.md) | 80 scripts, 0 scams rated safe or low, 0 false alarms (tuning set: written alongside the rules; no held-out result yet) | **synthetic scripts we wrote** |
| Elder UX at 360×640 | `node scripts/e2e/elder.mjs` (preview build, port 3101) | 34/34: header ≤ 56 px on 7 pages at Large and Huge, first open Listen + mic above the fold, comfort settings, Where am I?, Undo after 12 s, golden rules, /demo honesty | headless Chrome, Sarvam simulated |
| Journeys, voice, family, m4, companion, live-keys, launch, qa, live-smoke | `scripts/e2e/*.mjs` | 29/29, 34/34, 6/6, 20/20, 44/45, 25/25, 31/31, 69 combos 0 issues, 9/9 | headless Chrome, Sarvam simulated |
| Speed | Lighthouse + applied Slow 4G → [PERFORMANCE.md](PERFORMANCE.md) | first paint 0.73 s; interactive 3.1 s (target 1.8 s not met) | lab, same machine |
| Real phones | [DEVICE_TEST.md](DEVICE_TEST.md) | not run yet | — |

Machine-translated languages: `scripts/e2e/languages.mjs` 19/19 at 360×640, against a FAKE Sarvam that
marks text instead of translating it (proves plumbing, switching, caching, the English safety pivot, Tamil
voice, failure fallback; says nothing about translation quality). Route unit tests: `src/app/api/i18n/route.test.ts`.

The one failing browser check is C8 (Home interactive < 2.5 s: 2.56–2.71 s).

## Round 2: preview languages, "read nothing", budget phone, consistency (30 Nov 2026)

All run against our real production build with a **fake Sarvam** (`scripts/e2e/mock-sarvam.mjs`). None of this proves the real voice or real translation.

| What | Command (from the folder that has puppeteer) | Result today |
| --- | --- | --- |
| Preview languages: menu groups, spoken note, frozen-only serving, safety fallback "English / Hindi", Sarvam never called by visitors | `scripts/e2e/languages.mjs` | 21/21 |
| "Read nothing": ≤ 25 words above the fold, speaker on every block over 6 words, result readable from icon + colour + one word (gu, en) | `scripts/e2e/readnothing.mjs` | 30/30 |
| Budget phone: Android Go agent, 4× CPU, Slow 4G, mic blocked, PWA + offline lesson, storage full, gu/hi/ta at Huge text on 14 screens | `scripts/e2e/budget.mjs` | 20/20 |
| Consistency: never two primary buttons, same icons, red only for danger, empty/error/offline states with one action | `scripts/e2e/consistency.mjs` | 9/9 |
| Lighthouse mobile on 5 screens | `lighthouse <url> --preset=mobile` (see PERFORMANCE.md) | Accessibility 100, Performance 91–96 |

**Hindi and Tamil text in the budget test is pseudo-localised**: the fake Sarvam's `script` mode returns real Devanagari or
Tamil letters at a realistic length, not real words. To reproduce: `POST /__mock/translate-flaw {"flaw":"script"}`, run
`freeze-translations.mjs` against the build with the admin token, rebuild, run `budget.mjs`. **Then restore
`frozen.json`, `locked.json` and `safety-candidates.json` to `{}` before committing** (never commit test translations).

Manual only (can't be emulated): audio after the screen locks, a real install prompt, a real microphone. See `DEVICE_TEST.md`.

## Audit fixes (30 Nov 2026)

The 30 Nov jury-style audit found that the safety check and the grader failed simple adversarial inputs. Fixes and their
regression tests: `src/engine/safetyAudit.test.ts`, `src/engine/graderAudit.test.ts`, the Task 2 cases at the end of
`src/engine/conversation.test.ts`, and the Task 7 cases at the end of `src/lib/redact.test.ts`.

| What | How | Result | Real or simulated |
| --- | --- | --- | --- |
| Ordinary sentences (false alarms) | `src/engine/safetyAudit.test.ts` on `datasets/benign-regression.json` | 189 sentences: 0 high risk, 0 suspicious | **tuning set** (written by Claude with the fix) |
| Grader | `WRITE_REPORTS=1 npx vitest run src/engine/grader.test.ts` | 780 answers, 0 unsafe passes, recall 92.9% | **tuning set** |
| Safety check | `WRITE_REPORTS=1 npx vitest run src/engine/safetySet.test.ts` | 59/60 scams at least suspicious, 0 rated normal | **tuning set** |
| Held-out sets | `npm run eval:heldout` | **not run: no outsider-written cases yet** | — |

Before/after outputs for every audit acceptance input: `scripts/audit/*.probe.ts`
(`PROBE_OUT=out.txt npx vitest run --config scripts/audit/vitest.audit.mts scripts/audit/probe-safety.probe.ts`).
