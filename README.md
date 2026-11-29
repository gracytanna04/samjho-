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

## Turning on real Gujarati voice (live mode)

Without a key the app runs in a clearly labelled **demo mode** (sample questions, no audio).

1. Create a key at https://dashboard.sarvam.ai
2. Copy the example settings file: `cp .env.example .env.local`
3. Open `.env.local` and replace `your-sarvam-api-key-here` with your key.
4. Stop the app (Ctrl+C) and start it again with `npm run dev`.

The header chip changes from **Demo** to **Live**. The key stays on the server side: it is never sent
to the browser, and `.env.local` is ignored by Git.

The microphone only works on `http://localhost` or an `https://` address. Opening the
`http://10.x.x.x:3000` network address on your phone will show "no microphone found".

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
