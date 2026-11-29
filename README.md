# Samjho — Understand Before You Trust

A Gujarati-first, multilingual, voice-first banking literacy and scam-safety companion for India.

Core journey: **TEACH → UNDERSTAND → REMEMBER → RECOGNISE → PROTECT**

## Status

- **Phase A (redesign): done.** New design system, home screen, voice screen and all other screens.
- **Phase B (Gujarati voice engine): built and tested with simulated responses.** It needs a real
  Sarvam API key on your computer for the final live test (see below).
- Lessons with teach-back, revision scheduling, the scam checker, Family Voice and the family report are built and tested. See `PROJECT_STATUS.md`.

## Safety promises (apply from day one)

- Samjho never asks for or stores OTPs, UPI PINs, CVVs, passwords or full card numbers.
- API keys are never put in frontend code or committed to Git.
- Every mock or demo feature is clearly labelled as a demo.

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
