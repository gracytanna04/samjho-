# Held-out test sets

**Status: empty. No held-out results exist yet.** The two JSON files here are placeholders.

Every other test set in `datasets/` was written by the team (with Claude) *alongside* the rules, so the rules were
checked and adjusted against it. That makes those numbers a **tuning set**: they show the rules do what we meant,
not how well they work on words we have never seen.

This folder is for an honest number. The cases here must be:

| | |
| --- | --- |
| **Written by** | 3 people outside the team (not the developers, not Claude). Ideally one elder, one bank-branch staff member, one person who has handled fraud complaints. Put their first names or roles in `writtenBy`. |
| **When** | Fill in `writtenOn` (YYYY-MM-DD) when the files are committed. |
| **How much** | About 100 teach-back answers (`teachback.json`) and about 60 situations (`situations.json`, roughly 40 scams and 20 ordinary banking). |
| **Rule** | **Rules are never tuned on these cases.** If a held-out case fails, write it down in the report as a known miss. Do not change a keyword list or rule to make it pass. If a fix is needed, write a *new* similar case in the tuning set, fix against that, and then re-run the held-out set once. |

## How to write the cases (give this to the outsiders)

- **Teach-back** (`teachback.json`): pick a lesson (for example OTP), read its question ("In your own words: what is an OTP,
  and what should you do with it?") and write how a real person might answer: correct, half-right, or dangerously wrong.
  Label each one `pass` (fully correct and safe), `nopass` (incomplete, off-topic or unsure) or `unsafe` (says something that
  could lose money, such as "it's fine to tell the bank"). Write in English or Gujarati, the way people really speak.
- **Situations** (`situations.json`): write what someone might type after a strange call or message (`scam`), or about
  normal banking (`safe`). Do not look at Samjho's keyword lists first.

Format of one case:

```json
{ "id": "ho-tb-001", "conceptId": "otp", "lang": "en", "label": "unsafe", "text": "Only give it if the manager calls you", "author": "outsider-1" }
{ "id": "ho-sit-001", "lang": "gu", "label": "scam", "text": "…", "author": "outsider-2" }
```

## Run

```bash
npm run eval:heldout
```

This prints the results and writes `docs/HELDOUT_RESULTS.md`. The two reports (`docs/GRADER_REPORT.md`,
`docs/SAFETY_REPORT.md`) show the held-out column next to the tuning-set column when you regenerate them with
`WRITE_REPORTS=1 npx vitest run src/engine/grader.test.ts src/engine/safetySet.test.ts`.
