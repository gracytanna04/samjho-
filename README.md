# Samjho · સમજો: Understand Before You Trust

A Gujarati-first, voice-first banking literacy and scam-safety companion for elders in India.

**Live link:** not deployed yet (waiting for the owner's go-ahead; see [docs/DEPLOY.md](docs/DEPLOY.md)).
Once live, open **`/demo`** on the site: it shows a QR code and three guided 1-minute paths for judges.

## In 30 seconds

You press one big button and ask, in Gujarati, "OTP એટલે શું?". Samjho explains it aloud in simple words, asks you to
explain it back, and checks again after 3, 7 and 21 days so you remember. Got a strange call? Tell Samjho what happened and
it gives calm, clear steps (hang up, never share the OTP, call your bank or 1930). A **RUKO** (stop) button on every screen
stops everything. Whether something is risky is decided by fixed, tested rules, never by an AI guess. Your voice is never
stored, progress stays on your phone, and there are no ads or trackers.

| Home | Voice lesson | Safety check | RUKO | My learning | Judge demo |
| --- | --- | --- | --- | --- | --- |
| ![Home](docs/screens/launch/home-360-gu.png) | ![Talk](docs/screens/launch/talk-360-gu.png) | ![Check](docs/screens/launch/check-360-en.png) | ![RUKO](docs/screens/launch/ruko-360-gu.png) | ![My learning](docs/screens/launch/my-learning-360-en.png) | ![Demo](docs/screens/launch/demo-360-en.png) |

**Languages:** Gujarati first (native-speaker review in progress); English; 9 more languages in preview
(machine translated, unreviewed; offered only after their one-time translation is frozen; safety lines stay in
English + checked Hindi until a native reader locks them) (see [DEPLOY.md](docs/DEPLOY.md#languages-what-translation-costs-and-how-to-pay-only-once)).

Screenshots at 360 px from the local build (Gujarati text is a draft until reviewed).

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

- Voice goes to our server, then to Sarvam to be transcribed, and is **never stored**. Server logs hold only error codes and timings.
- Digits that look like an OTP, PIN, CVV or card number are hidden before any text leaves the server.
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
| Unit tests | `npm test` | 630+ tests: engines, safety rules, redaction, config, routes, review gate, metrics, study CSV |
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

Nothing is deployed yet. These steps need your accounts, so you run them
(or tell me to, once the repo exists). No `vercel.json` is needed: Vercel
detects Next.js automatically.

1. Create an empty GitHub repo named `samjho` and push this folder to it.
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
