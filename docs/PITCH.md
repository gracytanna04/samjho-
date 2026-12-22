# Samjho · સમજો: one page

**Problem.** Indians lost **₹22,845 crore to cyber fraud in 2024**, and 22.68 lakh cyber-crime complaints were registered
(Government reply in Parliament, July 2025; reported by [Scroll](https://scroll.in/latest/1084796/indians-lost-rs-22845-crore-to-cyber-fraud-in-2024-a-206-rise-from-previous-year-centre)
and [IBTimes](https://www.ibtimes.co.in/over-22-6-lakh-cyber-crimes-registered-over-rs-22845-crore-lost-by-citizens-2024-centre-893487)).
Scams target what people don't understand (OTP, UPI PIN, KYC), and banking help is mostly written English.

**Who it's for.** Gujarati speakers with low financial literacy who use a smartphone for WhatsApp and calls, and their families who worry about them.

**What it does.** A warm, voice-first companion. You speak, it answers in Gujarati:
learn one banking idea a day, explain it back in your own words, revise it days later, and check a suspicious call before acting.
A RUKO (stop) button on every screen stops everything and shows calm next steps, including 1930 and cybercrime.gov.in.

**What's unique**

- **Gujarati-first voice.** Built for Gujarati speech, with Sarvam's Indian-language voices, not English with translation.
- **Deterministic safety rules.** Whether something is risky is decided by fixed rules (tested on sets the team wrote; an outside test set is being prepared), never by an AI guess. AI only helps with listening and speaking.
- **Teach-back and spaced revision.** People explain each idea in their own words, and Samjho checks again after 3, 7 and 21 days. That builds memory, not just exposure.
- **Privacy by design.** Voice is never stored. Progress stays on the phone. No ads, no trackers, no accounts. OTP/PIN/card digits are hidden before anything leaves the phone.

**Evidence so far (honest).**

- Engineering: 630+ automated unit tests and 190+ browser checks, including forced failures (voice service down, budget used up, offline, microphone denied).
- Real-user testing: **no formal study yet.** In an informal first test with 5 people, 3 struggled with the terms, so simpler explanations are in progress. A ready-to-run study kit is in `docs/USER_TEST_KIT.md`; results will be reported with sample size ("n = 6, not statistically significant"). Every change made because of a user is logged in `docs/CHANGED_BECAUSE_OF_USERS.md`.
- Live Sarvam language quality: a probe script is ready (`docs/LANGUAGE_REPORT.md`) and has not yet been run on a real key.

**Languages.** Gujarati first (native-speaker review in progress); 9 more languages in preview, machine translated, with the safety lines held back until a person checks them. Never "supports 11 languages" without that qualifier.

**Honest limits.** Gujarati text is a draft until native speakers and banking experts review it; the production site shows only reviewed Gujarati.
Samjho can't listen to calls, can't block fraud, and doesn't connect to any bank. Voice needs internet. Small sample sizes will come first.

**Roadmap.** (1) Native and banking review of all Gujarati; user study with 5–8 people. (2) Real-key language probe; Hindi and Marathi content.
(3) Pilots with community groups and NGOs in Gujarat. (4) Family features: shared progress the person chooses to send.

**Ask.** Help with native-speaker and banking reviewers, introductions to community groups for testing, and Sarvam API credits for the pilot.
