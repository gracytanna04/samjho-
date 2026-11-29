# Samjho project log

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
