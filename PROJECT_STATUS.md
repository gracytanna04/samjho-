# Samjho project status

Last updated: 29 Nov 2026. Status words: **Not started · In progress · Implemented · Tested · Blocked**.
"Tested" means automated tests and/or scripted browser journeys were actually run. Anything needing
a real Sarvam key is marked **Blocked (needs key)** until it is tried on a real machine with a key.

## 9 more languages, machine translated (30 Nov 2026)

| Area | Feature | Status | Notes |
| --- | --- | --- | --- |
| Languages | hi, mr, bn, ta, te, kn, pa, ml, od via Sarvam `mayura:v1` on the server, labelled "Machine translated" | Tested (fake Sarvam) / Blocked (needs key) | languages.mjs 19/19; real translation never run; unreviewed |
| Languages | Typed/spoken text redacted → English → same English safety rules | Tested (fake Sarvam) | Tamil OTP request → High risk |
| Cost | Translated once: frozen file → server memory → CDN 1 year; daily budget 400k chars | Tested | route.test.ts; freeze script run against fake Sarvam |
| Cost | About 72k characters per language, 644k for all 9 (≈ ₹1,300, up to ₹2,000) | Estimate | counted from app text, not a real bill |

## Elder UX + hardening (29 Nov 2026, night)

| Area | Feature | Status | Notes |
| --- | --- | --- | --- |
| UI | One-row header ≤ 56 px, menu with trust strip + mode chip | Tested | elder.mjs at Large and Huge text |
| UI | First open: Listen + giant mic, skippable setup | Tested | elder.mjs, companion.mjs |
| Comfort | Speed (Slow default), text size, bright mode, sounds, by tap or voice | Tested | unit + elder.mjs; real phones not yet |
| Comfort | Where am I? (Home / Repeat / Call family via tel:), Undo without time limit | Tested | elder.mjs |
| Learning | Layered grader + follow-up question | Tested | synthetic set only; real elder answers not yet |
| Safety | Unknown ≠ safe, red-flag floor, golden rules, miss answer | Tested | synthetic set only |
| Trust | Phrase backup/restore, About from maker.json | Tested / Implemented | maker.json is empty: owner to fill |
| Evidence | /demo reads USER_TEST_RESULTS.md only | Tested | 0 sessions so far |
| Speed | Inline CSS, CLS 0.001, A11y 100 | Tested | interactive 3.1 s on Slow 4G (target 1.8 s not met) |

## Features

- Warm daily companion (see `docs/COMPANION.md`): onboarding, Today's Talk, Scam of the week, tulsi progress, promise, trust strip, sources, privacy/about, opt-in reminders, celebrations, welcome back, navy safety shift.

