# The case journey (Passbook redesign)

Route: `/case`. The home screen's "Check" tile opens it.

1. **One box.** A promise, the language buttons, one text box with Paste and "Check it", three sample cards, and one line each on what Samjho can and can't do.
2. **The agent's steps as passbook lines** (`src/lib/caseAgent.ts`). Each line appears when its step really starts and is ticked when it really ends, with the clock time. There is no timer or made-up delay. The steps are read (and translate, for Hindi), hide secret numbers, look at links, check scam warning signs, a second look by AI (only if AI is on and the phone is online; it can add warnings, never remove them), and decide. "Stop" cancels; "Change my words" goes back to the box with the words kept; "Try again" reruns.
3. **One skippable question**, only when it changes the outcome: "When did the money go?" if money was lost, or "What did they ask you to do?" if the rules couldn't tell. An answer can only raise the warning, never lower it.
4. **The answer first**: the stamp (STOP, CAUTION, NOT SURE, SAFE-LOOKING with its "not a guarantee" line), one main action ("Call 1930 now" when money or a secret is gone), then what to do, what was noticed, why, and sources. The steps fold away below.
5. **Complaint papers**, when money was lost (`src/lib/casePapers.ts`): a short form, then drafts of what to say on 1930, the cybercrime.gov.in text and a bank letter. Copy, or share after one confirmation. Every field is redacted; a 4 to 6 digit "reference" is dropped as a likely OTP. Samjho sends nothing.
6. **A working-day count** from the RBI circular of 6 July 2017 (report within 3 working days for zero liability when the fraud wasn't the customer's fault). Sundays are skipped; public holidays are not.
7. **Keep the case on this phone** (localStorage, `samjho.case.v1`), or delete it.

Samples run the real checks on fixed words (`src/components/case/samples.ts`); nothing is cached, and the result says it's a sample.
