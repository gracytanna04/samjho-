# Gujarati and Hindi messages

**All of these messages are synthetic.** They were written by programs and by other people, not received on real phones, and no fluent
Gujarati speaker has checked our rules yet. So this shows whether the rules understand the two languages, not how often Samjho is right for real people.

Samjho was not fine-tuned on them. The rules in `src/engine/indicMessages.ts` were written by reading the big set only.

"Warned" means a red or amber answer. A scam that is not warned about gets "I am not sure", unless it is counted as "called normal".

## Before the new rules, and the first look at each unseen set

| Messages | Scams warned about, before | First look | Genuine messages warned about, before | First look |
| --- | --- | --- | --- | --- |
| Gujarati, big set (the rules were written from it) | 491 / 500 | not unseen | 95 / 500 | not unseen |
| Hindi, big set (the rules were written from it) | 299 / 500 | not unseen | 17 / 500 | not unseen |
| Gujarati, test suite | 40 / 50 | 42 / 50 | 2 / 50 | 2 / 50 |
| Hindi, test suite | 17 / 50 | 28 / 50 | 0 / 50 | 0 / 50 |
| Hindi, audited set (looked at after the suite had been corrected for) | 63 / 87 | 69 / 87 | 18 / 80 | 19 / 80 |

**The first-look columns are the honest guess for new messages.** At the first look one Gujarati scam in the suite and one Hindi scam in the
audited set were called normal. Then every miss was read and corrected for, so the table below only shows that those corrections hold.
On the big sets the corrected rules warn about 500 of 500 scams and no genuine message in either language.

The suite and the audited set are in `datasets/indic-messages.json`, with their licences. The big set (1,000 messages in each language) is not in this project:
huggingface.co/datasets/anmolshrivastav/scam_ham_india_14_languages.

## Now

Made by `npm run eval:indic` on 2026-12-24. Rules only, no AI.

| Messages | Scams warned about | Scams called normal | Genuine messages warned about |
| --- | --- | --- | --- |
| Gujarati, test suite | 50 / 50 (100.0%) | 0 | 1 / 50 (2.0%) |
| Hindi, test suite | 49 / 50 (98.0%) | 0 | 0 / 50 (0.0%) |
| Hindi, audited set | 84 / 87 (96.6%) | 0 | 17 / 80 (21.3%) |
