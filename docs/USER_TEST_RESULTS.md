# User test results

> **Status: NO SESSIONS RUN YET.** Every table below is empty on purpose. Fill it from the exported study CSVs
> (`npm run study:summary -- study/*.csv`) and the paper notes. Never round up, never fill a gap with a guess.
> With 5–8 people, **write "n = X, not statistically significant" next to every percentage.**

Dates: ___ · Places: ___ · Facilitator / note-taker: ___ · App version (commit): ___

## Numbers shown on /demo (machine-readable)

The /demo evidence box shows ONLY what is in this block. `npm run evidence:sync` copies it to
`src/content/evidence.json` (also runs before every build), and a unit test fails if the two differ.
`npm run study:summary -- study/*.csv --write` fills the counts from consented CSVs. Fill `sus`, `quotes`
and `resultsBy` by hand from the paper notes. Add a quote only if that participant said yes to quotes
(`"consent": true`); no names, codes only. Leave `participants` at 0 until real sessions have run.

```json samjho-evidence
{
  "participants": 0,
  "taskSuccessPct": null,
  "taskSuccessN": 0,
  "recallDay3Pct": null,
  "recallDay3N": 0,
  "susMean": null,
  "susN": 0,
  "quotes": [],
  "resultsBy": null,
  "updatedAt": null
}
```

## Participants

| Code | Age band | City / town | Reads Gujarati | Uses UPI | Had a scam call before | Consent | Day-3 visit | Quotes OK |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | | | | | | | | |
| P2 | | | | | | | | |

## Per-participant results (from the study CSV)

| Code | Task 1 lesson done / sec | Task 2 teach-back score / passed | Retries | "Don't understand" | Task 3 safety done / correct next step | RUKO < 10 s | Day-3 recall passed | Comfort (5 Qs) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | | | | | | | | |

## Summary

| Measure | Result | n | Note |
| --- | --- | --- | --- |
| Finished the voice lesson without help | | | not statistically significant |
| Explained OTP correctly (teach-back) | | | |
| Remembered it on day 3 | | | |
| Correct safe next step after the scam scenario | | | |
| Median time per task | | | |
| Any moment that felt disrespectful or scary | | | must be 0 |

## Top 5 issues found

| # | Issue | How many people | Severity | What we changed | Commit |
| --- | --- | --- | --- | --- | --- |
| 1 | | | | | |

## Quotes (only from participants who said yes to quotes; no names)

- "…" (P_)

## Honest limitations

- Small sample (5–8 people), not random; results show problems to fix, not proof that Samjho works for everyone.
- Moderated sessions: people try harder with a facilitator watching.
- Synthetic scenarios: nobody received a real scam call during the study.
- Day-3 recall is one question about one lesson.
- Same team built and tested the app.
