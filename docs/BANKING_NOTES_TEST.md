# Banking notes: does the right one go along?

Samjho is not fine-tuned. It has short notes on everyday banking (`src/content/bankNotes.ts`), each checked against a public page, mostly the
Reserve Bank's. The note that fits a question is handed to the AI, which must build its answer on it.

The questions come from the Reserve Bank's own Gujarati, Hindi and English pages, from textbook questions on banking, and from everyday wording we wrote
ourselves (datasets/banking-questions.json). They were scored once on 24 Dec 2026, before anybody read the misses:

| Language | Right note found, first look | No note when none fits |
| --- | --- | --- |
| Gujarati | 20 / 27 | 3 / 3 |
| Hindi | 24 / 27 | 3 / 3 |
| English | 19 / 23 | 3 / 3 |

**The first look is the honest guess for new questions.** The misses were then corrected for, so the table below only shows that this holds.
When no note is found, the AI answers from memory, as it did before.

## Questions the notes were not written for

On the same day another 18 questions, written for a different change and not seen while the notes were made, were tried once. For 7 the note answered the
question, or most of it. For 7 a note came along that is only about something near it (a loan note for "stop the loan messages", an ATM note for a forgotten
PIN). For 4 no note was found. In two of those 11 cases a fitting note existed and was missed: an account for two people, and cash that did not come out. Nothing was corrected to fit these questions. Instead the AI is now
told to leave a note out when it does not answer what was asked. **How well the AI follows that has not been measured yet.**

## Now

Made by `npm run eval:notes` on 2026-12-24. 28 notes, 86 questions. No AI call: this only checks that the AI is handed the right facts.

| Language | Right note found | No note when none fits |
| --- | --- | --- |
| Gujarati | 27 / 27 (100.0%) | 3 / 3 (100.0%) |
| Hindi | 27 / 27 (100.0%) | 3 / 3 (100.0%) |
| English | 23 / 23 (100.0%) | 3 / 3 (100.0%) |

## Missed

None.
