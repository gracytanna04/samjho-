# Samjho language report

**NOT RUN YET.** No real Sarvam test has been run. This file is overwritten by
`npm run probe:languages` when you run it on your computer with your key in `.env.local`.

Until then every language's voice status is **"not tested yet"** (`src/config/live-status.json` → `ranAt: null`),
and the app does not advertise any language voice as tested.

What the probe will do (about 2 minutes, roughly ₹5 of Sarvam credit):

- For each of the 11 languages with a Sarvam voice (gu, en, hi, mr, bn, ta, te, kn, pa on bulbul:v4-flash; ml, od on bulbul:v3):
  speak a fixed 2-sentence banking line, save it to `docs/probe/<code>.wav`, transcribe it back with the language set and
  with `unknown` (auto-detect), and record TTS ms, STT ms, detected language and character error rate (CER).
- 3 code-mixed Gujarati lines (OTP, UPI PIN, KYC, 1930), with STT keyterms off and on, and with the pronunciation
  dictionary if you create one (`-- --create-dict`).
- Pass = CER < 15% **and** correct auto-detect.

> A TTS→STT round trip is a **smoke test**, not proof that real people will be understood.

The pipeline was dry-run against a local fake Sarvam server (SIMULATED, see `scripts/e2e/mock-sarvam.mjs`). Those numbers are
meaningless for quality (the fake echoes the text back) and are not recorded here.
