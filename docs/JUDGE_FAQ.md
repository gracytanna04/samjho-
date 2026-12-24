# Judge FAQ

**Is it using AI to decide if something is a scam?**
No. Risk levels (high risk / be careful / likely safe / unclear) come from fixed, readable rules in `src/engine/safety.ts`,
covered by unit tests. The same words always give the same answer. AI is used only to turn speech into text and text into
speech (Sarvam). An optional language model can help understand free-form speech, but it never sets the safety level.

**What data do you keep?**
On our server: nothing about the person. Audio is passed to Sarvam to be transcribed and is never stored. Server logs keep
only an error code and timings, no words, no audio, no IP addresses. On the phone: settings, lesson progress and the
"My learning" counts, in the browser's local storage. "Delete everything" in Settings removes all of it. Numbers that look
like an OTP, PIN, CVV or card number are hidden before any text is sent anywhere. No accounts, no ads, no trackers.

**What if the internet is slow, or the voice service is down?**
Pages are small and cached for offline use, and the home screen is interactive in under 2.5 s on a throttled "slow 4G" test.
If Sarvam is slow, down, or today's budget is used up, Samjho says "Voice is resting" and carries on as text;
lesson audio you already heard still plays. Offline, saved lessons still open. These failures are forced in automated tests.

**Which languages really work?**
Today: Gujarati and English content, both marked draft until reviewed. In production only reviewer-approved Gujarati is shown,
so until reviews are done the live site opens in English while the Gujarati voice can still be heard. Sarvam can speak
11 Indian languages; none is advertised as "tested" until a real end-to-end probe passes. Short version:
"Gujarati first (native-speaker review in progress); 9 more languages in preview." The preview languages (Hindi,
Marathi, Bengali, Tamil, Telugu, Kannada, Punjabi, Malayalam, Odia) are machine translated by Sarvam once, checked
automatically by translating back to English, and frozen. The safety lines (promise, RUKO, verdicts, steps, 1930,
golden rules) are never machine-translated for display: they stay in English until a person who
reads the language signs them off. See
[LANGUAGE_REPORT.md](LANGUAGE_REPORT.md) (currently "not run yet": it needs a real key).

**How do you know it helps?**
We don't yet, and we don't claim it. In an informal first test with 5 people, 3 struggled with the terms. A formal study kit is ready ([USER_TEST_KIT.md](USER_TEST_KIT.md)):
a voice lesson, a teach-back, a suspicious-call check and a day-3 recall, measured on the device without recording voices or names.
Results go in [USER_TEST_RESULTS.md](USER_TEST_RESULTS.md) with the sample size and "not statistically significant" where it applies.
The /demo page shows evidence only from those consented sessions.

**Does it listen to my calls or block fraud?**
No. It can't hear calls, can't block anything and doesn't connect to any bank. It helps you understand and decide, and points
you to your bank and the 1930 helpline.

**Is it endorsed by RBI, NPCI or a bank?**
No. It cites RBI, NPCI and cybercrime.gov.in only as sources of public guidance, with links.

**Who made it?**
See the About page in the app.

**What if the safety check misses a scam?**
It can, and the app says so on the screen ("What if Samjho misses a scam?"). That is why it never says "safe" when it isn't sure:
an unknown situation is shown as "not sure, treat it as risky until you check", any red flag (a code, PIN, screen-share, secrecy,
"act now", money offer, video "officer") means at least Caution, and every answer shows the same three golden rules, the 1930
helpline and cybercrime.gov.in. On a synthetic test set of 80 scripts (40 known scam styles, 20 unseen styles, 20 normal calls),
0 scams were rated safe and 3 unseen ones were rated "not sure" instead of risky ([SAFETY_REPORT.md](SAFETY_REPORT.md)). These are
scripts we wrote, not real calls.

**How does it grade an explanation without saying "correct" to a dangerous answer?**
A layered grader ([GRADER_REPORT.md](GRADER_REPORT.md)): it normalises the text, checks for "not / never / don't", spots answers that
contradict themselves, and always fails an answer that says it's fine to share a code or PIN. When unsure it asks one short yes/no
follow-up instead of guessing. On 780 synthetic answers (60 per concept) that the team wrote alongside the rules (a tuning set, not an independent test), 0 unsafe answers passed. There is no held-out result yet ([datasets/heldout](../datasets/heldout/README.md)). With an AI key, the AI
may also credit an idea said in other words ("nobody, not even my wife"), but only by quoting the person, and never when the rules found
something unsafe, a contradiction or hedging.
