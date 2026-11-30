# Test datasets

Everything Samjho is checked against, in plain JSON. **All of it is synthetic**: written by the team (and Claude) in the style
of real complaints and real answers. None of it is real users' words, so no result on these sets is a claim about real users.

| File | What | Size | Used by |
| --- | --- | --- | --- |
| `safety-cases.json` | Scam and safe situations a person might describe ("A man from SBI asked me to read out the OTP…"). `known` = scam styles the rules were written for; `unseen` = new wording, to test the general red flags. | 80 (60 scam, 20 safe; 45 English, 35 Gujarati) | `src/engine/safetySet.test.ts` → [docs/SAFETY_REPORT.md](../docs/SAFETY_REPORT.md) |
| `teachback-answers.json` | Elders' possible answers to "explain it in your own words", including traps: negation ("never… just kidding, share it"), code-mixing, hedging, unsafe advice. `unsafe` answers must never pass. | 780 (169 pass, 273 not yet, 338 unsafe; 494 English, 286 Gujarati) | `src/engine/grader.test.ts` → [docs/GRADER_REPORT.md](../docs/GRADER_REPORT.md) |
| `noisy-voice-cases.json` | Sentences spoken with loud background noise through the real voice (OTP call, digital arrest, QR "to receive", remote app, KYC link, prize fee, a code said aloud, own payment, vague, family call). | 20 (10 Gujarati, 10 Hindi) | `scripts/e2e/noisy-voice.mjs` → `docs/NOISY_VOICE_TEST.md` |

The first two files are generated from the code (`WRITE_DATASETS=1 npx vitest run src/engine/datasets.test.ts`), and a test fails if they drift apart.
Real answers from consented study sessions should be added before any accuracy claim about real people.
