# Samjho project log

## 2026-12-22: Sprint 1, fix the core

- Message mode (`src/engine/notice.ts`): an ordinary bank notice that asks for nothing is no longer a warning. 60 new test messages.
- New fourth verdict NOT SURE; the evaluation now counts recognised / unsure / missed separately.
- In a spoken lesson, the person's own question is answered (or honestly not) and never graded; an emergency goes to the safety steps.
- Privacy page, its audio and the trust strip now say what goes to Sarvam and Anthropic. New Gujarati is a draft, not reviewed.
- GitHub runs `npm run verify` on every push.
- Not done: live AI and real voice were not run; the typed lesson box still grades everything as an answer.

## 2026-11-30: 9 more languages (machine translated, draft)

- Owner chose: the 9 languages that also have Sarvam voice, translated live by Sarvam (one-time cost accepted).
- Any language is a bundle over the English text (English fills gaps). The server translates each line once
  (`/api/i18n/<lang>`), keeps it in memory, lets the CDN cache complete parts for a year; the phone keeps them too.
- `scripts/freeze-translations.mjs <url>` writes them into `src/i18n/extra/frozen.json` so later deploys pay nothing.
- What people type or say in those languages is redacted, translated to English, and judged by the English rules.
- Shown only when the site has a key; each labelled "Machine translated". Not reviewed; not advertised as tested.
- Tests: languages.mjs 19/19 (fake Sarvam), route unit tests, all earlier suites re-run (only C8 speed, already failing).

## 2026-11-29 (night): 10/10 elder UX + grading and safety hardening

- One-row header (logo · language · menu, 56 px at 360 px); trust strip and mode chip moved into the menu and the Home footer.
- First open: big "Listen" button + giant mic on Home (no forced onboarding; setup is optional). Welcome audio prefetched.
- Comfort settings on one card, also by voice ("ધીમે બોલો", "धीरे बोलो", "મોટા અક્ષર" …): speech speed (Slow is the default), text size
  Large/XL/Huge, bright-light mode, sounds; tap the reply bubble to stop/replay; "Where am I?" next to RUKO (Home / Repeat / Call family via tel:);
  Undo that stays until pressed; mic start/stop sound (+ vibration where supported); 2.5 s pause before recording stops.
- Layered teach-back grader (`src/engine/grader.ts`): negation, contradiction, unsafe-answer veto, one yes/no follow-up when unsure,
  optional server LLM (off) that can only trigger a follow-up. 780 synthetic answers: 0 unsafe passes (old grader: 146).
- Safety check: unknown is never "safe", universal red flags ⇒ at least Caution, golden rules + 1930 + cybercrime.gov.in always,
  LLM can only raise the level, on-screen "What if it misses a scam?". 80 synthetic scripts: 0 scams rated safe.
- Phrase backup (6 words, AES-GCM, on device) + restore; About page reads `src/content/maker.json`; DEVICE_TEST.md.
- /demo evidence reads only the `samjho-evidence` block in docs/USER_TEST_RESULTS.md (unit test keeps them in sync); empty = "Testing in progress".
- Speed: CSS inlined, no layout jump (CLS 0.001), Accessibility 100. Interactive on Slow 4G still 3.1 s (target 1.8 s not met).

## 2026-11-29 (evening): Full product build

See `PROJECT_STATUS.md` for the feature-by-feature status table.

**Completed work**
- Learning engine: content schema (`src/content/schema.ts`), five concept packs in Gujarati and
  English (`src/content/packs/`), deterministic rubric evaluator (`src/engine/evaluate.ts`), full lesson
  screen with explanation ladder, "explain differently", teach-back by voice or text, feedback,
  targeted re-explanation, and a new question after a miss.
- Learning memory v2 (`src/lib/progress.ts`) with automatic v1 migration; spaced repetition
  1/3/7/21 days; failed recall steps back and schedules tomorrow. Revision screen with recall questions.
- Labelled developer test mode for simulated dates (`src/lib/clock.ts`).
- Scam-safety engine (`src/engine/safety.ts`) and new Check screen with voice/text input, examples,
  clarifying questions, safe steps, reporting links, and a reusable RUKO button.
