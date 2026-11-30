# Samjho: Understand Before You Trust

**A voice-first app that teaches elders in India how digital banking works, and what to do when a call or message feels like a scam.

**Live: [samjho-khaki.vercel.app](https://samjho-khaki.vercel.app)**. For judges: open **[`/demo`](https://samjho-khaki.vercel.app/demo)** for a QR code and three guided 1-minute paths.

**Where it stands (30 Nov 2026), plainly:**

| Done and tested | Not proven yet |
| --- | --- |
| Gujarati-first lessons, teach-back with spaced recall, scam check, RUKO on every screen | Live voice on a real phone (all voice tests so far used a simulated Sarvam) |
| 870+ automated tests; 0 of 189 everyday sentences flagged as a scam | Any session with real elders (0 so far) |
| Safety decided by fixed, readable rules (by design, see below) | Native and banking review of the Gujarati (15 of 1,320 lines reviewed) |

**Design choice: rules, not an AI, decide what is safe.** Talk, grading and the scam check follow fixed rules the team wrote and
tested. That means Samjho never makes up advice, but it also only understands what its rules cover: off-topic questions get
"I only know these topics", and an unusual scam may get "not sure, treat it as risky". An optional model (off by default) can
only *raise* a warning or ask a follow-up, never lower one.

## The problem

India moved its money onto phones faster than it taught people how phone money works. In 2024, Indians filed
**22.68 lakh cybercrime complaints and lost about ₹22,845 crore**, a 206% jump in losses over 2023
(Ministry of Home Affairs, reply in Parliament, July 2025; reported by [Scroll](https://scroll.in/latest/1084796/scroll_in)
and [YourStory](https://yourstory.com/2025/07/citizens-lost-over-rs-22845-cr-to-cyber-criminals-in-2024)).

The scams themselves are simple: "I'm calling from your bank, tell me the OTP", "Your KYC expires today, click this link",
"Scan this QR to receive money". They work because of a knowledge gap, not a technology gap:

- **Who gets hurt:** grandparents who got their first smartphone late, and workers who are paid by UPI but were never told
  that a PIN is only for *sending* money.
- **Why existing help misses them:** most guidance is written, in English, and assumes you can read it calmly. A scam call
  is spoken, urgent, and often in your own language.
- **What they need in the moment:** someone patient who speaks their language, explains without making them feel foolish,
  and says clearly what to do *right now*.

## Our answer

Samjho ("understand") is that patient someone, in an app. You **talk** to it in your language instead of reading.
It **teaches** how OTPs, UPI PINs and KYC actually work, **checks** that you understood, and when a call feels wrong,
**stops you** with one clear word and three calm steps. Nothing to read, no account, nothing stored about you.

## What it does

- **Ask out loud.** Press one big button and ask "OTP એટલે શું?". Samjho explains it aloud in simple words.
- **Teach-back.** It asks you to explain the idea in your own words, then checks again after 1, 3, 7 and 21 days.
- **Check a call or message.** Describe what happened. You get one clear word (STOP / CAREFUL / UNSURE / NORMAL),
  an icon and a colour, plus calm steps: hang up, never share the OTP, call your bank yourself, or 1930.
  Risk is decided by fixed rules, never by an AI guess. The rules are tested on sets the team wrote; there is no outside test yet
  ([SAFETY_REPORT](docs/SAFETY_REPORT.md)).
- **RUKO (stop).** A red button on every screen stops the audio and shows what to do right now.
- **Family Voice.** A family member can record an encouraging message in their own voice. Real recordings only, never voice cloning.
- **Works on cheap phones.** Large text up to "Huge", installs like an app, and saved lessons work offline.

| Home | Voice lesson | Safety check | RUKO | My learning | Judge demo |
| --- | --- | --- | --- | --- | --- |
| ![Home](docs/screens/launch/home-360-gu.png) | ![Talk](docs/screens/launch/talk-360-gu.png) | ![Check](docs/screens/launch/check-360-en.png) | ![RUKO](docs/screens/launch/ruko-360-gu.png) | ![My learning](docs/screens/launch/my-learning-360-en.png) | ![Demo](docs/screens/launch/demo-360-en.png) |

Screenshots at 360 px from the local build, with a **simulated voice server** (a local fake of Sarvam, `scripts/e2e/mock-sarvam.mjs`):
where a screenshot shows "Live voice", the voice was simulated, not the real Sarvam service. Gujarati text is a draft until reviewed.

## Languages: deep in one, ready for many

We built Samjho **Gujarati first** on purpose. A safety app that says the wrong thing is worse than no app, so we went deep
in one language before going wide: every Gujarati line is written directly in Gujarati (drafted by the team with Claude, not
machine-translated), and goes to native speakers and a banking reviewer for checking. Until they sign off, the app marks it *draft*.
As of 30 Nov 2026, 58 core lines were marked native-reviewed by one team member (`src/content/review-ledger.json`); 15 of
those still match the current text (`src/content/review-clearance.json`). No banking reviewer has signed off yet.

The other **9 Indian languages** (Hindi, Marathi, Bengali, Tamil, Telugu, Kannada, Punjabi, Malayalam, Odia) are switched on
with one translation run and appear in the menu under **"Preview languages (machine translated)"**. "Preview" is an honest label,
not a missing feature: they work, with voice, but no native speaker has checked them yet. So:

- **Safety lines are never machine-translated.** "Never share your OTP", 1930, the STOP verdict and the steps show in English
  until a named person who reads the language checks and locks each line (`docs/safety-lock/*.md`, then
  `node scripts/lock-safety.mjs <lang> --checked-by "Name"`). **As of 30 Nov 2026 no line is locked for any language, Hindi
  included** (`src/i18n/extra/locked.json` is empty), so in every preview language the safety lines show in English. The Hindi
  drafts in `docs/safety-lock/hi.md` were written by Claude and are not checked. Words like OTP, UPI, PIN, KYC and 1930 are never changed.
- **Each translation is checked by translating it back to English.** A line that loses a "never" or changes a number falls back to English.
- **A language graduates from preview** once a native speaker has checked its core lines (the same sheet as Gujarati: [docs/CORE_REVIEW.csv](docs/CORE_REVIEW.csv)).

**How to say it in one line:** "Built in Gujarati first (review in progress), with 9 more Indian languages in preview."

Voice comes from Sarvam (`bulbul`); Malayalam and Odia use `bulbul:v3`. Cost and the one-time translation run: [DEPLOY.md](docs/DEPLOY.md).

## Built with

Next.js 16 (App Router) · React 19 · TypeScript · Sarvam AI (speech-to-text, text-to-speech, translation; key kept on the server only) ·
Vitest + headless-Chrome test suites. No database, no accounts, no ads, no trackers.

## Quick start

**With Docker (one command, no keys, no `.env` needed):**

```
docker compose up --build    # then open http://localhost:3000
```

Without `SARVAM_API_KEY` the app starts in clearly labelled demo mode: voice is off, and lessons, the safety check
and RUKO all work by typing or tapping. To turn voice on, set `SARVAM_API_KEY` in your shell or in a `.env` file next to
`docker-compose.yml` (see `.env.example`).

**Without Docker:**

```
npm install
npm run dev          # http://localhost:3000, demo mode (no key needed, sample questions instead of speech)
```

For the real voice, put `SARVAM_API_KEY=...` in `.env.local` (never commit it) and restart. Details below and in [docs/DEPLOY.md](docs/DEPLOY.md).

## Status (30 Nov 2026)

- Built and tested: voice lessons with teach-back and spaced revision, the suspicious-call checker, RUKO, Family Voice,
  the daily companion, "My learning", researcher study mode, and the judge demo page.
- **Not yet done, and not claimed:** a run against the real Sarvam API (needs your key), native-speaker and banking review
  of the Gujarati text, and testing with real elders. Kits for all three are ready:
  [REAL_VOICE_15MIN](docs/REAL_VOICE_15MIN.md) · [CORE_REVIEW.csv](docs/CORE_REVIEW.csv) (60 core lines) · [USER_TEST_KIT](docs/USER_TEST_KIT.md)
  (guided `?study=1` session with spoken consent and a 5-face survey) · [WHO_TO_ASK](docs/WHO_TO_ASK.md).
- What users changed: [docs/CHANGED_BECAUSE_OF_USERS.md](docs/CHANGED_BECAUSE_OF_USERS.md) (empty until the first real session).
- UI checks: [HEURISTIC_REVIEW](docs/HEURISTIC_REVIEW.md) · Lighthouse mobile Accessibility 100 and Performance 91–96 on 5 core screens
  (local production build, simulated phone; see [PERFORMANCE](docs/PERFORMANCE.md)).
- Launch readiness: [docs/LAUNCH_CHECKLIST.md](docs/LAUNCH_CHECKLIST.md). Judges: [docs/JUDGE_FAQ.md](docs/JUDGE_FAQ.md) · [docs/PITCH.md](docs/PITCH.md).

## Privacy in short

- **Your raw recording is sent to Sarvam before it is transcribed.** It passes through our server to Sarvam; Samjho does not store it,
  and Sarvam's own data policy applies. Server logs hold only error codes and timings.
- Digits that look like an OTP, PIN, CVV or card number (also said as words, like "four eight two nine") are hidden in the
  **transcript, after** it comes back from Sarvam, before it is shown or used. The audio itself is not redacted, so the mic
  screens say: never say a code out loud.
- Progress, settings and "My learning" live only in your browser. Settings → "Delete everything" removes all of it.
- No accounts, no ads, no analytics, no third-party scripts (the Content-Security-Policy blocks them).
- Researcher mode (`?study=1`) records counts and timings on the device only: no audio, no words, no names.

## How it fits together

```mermaid
flowchart LR
  subgraph Phone["Phone browser"]
    UI["Screens: Today, Talk, Learn, Check, RUKO, My learning, /demo"]
    ENG["Deterministic engines: conversation, teach-back rubric, safety rules"]
    LS[("localStorage: progress, settings, metrics")]
    UI --> ENG --> LS
  end
  subgraph Server["Next.js server (Vercel)"]
    STT["/api/stt"]
    TTS["/api/tts"]
    CFG["config.ts: key, budgets, rate limits"]
    RED["Redaction: OTP / PIN / card digits"]
  end
  SARVAM[("Sarvam AI: Saaras STT, Bulbul TTS")]
  UI -- "audio (not stored)" --> STT
  UI -- "lesson text" --> TTS
  STT --> RED
  TTS --> RED
  RED -- "api-subscription-key (server only)" --> SARVAM
```

## Tests and how to run them

| What | Command | Notes |
| --- | --- | --- |
| Unit tests | `npm test` | 870+ tests: engines, safety rules, redaction, config, routes, review gate, metrics, study CSV |
| Held-out evaluation | `npm run eval:heldout` | sets written by outsiders, never used to tune rules; **empty until outsiders write them** ([datasets/heldout](datasets/heldout/README.md)) |
| Type check and lint | `npx tsc --noEmit` · `npm run lint` | |
| Key safety | `npm run check:secrets` · `npm run build && npm run check:bundle` | also runs as a pre-commit hook |
| Launch checklist (automated part) | `npm start` then `npm run check:launch` | headers, manifest, icons, health hidden, bundle |
| Browser journeys | `node scripts/e2e/<name>.mjs` | need Chrome + `puppeteer-core`; see [docs/TESTING.md](docs/TESTING.md). Voice journeys use a local fake Sarvam (`scripts/e2e/mock-sarvam.mjs`) and say so |
| Real Sarvam quality | `npm run probe:languages` | needs your key; writes docs/LANGUAGE_REPORT.md |
| Live site smoke test | `node scripts/e2e/live-smoke.mjs https://…` | after deploying |

## Run it on your computer

You need Node.js 20 or newer (`node -v` to check).

Run these in Terminal one at a time:

```
cd ~/Desktop/samjho
npm install
npm run dev
```

- `npm install` downloads the libraries listed in `package.json` (first time only).
- `npm run dev` starts the app at http://localhost:3000. Keep that window open.
- `npm test` (in a second Terminal window) runs the automated tests.

## Connect your Sarvam key

Without a key the app runs in a clearly labelled **demo mode** (sample questions, no real audio).

**On your computer**

1. Go to https://dashboard.sarvam.ai, sign in, open **API Keys** and create a key. Copy it.
2. In Terminal, inside the project folder: `cp .env.example .env.local`
3. Open `.env.local` in a text editor. Paste your key right after `SARVAM_API_KEY=` (no spaces, no quotes). Save.
4. Stop the app (Ctrl+C) and start it again: `npm run dev`. The key is read once at start-up, so a restart is needed.
5. Check it: open http://localhost:3000/api/health. You want `"keyPresent": true, "mode": "live", "ttsOk": true, "sttOk": true`.
   (This makes one tiny real call to Sarvam. It never shows your key.)
6. Optional, recommended: run the language probe, `npm run probe:languages`. It tests every Sarvam voice for real
   and writes `docs/LANGUAGE_REPORT.md`. It takes about 2 minutes and costs a few rupees.

If the key is missing or wrong, the terminal prints a plain message such as
`SARVAM_API_KEY is missing — add it to .env.local`, and people using the app see
"Voice is resting. You can type instead." They never see provider errors.

**On Vercel**

Project → **Settings → Environment Variables** → add `SARVAM_API_KEY` with your key, tick **Production** and
**Preview**, save, then **Redeploy** (variables only apply to new deployments).

**Keeping the key safe**

- The key lives only in `.env.local` (ignored by Git) or in Vercel's settings. It is read only in `src/server/config.ts`.
- `npm install` turns on a pre-commit check that blocks any commit containing something key-shaped
  (`npm run check:secrets` runs it by hand).
- After `npm run build`, `npm run check:bundle` proves the key is not in the browser files.
- Never put a key in a variable that starts with `NEXT_PUBLIC_`.
- If a key ever leaks, delete it in the Sarvam dashboard and make a new one.

The microphone only works on `http://localhost` or an `https://` address. Opening the
`http://10.x.x.x:3000` network address on your phone will show "no microphone found".

## Deploy (get a link you can open on a phone)

Samjho is deployed on Vercel at https://samjho-khaki.vercel.app, from the `main` branch. To deploy your
own copy (needs your accounts; no `vercel.json` is needed, Vercel detects Next.js):

1. Push this folder to a GitHub repo.
2. Go to vercel.com → **Add New → Project** → import the `samjho` repo. Keep the defaults.
3. Before the first deploy, open **Settings → Environment Variables** and add the
   checklist below for *Production* and *Preview*.
4. Press **Deploy**. You get an `https://…vercel.app` link. HTTPS matters: phone
   browsers only allow the microphone on HTTPS pages.
5. Open `/settings` on the link: the voice status must say **Live voice**.

### Environment variable checklist

| Variable | Required | Value | Notes |
| --- | --- | --- | --- |
| `SARVAM_API_KEY` | yes, for voice | your key | Server only. Without it the app runs in clearly labelled demo mode. |
| `SARVAM_STT_MODEL` | no | `saaras:v4` | Default shown. |
| `SARVAM_TTS_MODEL` | no | `bulbul:v4-flash` | Default shown. |
| `SARVAM_TTS_FALLBACK_MODEL` | no | `bulbul:v3` | Used for Malayalam and Odia. |
| `STT_PROVIDER` | no | `sarvam` | Only `sarvam` today (see docs/STT_PROVIDERS.md). |
| `VOICE_MODE` | no | unset | `demo` forces demo mode even with a key. |
| `SARVAM_TTS_DICT_ID` | no | unset | Pronunciation dictionary id (`p_xxxxxxxx`) from the probe. |
| `SARVAM_DAILY_CHAR_BUDGET` | no | `200000` | Max TTS characters per day per server instance. |
| `RATE_LIMIT_PER_MINUTE` | no | `30` | Per person, on /api/stt and /api/tts. |
| `SARVAM_TTS_SPEAKER_GU` | no | `pooja_gu_conversational` | Changing it invalidates cached audio automatically. |
| `SARVAM_TTS_SPEAKER_EN` | no | `sanchita_en_companion` | |
| `SARVAM_TRANSLATE` | no | `on` | `off` hides the 9 machine-translated languages. |
| `SARVAM_DAILY_TRANSLATE_BUDGET` | no | `400000` | Max characters machine-translated per day per server instance. |
| `LLM_PROVIDER` | no | unset | Set to `anthropic` to turn on optional language understanding (see docs/ARCHITECTURE.md). Off by default. |
| `ANTHROPIC_API_KEY` | only with `LLM_PROVIDER` | your key | Server only. |
| `LLM_MODEL` | no | `claude-opus-5-5` | Model used for understanding. |

Never put a key in a variable that starts with `NEXT_PUBLIC_`: those are sent to every browser.

### After deploying
- Run the steps in [docs/LIVE_VOICE_TEST.md](docs/LIVE_VOICE_TEST.md) on the phone.
- Optional: run `npm run audio:pregenerate` locally, commit `public/audio/`, redeploy.

## How the code is organised

| Folder | What lives there |
| --- | --- |
| `src/app/` | The screens (pages). Each folder is a web address, e.g. `src/app/learn` is `/learn`. |
| `src/components/` | Reusable building blocks: home screen, buttons, language selector, demo banner. |
| `src/i18n/` | Languages: which ones exist, how ready they are, and every UI label in each language. |
| `src/lib/` | Plain logic with no screens, e.g. saving settings on the device. Tests sit next to the code. |
| `src/providers/` | Interfaces for speech-to-text, text-to-speech and language AI, plus browser-side implementations. |
| `src/server/speech/` | Server-only Sarvam code. The only place the API key is read. |
| `src/app/api/speech/` | The server routes the browser calls: `status`, `transcribe`, `synthesize`. |
| `src/content/` | Banking concept packs (Gujarati and English) and their schema. Needs native-speaker review. |
| `src/engine/` | Deterministic logic: teach-back evaluation and the scam-safety rules. |
| `src/hooks/` | Reusable browser logic: microphone recording and audio playback state. |
