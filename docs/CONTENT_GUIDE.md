# Content guide: concept packs and review

Samjho teaches 13 topics: 5 core banking concepts (OTP, UPI PIN, KYC, CVV,
account blocked) and 8 common scams (UPI collect request, QR code scams,
screen-sharing apps, fake loan apps, SIM swap, fake customer care numbers,
digital arrest calls, fake KYC links). Every topic is a **concept pack** in
`src/content/packs/<id>.ts`, written in Gujarati and English.

**All text is a draft.** Nothing has been reviewed by a native Gujarati speaker
or a banking expert yet. Do not describe any of it as reviewed or "native quality".

## What a pack contains

See `src/content/schema.ts`. In short:

| Part | What it is for |
| --- | --- |
| `simple`, `analogy`, `story` | The three explanation levels (plain meaning → everyday comparison → short story with a Gujarati name). |
| `alternatives` | At least 2 other ways to explain it, used for "explain again / I don't understand". |
| `facts`, `misunderstandings` | At least 3 facts and 2 myth/truth pairs. |
| `scenario` | A realistic situation, a question and the safe answer. |
| `teachBack` | The "say it in your own words" question, the rubric (key points with keywords) and known misconceptions. |
| `recall` | At least 2 short revision questions, each tied to rubric points, with a model answer. |
| `safetyNotes` | Short safety lines; reportable topics mention 1930 and cybercrime.gov.in. |
| `voiceAnswer` | The short spoken answer. Must be identical to the one in `src/content/concepts.ts` (tests check this). |
| `reviewStatus` | `draft`, `native_reviewed` or `banking_reviewed` (see below). |

## How to add a pack

1. Copy an existing pack (for example `qr-scam.ts`) to `src/content/packs/<new-id>.ts`.
2. Add the id to the `ConceptId` union and a title/summary in `src/content/concepts.ts`
   (export the voice answer from the pack, as the scam packs do, so the two can't drift).
3. Register it in `src/content/packs/index.ts`.
4. Add detection words (Gujarati script, romanised, English) in `src/lib/intent.ts`,
   **before** any broader topic they overlap with, and a test in `intent.test.ts`.
5. Add an icon in `CONCEPT_ICONS` (`LearnScreen.tsx`) and an illustration in `illustrations.tsx`.
6. If it is a scam, add a matching safety signal in `src/engine/safety.ts`, its text,
   steps and `signalReadback` phrase in `src/i18n/safety.ts`, and tests in `safety.test.ts`.
7. Write `teachBack.examples`: good answers must be judged "understood", partial answers
   "partial", and wrong answers must trigger a misconception. Run `npx vitest run src/content`.
   The generic tests in `packs.test.ts` run automatically for every pack.

### Writing rules

- Respectful Gujarati (તમે form), short sentences, everyday words. Keep loanwords people
  actually use (OTP, PIN, UPI, KYC, ઍપ, લિંક).
- Be accurate and cautious: say "your bank will never ask for your OTP or PIN", not
  "banks never call you". Don't promise outcomes ("you will get your money back").
- Never ask the learner to type or say a real OTP, PIN, CVV or password, even in examples.
- Rubric keywords must not appear inside correct answers as part of a misconception
  pattern (for example a pattern "આપી શકાય" would wrongly match "આપી શકાય નહીં").

## Review workflow

| Status | Meaning | Who sets it |
| --- | --- | --- |
| `draft` | Written by the team. Not reviewed. (Everything today.) | Default |
| `native_reviewed` | A fluent Gujarati speaker checked that it sounds natural and is easy to understand. | After language review |
| `banking_reviewed` | Language checked **and** a banking/fraud expert confirmed the facts and steps. | After expert review |

1. Export the sheet: `node scripts/export-review-sheet.mjs` → `docs/REVIEW_SHEET.csv`
   (UTF-8 with BOM, opens correctly in Excel and Google Sheets). One row per text field,
   Gujarati beside English, with a `reviewer_notes` column.
2. Reviewers fill in `reviewer_notes` with suggested wording or fact corrections.
3. A developer applies accepted changes in the pack files, re-runs the tests, and only then
   updates `reviewStatus` (and `reviewed: true` once past `draft`).
4. UI string files (`src/i18n/*.ts`) are tracked in `src/content/reviewStatus.ts`
   (`STRINGS_REVIEW_STATUS`); update them the same way.

A test fails if any pack claims a review status today, so a status change has to be
a deliberate edit to that test as well.