- Family Voice (IndexedDB, consent required, play/replace/delete, retention toggle) and opt-in family
  learning report (copy/share only when tapped, revocable).
- Multilingual registry for 11 languages with separate STT, TTS and content-ready flags; only Gujarati
  and English are offered. Noto Sans fonts for all planned scripts.
- Design refresh: new palette, Manrope, bento home, illustrations, status pills, skip link.
- Talk screen: typed-question fallback, RUKO, and recordings that hit the 30 s limit are now kept.

**Commands run**
- `npm i @fontsource-variable/manrope @fontsource/noto-sans-{devanagari,bengali,tamil,telugu,kannada,gurmukhi,malayalam,oriya}`
- `npm test`, `npx tsc --noEmit`, `npx eslint src`, `npm run build`, headless Chrome journey scripts

**Tests passed**
- 197/197 unit tests; all six end-to-end journeys (live speech simulated); Family Voice flow with a fake
  microphone; no console errors; no sideways scrolling at 390/820/1366 px.

**Decisions made**
- Rubrics are deterministic keyword rules (reviewable data). AI can be added later behind
  `LanguageUnderstandingProvider` but never overrides safety rules.
- Parallel workstreams (content, safety, family) were built by separate agents with strict file
  ownership, then integrated and tested together.

---

## 2026-11-29: Phase A redesign + Phase B Gujarati voice engine

**Completed work: Phase A (redesign)**
- New design system in `globals.css`: navy/teal/ivory/saffron palette, Inter + Noto Sans Gujarati
  (bundled locally, so no internet is needed for fonts), Lucide icons, 16–22px rounded corners,
  soft shadows, strong saffron focus rings, reduced-motion support.
- New header: Samjho wordmark and logo, tagline, Demo/Live chip, custom language menu
  (keyboard accessible, not a browser dropdown), settings button.
- Home: navy hero with headline, large "Talk to Samjho" microphone action, Learn and Check as
  the two prominent cards, Revise and Family Voice as secondary cards, a progress card that
  shows only real saved data (currently "You haven't started a lesson yet"), and the trust card.
- New and redesigned screens: Talk (voice), Learn (concept grid), each concept (`/learn/otp` etc.),
  Check a Suspicious Situation (safety steps, 1930, cybercrime.gov.in, honest limits),
  Revise (1/3/7/21-day schedule, empty state), Family Voice (consent rules), Settings & privacy
  (language, voice mode, what is stored, "Delete all my data on this device").

**Completed work: Phase B (voice engine)**
- Checked Sarvam's official docs (29 Nov 2026): STT `POST /speech-to-text`, model `saaras:v4`,
  `language_code=gu-IN`; TTS `POST /text-to-speech`, model `bulbul:v4-flash`; header
  `api-subscription-key`. Gujarati TTS voices: `pooja_gu_conversational` (default here),
  `pooja_gu_customer`, `bhavik_gu_conversation`.
- Server routes (the key never leaves the server): `GET /api/speech/status`,
  `POST /api/speech/transcribe`, `POST /api/speech/synthesize`. Input validation, 20 s timeout,
  error codes only in logs (never transcripts or audio).
- Transcripts are redacted on the server: runs of 3+ digits (OTP/PIN/CVV/card numbers, including
  Gujarati digits) become "•••". 1930 is kept.
- Browser: real microphone recording (MediaRecorder, 30 s max), live sound-wave from the real
  mic/playback signal, states idle → listening → processing → speaking → error, editable transcript,
  "Get answer", Replay, and a Ruko/Stop button that cancels recording, network requests and audio.
- Answers come from deterministic keyword matching to the 5 concepts (no AI model yet), with a
  polite fallback when the topic isn't recognised.
- Demo mode (no key): sample questions labelled "not real speech recognition" and answers labelled
  "no audio was generated".

**Files created**
- `src/components/AppHeader.tsx`, `Logo.tsx`, `LanguageSwitcher.tsx`, `ui/ModeChip.tsx`,
  `ui/ScreenHeader.tsx`, `ui/Waveform.tsx`
