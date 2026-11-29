# Samjho — Understand Before You Trust

A Gujarati-first, multilingual, voice-first banking literacy and scam-safety companion for India.

Core journey: **TEACH → UNDERSTAND → REMEMBER → RECOGNISE → PROTECT**

## Status

Phase 1 (product foundation) has started: home screen, language selector, saved settings and a
clearly labelled demo mode. Learning, safety and family features are not built yet. See `PROJECT_LOG.md`.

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

## How the code is organised

| Folder | What lives there |
| --- | --- |
| `src/app/` | The screens (pages). Each folder is a web address, e.g. `src/app/learn` is `/learn`. |
| `src/components/` | Reusable building blocks: home screen, buttons, language selector, demo banner. |
| `src/i18n/` | Languages: which ones exist, how ready they are, and every UI label in each language. |
| `src/lib/` | Plain logic with no screens, e.g. saving settings on the device. Tests sit next to the code. |
| `src/providers/` | Interfaces for speech-to-text, text-to-speech and language AI, so providers can be swapped. |
