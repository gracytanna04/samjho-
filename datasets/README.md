# Test datasets

Everything Samjho is checked against, in plain JSON or CSV. **`real/` and `phone-messages/` come from real messages. All the rest is
synthetic**: written by the team (and Claude) in the style of real complaints and real answers, so no result on it is a claim about real users.

| File | What | Size | Used by |
| --- | --- | --- | --- |
| `safety-cases.json` | Scam and safe situations a person might describe ("A man from SBI asked me to read out the OTP…"). `known` = scam styles the rules were written for; `unseen` = new wording, to test the general red flags. | 80 (60 scam, 20 safe; 45 English, 35 Gujarati) | `src/engine/safetySet.test.ts` → [docs/SAFETY_REPORT.md](../docs/SAFETY_REPORT.md) |
| `own-words-answers.json` | SYNTHETIC lesson answers in unusual words, to see whether the real AI understands them. Written before the first run, not from real users, Gujarati not reviewed. | 16 (8 English, 8 Gujarati) | by hand, against the live AI |
| `teachback-answers.json` | Elders' possible answers to "explain it in your own words", including traps: negation ("never… just kidding, share it"), code-mixing, hedging, unsafe advice. `unsafe` answers must never pass. | 780 (169 pass, 273 not yet, 338 unsafe; 494 English, 286 Gujarati) | `src/engine/grader.test.ts` → [docs/GRADER_REPORT.md](../docs/GRADER_REPORT.md) |
| `everyday-questions.json` | Everyday questions, worries, small talk and scams in disguise, to test answers outside the lessons. Synthetic, written before the AI could answer them. | 36 (18 to read while fixing, 18 locked) | `src/engine/everyday.test.ts` (routing, first half only); the answers themselves are read by a person |
| `noisy-voice-cases.json` | Sentences spoken with loud background noise through the real voice (OTP call, digital arrest, QR "to receive", remote app, KYC link, prize fee, a code said aloud, own payment, vague, family call). | 20 (10 Gujarati, 10 Hindi) | `scripts/e2e/noisy-voice.mjs` → `docs/NOISY_VOICE_TEST.md` |

| `message-cases.json`, `fresh-messages.json` | Whole SMS and WhatsApp messages. **Validation**: looked at case by case to find weak spots. | 40 (25 scam, 15 safe) and 60 (30, 30) | `npm run eval:compare` |
| `adversarial-cases.json` | Prompt injection, fake reassurance, disguised links. Validation. | 23 | `src/engine/adversarial.test.ts`, `eval:compare` |
| `benign-regression.json` | Everyday sentences that must never be flagged. Tuning. | 189 | `eval:compare`, `src/engine/hybrid.test.ts` |
| `test/messages.json` | **Test** messages, committed before the rules of 22 Dec 2026. Scored once, then read and corrected for, so it is used up as an unseen set for the rules. No prompt was tuned on it. | 94 (42 scam, 40 safe, 12 unclear) | `eval:compare`, `eval:live` |
| `test/utterances.json` | **Test**: what people might say while a lesson question waits. Also used up. | 44 | `eval:compare` |
| `test/questions.json` | **Test**: people's own questions, with the lesson sentences that answer them (or none). Never run against a model yet. | 26 | `eval:live` |
| `test/people.json` | **Test**: three kinds of learner (knows banking but mixes things up, knows a little, knows nothing) × English, Gujarati and Gujarati in English letters × 10 topics × 7 disturbances (words lost, misheard, interrupted, TV in the room, starting again, searching for words, and a quiet room). In each question case the person asks, asks again, then says only the word. Made by `scripts/make-people-set.mjs`. Scored before the answers were changed, then read and corrected for, so it is used up too. | 630 (504 questions, 126 dangers) | `npm run eval:people` → [docs/PEOPLE_TEST.md](../docs/PEOPLE_TEST.md) |
| `heldout/` | Cases written by people outside the project. **Still empty: the most useful thing to add next.** | 0 | `npm run eval:heldout`, `eval:compare` |
| `real/` | 1,884 real scams that people reported, from a public research set (English only, no genuine messages). See `docs/REAL_MESSAGES_KIT.md`. | 1,884 | `npm run eval:real` |
| [`phone-messages/`](phone-messages/README.md) | Bank messages that reached real Indian phones, from a public Kaggle set. Only wordings that several phones received, with personal details removed. The full test reads the original file from outside this project. | 137 wordings here, 4,173 in the test | `npm run eval:phones` → [docs/PHONE_MESSAGES_TEST.md](../docs/PHONE_MESSAGES_TEST.md) |
| `genuine-lookalikes.json` | Made-up genuine messages that share words with real scams (power cuts, money credited, SIM papers). Written before the rules for those scams, to catch false alarms. | 40 safe | `src/engine/scamShape.test.ts` |
| `indic-messages.json` | Gujarati and Hindi messages made by other people, copied unchanged and **synthetic**. The test suite of [scam_ham_india_14_languages](https://huggingface.co/datasets/anmolshrivastav/scam_ham_india_14_languages) (MIT licence, by anmolshrivastav) and the Hindi part of [indian-scam-sms-synthetic-audited](https://huggingface.co/datasets/Ridham115/indian-scam-sms-synthetic-audited) (CC BY 4.0, by Ridham115). Used up as unseen sets. | 367 (100 Gujarati, 267 Hindi; 187 scam, 180 safe) | `npm run eval:indic` → [docs/INDIC_MESSAGES_TEST.md](../docs/INDIC_MESSAGES_TEST.md) |
| `banking-questions.json` | Banking questions and the note that answers each. Some are reproduced from the Reserve Bank of India's public FAQ pages (source: [rbi.org.in](https://www.rbi.org.in/), which does not endorse Samjho), some from [Finance-Conversational-Dataset-Indic](https://huggingface.co/datasets/oss-codes/Finance-Conversational-Dataset-Indic) (MIT licence; only short questions, none of its answers), the rest written by Claude. Used up as an unseen set. | 86 (30 Gujarati, 30 Hindi, 26 English) | `npm run eval:notes` → [docs/BANKING_NOTES_TEST.md](../docs/BANKING_NOTES_TEST.md) |

Rule for new sets: write and commit the test file first, score it once, write the result down, and only then read the misses. From then on it is
a validation set and the next test needs new cases, best from somebody who did not write the rules.

The first two files are generated from the code (`WRITE_DATASETS=1 npx vitest run src/engine/datasets.test.ts`), and a test fails if they drift apart.
Real answers from consented study sessions should be added before any accuracy claim about real people.