- `src/components/screens/`: Home, Voice, Learn, Concept, Check, Revise, Family, Settings
- `src/app/talk/page.tsx`, `src/app/settings/page.tsx`, `src/app/learn/[concept]/page.tsx`
- `src/app/api/speech/{status,transcribe,synthesize}/route.ts`
- `src/server/speech/{config,sarvam,validate,respond}.ts` (+ tests)
- `src/providers/browser/{httpSpeech,keywordUnderstanding}.ts`
- `src/hooks/{useRecorder,useAudioPlayback,useProgress}.ts`
- `src/lib/{audioPlayer,intent,redact,progress,speechErrors}.ts` (+ tests)
- `src/content/concepts.ts`, `.env.example`

**Files modified**
- `src/app/layout.tsx`, `src/app/globals.css`, all existing page files, `src/i18n/ui.ts`,
  `src/lib/settings.ts` (demo/live is now detected from the server, not stored),
  `src/components/SettingsProvider.tsx`, `src/components/DemoBanner.tsx`, `src/providers/types.ts`,
  `package.json` (lucide-react, fonts, server-only), `.gitignore` (allows `.env.example`),
  `vitest.config.ts` → `vitest.config.mts`

**Files removed**
- `src/components/{ActionButton,ComingSoon,HomeScreen,LanguageSelector}.tsx` (replaced)

