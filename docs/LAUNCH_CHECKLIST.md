# Launch checklist

Status as of 29 Nov 2026. **PASS** means it was checked by running something, and the line says what.
**YOU** means it needs your account, money or a decision, so I could not do it.

Run the automated part any time:

```
npm run build && npm start            # in one Terminal
npm run check:launch                  # in another (checks http://localhost:3000)
npm run check:launch -- https://YOUR-APP.vercel.app --live   # after deploying
```

## 1. Build and tests

| Item | Status | Evidence |
| --- | --- | --- |
| `next build` clean | PASS | Build OK, both preview and strict (production) builds |
| Type check and lint clean | PASS | `npx tsc --noEmit`, `npx eslint .`: no errors |
| All unit tests green | PASS | `npm test`: see the latest report in the thread |
| All browser journeys green (local) | PASS | voice, journeys, family, M4, companion, live-keys, launch (scripts in `scripts/e2e/`) |
| Browser journeys green against the live URL | YOU, then me | Needs the deploy. I run them after you say go |
| No key in `.next/static` | PASS | `npm run check:bundle` with a planted canary key; scanner also proven to catch a planted leak |
| No key-shaped strings in Git | PASS | `npm run check:secrets` and the pre-commit hook |

## 2. Settings on Vercel (Project → Settings → Environment Variables, tick Production **and** Preview)

| Variable | Value | Status |
| --- | --- | --- |
| `SARVAM_API_KEY` | your key | YOU |
| `VOICE_MODE` | `live` | YOU |
| `SARVAM_DAILY_CHAR_BUDGET` | e.g. `200000` (≈ ₹400/day max on v4-flash) | YOU |
| `SARVAM_DAILY_STT_BUDGET` | e.g. `3000` | YOU |
| `RATE_LIMIT_PER_MINUTE` | `30` | YOU (default is fine) |
| `NEXT_PUBLIC_CONTENT_GATE` | `preview` (default since 30 Nov 2026: opens in Gujarati with DRAFT labels) or `strict` (English until reviewed) | **YOU decide**: see "Gujarati review" below |
| `SARVAM_TTS_DICT_ID` | from the probe (`--create-dict`) | optional |

Also set a monthly spend limit in the Sarvam dashboard. The server budget is per instance, so it is a safety net, not a hard cap.

## 3. Security and privacy

| Item | Status | Evidence |
| --- | --- | --- |
| Content-Security-Policy: self only; Sarvam reached only by the server | PASS | `check:launch`: `default-src 'self'`, `connect-src 'self' blob:`, no third-party host, `frame-ancestors 'none'` |
| HSTS | PASS | `max-age=63072000; includeSubDomains` (no preload: that is a domain decision) |
| X-Content-Type-Options, Referrer-Policy, X-Frame-Options | PASS | `nosniff`, `strict-origin-when-cross-origin`, `DENY` |
| Permissions-Policy: microphone only on self | PASS | `microphone=(self), camera=(), geolocation=(), payment=()…` |
| `/api/health` hidden in production | PASS | 404 without `?dev=1` |
| No ads, no trackers, no analytics | PASS | CSP blocks every third-party script; no analytics code |
| Server logs: no transcripts, audio, text or IPs | PASS | `src/server/monitor.ts` keeps only codes/numbers (unit-tested); journey S3 greps the server log |
| Uptime check | PASS (script) / YOU (schedule) | `scripts/uptime-check.mjs`; GitHub Action `.github/workflows/uptime.yml` runs every 30 min once you set the repo variable `SAMJHO_URL` |

## 4. App shell

| Item | Status | Evidence |
| --- | --- | --- |
| Theme colour | PASS | `<meta name="theme-color" content="#10243A">` |
| Favicon, app icons, apple touch icon | PASS | all served as PNG/ICO (`check:launch`) |
| PWA manifest | PASS | name, `start_url: /`, standalone, theme colour, 192/512/maskable icons |

## 5. Graceful degradation (forced in tests)

| Failure | What people see | Evidence |
| --- | --- | --- |
| Sarvam down (5xx twice) | "Voice is resting for a little while. Everything still works as text. Lessons you already heard still play." Cached lesson audio keeps playing | journey F1–F3 |
| Key rejected (401/403) | Same calm message; no provider text | live-keys P2 |
| Daily budget used up | Same calm message; server answers `budget_exhausted`, makes no Sarvam call | journey F4–F5 |
| Offline | "No internet. Your saved lessons still work." | companion suite |
| Mic denied | Clear guidance, typing works | voice E3 |

## 6. Gujarati review (Part 2)

| Item | Status |
| --- | --- |
| Every Gujarati string and lesson exported to `docs/REVIEW_SHEET.csv` | PASS (1,100+ rows) |
| Import with a diff before applying | PASS (`npm run review:import -- file.csv`, then `--apply`) |
| Only reviewed Gujarati appears in production | PASS (strict build test G1–G4) |
| Native-speaker and banking review done | **YOU**: 0 rows reviewed today |

With `NEXT_PUBLIC_CONTENT_GATE=strict` and no reviews, **the live site opens in English** and does not offer Gujarati text
(the Gujarati *voice* button on /demo still plays). Gujarati appears automatically once reviewers approve the app text and at least one lesson.

## 7. Deploy

Prepared, **not run**. See [DEPLOY.md](DEPLOY.md) for the exact commands. I wait for your go-ahead.

## Added 29 Nov 2026 (night)

- [ ] Fill `src/content/maker.json` (name, why you built this, contact email) and add a photo at the path you give in `photo` (About page shows placeholders until then).
- [ ] Set `resultsBy` in the `samjho-evidence` block of docs/USER_TEST_RESULTS.md, then `npm run evidence:sync` (/demo shows "results to follow" until then).
- [ ] Gujarati reviewers: the core path (ui, companion, learning, conversation, talk, safety, safety.followup, elder + the OTP pack) must be approved for strict mode to show Gujarati.
- [ ] Run [DEVICE_TEST.md](DEVICE_TEST.md) on at least 3 real phones.