| Area | Feature | Status | Notes |
| --- | --- | --- | --- |
| UI | Design system (palette, Manrope + Noto Sans scripts, tokens, buttons, focus) | Tested | Screens checked at 390, 820, 1366 px; no sideways scrolling |
| UI | Bento home: hero + Talk to Samjho, Learn, Check, progress ring, Family, trust | Tested | Progress shows only saved data |
| UI | Custom language menu (keyboard: arrows, Enter, Escape) | Tested | |
| UI | Hand-made SVG illustrations (hero, 5 concepts, safety, family) | Implemented | Decorative, never animated |
| UI | Accessibility: 48px+ targets, skip link, aria-live, reduced motion | Implemented | Screen-reader pass with a real reader not yet done |
| Voice | Mic recording, real level waveform, 30 s auto-stop (audio kept) | Tested | Chrome with fake mic |
| Voice | Server STT route → Sarvam `saaras:v4`, `gu-IN` | Implemented / Blocked (needs key) | Request format unit-tested; sandbox can't reach Sarvam |
| Voice | Server TTS route → Sarvam `bulbul:v4-flash`, voice `pooja_gu_conversational` | Implemented / Blocked (needs key) | Request format unit-tested |
| Voice | Transcript edit, typed-question fallback, retry, replay, stop | Tested | Simulated server responses in browser |
| Voice | Errors: mic denied, no mic, empty audio, timeout, network, auth, rate limit | Tested | Unit + browser |
| Voice | Secret-number redaction (server and client) | Tested | Not perfect: hides runs of 3+ digits (except 1930) and 4+ digits said as words; keeps amounts after Rs/₹/rupees. Applies to the transcript only: the raw audio reaches Sarvam unredacted |
| Voice | Keyless demo mode, clearly labelled | Tested | |
| Learning | 5 concept packs (gu + en): ladder, alternatives, facts, myths, scenario, rubric, misconceptions, recall, safety notes | Tested | 92 pack tests; **native-speaker + banking review pending** |
| Learning | Explanation ladder + "Explain differently" | Tested | Journey 1 |
| Learning | Teach-back with deterministic rubric (voice or text) | Tested | Journey 1 |
| Learning | Adaptive: targeted re-explanation + new analogy + new question | Tested | Journey 1 |
| Memory | Progress v2 (status, levels seen, helpful style, attempts, misconceptions, schedule) | Tested | localStorage; v1 auto-migrated |
| Memory | Spaced repetition 1 → 3 → 7 → 21 days; fail → step back + tomorrow | Tested | Unit + Journey 4 |
| Memory | Developer test mode (simulated date) | Tested | Always shown with a striped banner |
| Safety | Deterministic situation analysis (13 signals + money lost) | Tested | 34 tests; no scores; KYC not auto-flagged |
| Safety | Clarifying questions, warning signs, why it matters, safe steps, 1930 / cybercrime.gov.in | Tested | Journey 3 |
| Safety | RUKO button (stops audio, recording, requests; shows guidance) | Tested | Talk + Check screens |
| Family | Family Voice: consent required, record, preview, save, play, replace, delete, retention toggle | Tested | IndexedDB, never leaves device |
| Family | Family learning report: opt-in, copy/share only on tap, revoke | Implemented | Unit-tested text builder |
| Privacy | Delete all my data (settings, progress, family, test clock) | Implemented | |
| Multilingual | Language registry with STT/TTS/content flags; 9 planned languages hidden | Tested | Shown honestly in Settings as "Planned" |
| Multilingual | Hindi, Marathi and Phase 3 content packs | Not started | Needs native writers and reviewers |
| AI | LLM-assisted teach-back / intent | Not started | Interface exists; deterministic rules are the fallback and source of truth |
| Notifications | Revision reminders | Not started | Needs permission + real scheduling |

## Environment variables

| Name | Required | Default |
| --- | --- | --- |
| `SARVAM_API_KEY` | For live voice | none (demo mode) |
| `SARVAM_STT_MODEL` | No | `saaras:v4` |
| `SARVAM_TTS_MODEL` | No | `bulbul:v4-flash` |
| `SARVAM_TTS_SPEAKER_GU` | No | `pooja_gu_conversational` |
| `SARVAM_TTS_SPEAKER_EN` | No | `sanchita_en_companion` |

## Tests (last run, 29 Nov 2026, launch prompt)

- Unit: `npm test`: 631 passed, 1 skipped (live-Sarvam only), 34 files.
- `npx tsc --noEmit`, `npx eslint .`, `npm run build`: clean.
- Browser (`scripts/e2e/`, see `docs/TESTING.md`): journeys 29/29, voice 34/34, family 6/6, M4 20/20,
  companion 43/43, live-keys 25/25, launch 31/31, live-smoke 9/9 (local), QA sweep 69 combos 0 issues.
- `npm run check:launch`: 21/22 (only missing item: `SARVAM_DAILY_CHAR_BUDGET` in your env).
- Home interactive on throttled Slow 4G + 4x CPU (localhost): ~2.46 s (target < 2.5 s, borderline).

## Known limitations

- Real Sarvam speech has not been heard yet (no key in the build environment).
- Keyword rubrics can miss unusual phrasing or be fooled by negation. They were tuned on the
  example answers; real user testing will surface gaps.
- All Gujarati text is an unreviewed draft. With `NEXT_PUBLIC_CONTENT_GATE=strict` (production default) the site shows English until strings are native_reviewed (safety: banking_reviewed) via `npm run review:import`.
- ~~At 360 px the header wraps to 3 rows (~175 px).~~ Out of date: re-measured on 30 Nov 2026 (production build, headless Chromium, 360×640, Gujarati and English, normal/large/huge text, 7 pages): the header is one row, 56 px.
- Not deployed yet; commands in `docs/DEPLOY.md`.
- Microphone needs `localhost` or `https`.
- Progress is per-device (no account sync yet). The v2 format has `updatedAt` per concept so it can be
  merged into a server later.

## Next steps

1. Add `SARVAM_API_KEY`, run the live voice journey in Gujarati, and judge the voice quality.
2. Native Gujarati + banking review of `src/content/packs/*` and `src/i18n/*`.
3. Small user test with 3–5 older adults; log answers the rubric misjudged and add keywords.
4. Deploy to Vercel (https link for phones).