**Commands run** (in Claude's workspace)
- `npm i lucide-react @fontsource-variable/inter @fontsource/noto-sans-gujarati server-only`
- `npm test`, `npm run lint`, `npx tsc --noEmit`, `npm run build`
- Headless Chrome checks of every route at 390px and 1280px, in Gujarati and English

**Tests passed**
- 49 of 49 unit tests: settings, progress, redaction, topic detection, request validation,
  Sarvam request format (model, language, speaker, key header), empty transcript, auth (401/403),
  rate limit (429), timeout, network failure, missing audio from TTS.
- Lint clean, type check clean, production build succeeds.
- Browser checks: all 8 routes load with no console errors and no horizontal scrolling;
  language menu works and survives reload; demo sample → answer works.
- Voice flow in Chrome with a fake microphone: listening state while recording; Ruko cancels
  recording; mic permission denied and no-mic errors show the right messages; with simulated
  server responses, the transcript (redacted) and answer appear, "speaking" shows only while audio
  really plays, Ruko stops playback, Replay plays again, and the state returns to idle at the end.

**Not yet tested (needs your Sarvam key on your Mac)**
- Real Gujarati transcription and real Gujarati speech quality. Claude's workspace cannot reach
  api.sarvam.ai, so live calls returned the "network" error (which confirmed that error path).
- Safari/iPhone recording format, and a screen reader pass.

**Decisions made**
- Keyword rules (not an AI model) choose the answer: predictable and safe. An AI provider can be
  added later behind `LanguageUnderstandingProvider`.
- TTS speaks the exact text shown on screen, at pace 0.9 for older listeners, as MP3.
- Hindi/Marathi stay hidden until content is written and reviewed.

**Bugs / gaps remaining**
- All Gujarati text (UI and answers) needs native-speaker and banking review.
- The voice answer only covers the 5 concepts; anything else gets the fallback.
- Microphone needs localhost or https (phones on the local network IP won't get a mic).

**Next step**
- Add your Sarvam key to `.env.local`, then run the Phase B success test: select Gujarati, tap the
  mic, ask "OTP એટલે શું?", check the transcript, hear the answer, try Ruko and Replay.

---

## 2026-11-29: Phase 1 started, product foundation

**Completed work**
- Set up a Next.js 16 + React 19 + TypeScript app (App Router, `src/` folder, ESLint).
- Home screen with the four main actions: Learn Banking, Check a Suspicious Situation,
  Revise What I Learned, Family Voice (marked optional).
- Language selector (Gujarati and English). Hindi and Marathi are registered but hidden
  until their content is written, reviewed and tested.
- The language choice is saved on the device (localStorage) and survives reopening the app.
- An always-visible demo-mode banner, plus a notice that Gujarati text awaits native review.
- Placeholder "coming soon" screens for the four actions.
- Typed interfaces for `SpeechInputProvider`, `SpeechOutputProvider` and
  `LanguageUnderstandingProvider` (no implementations yet).
- Large text (20px base), large tap targets (96px action cards), visible keyboard focus.

**Files changed**
- `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`
- `src/app/{learn,check,revise,family}/page.tsx` (new placeholders)
- `src/components/` (new): `SettingsProvider`, `HomeScreen`, `ActionButton`,
  `LanguageSelector`, `DemoBanner`, `ComingSoon`
- `src/i18n/languages.ts`, `src/i18n/ui.ts` (new)
- `src/lib/settings.ts`, `src/lib/settings.test.ts` (new)
- `src/providers/types.ts` (new)
- `package.json`, `vitest.config.ts`, `README.md`, `.gitignore`

**Commands run** (by Claude, in its own workspace, not yet on your Mac)
- `npx create-next-app@latest samjho --ts --eslint --app --src-dir --no-tailwind`
- `npm i -D vitest @types/node@^22`
- `npm test`, `npm run lint`, `npm run build`

**Tests passed**
- 7 of 7 settings tests (defaults, save/load, corrupted data, hidden languages,
  live mode can't be forced on, broken storage).
- Lint clean. Production build succeeds.

**Decisions made**
- Stack: Next.js + TypeScript web app (to become an installable PWA). Server routes will
  hold API keys later, so keys never reach the phone.
- No Tailwind: plain CSS keeps things simpler to learn.
- Settings are local-only. Live mode stays off until real server-side providers exist.

**Bugs / gaps remaining**
- Gujarati UI labels are a first draft and need native-speaker review.
- Not yet checked on a real phone or with a screen reader.
- Not yet on GitHub (GitHub account not connected).

**Next step**
- Run it on your Mac (`npm install`, then `npm run dev`), then connect GitHub.
- Then Phase 2: the Gujarati OTP learning journey in demo mode.

---

## 2026-11-29: Phase 0, project started

**Completed work**
- Confirmed there was no existing Samjho code. Starting fresh.
- Created the `samjho` folder on the Desktop.

**Files changed**
- `README.md` (new): what Samjho is and the safety promises.
- `PROJECT_LOG.md` (new): this log.
- `.gitignore` (new): keeps secrets (`.env` files) and build output out of Git.

**Commands run**
- None on your Mac yet.

**Tests passed**
- None yet (no code).

**Decisions made**
- Start from an empty folder on the Desktop.

**Decisions pending**
- Tech stack (recommendation: Next.js + TypeScript web app, installable on phones as a PWA).

**Bugs remaining**
- None yet.

**Next step**
- Approve the stack, check Node.js is installed, then scaffold the app.


## 29 Nov 2026: Milestone 4 and the warm daily companion

- M4 committed: offline app, progress backup, family summary link, UI fixes, user test plan.
- Warm companion: warm token layer + contrast test, hand-drawn SVG scenes, 3-screen onboarding,
  greeting by name, Today's Talk player, Scam of the week pack (5 stories), tulsi progress (no streaks),
  promise card, trust strip, privacy (with audio) and About pages, sources for every tip, mic state,
  delete everything with spoken confirmation, safety read-back + navy shift, warmer RUKO copy,
  opt-in reminders via periodic background sync, celebration, family share + one-time voice note,
  welcome back, offline / error / not-found states.
- Tests: 562 unit, 132 browser checks across 5 scripts, 24 screenshots in `docs/screens/`.
- Open: maker name/photo/contact email for About; native Gujarati review; real-device reminder test.

## 29 Nov 2026 — Launch, real-user proof, judge demo

- Security headers (CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy mic=self), privacy-safe JSON logs, `/api/ping` + uptime workflow.
- Voice "resting" circuit breaker + banner; new `budget_exhausted` error; forced-failure tests.
- Review pipeline: `docs/REVIEW_SHEET.csv` export, import with diff, ledger, strict/preview content gate, "Reviewed by native speakers" only when true.
- `?study=1` researcher mode (on-device, CSV export), `/my-learning` metrics, `/demo` with QR and 3 paths.
- Docs: LAUNCH_CHECKLIST, DEPLOY, USER_TEST_KIT, USER_TEST_RESULTS, DEMO_SCRIPT, PITCH, JUDGE_FAQ; README rewritten.
- Tests: 631 unit; browser launch 31/31, QA sweep 69 combos clean. Not deployed or pushed.
