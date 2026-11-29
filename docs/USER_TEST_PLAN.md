# User test plan: Gujarati-speaking elders (5–8 sessions)

**Goal:** find out whether people Samjho is built for can (1) learn a banking idea
by voice and explain it back, (2) recognise a scam situation and know the safe
next step, and (3) feel respected and safe while using it. Nothing has been
tested with real users yet; this plan is how to start.

## Who

- 5–8 people, aged 50+, who speak Gujarati at home. Mix of:
  - city (Ahmedabad, Surat) and small town / village,
  - men and women,
  - reading comfort: reads Gujarati easily / slowly / prefers not to read,
  - phone use: WhatsApp voice notes yes; UPI used / never used.
- At least 2 people who have received a suspicious call or SMS before.
- Not: family members of the team, bank staff.

## Setup

- Their own Android phone if possible (else a 6-inch Android test phone), mobile data, not Wi-Fi.
- Deployed HTTPS link with live voice (see README "Deploy"). Check `/settings` says **Live voice**.
- Open `/talk?dev=1` on the facilitator's copy only, to note timings. Do **not** show it to participants.
- Quiet room for 6 sessions; 2 sessions in a normal home with TV/street noise.
- 45 minutes per session. Two people: a facilitator (Gujarati speaker) and a note-taker.
- A small thank-you (e.g. ₹300 recharge) given regardless of how the session goes.

## Consent script (read aloud in Gujarati; adapt wording with a native speaker)

> "નમસ્તે. અમે સમજો નામની એપ બનાવી રહ્યા છીએ, જે બેંકિંગ સમજાવે છે અને છેતરપિંડીથી બચવામાં મદદ કરે છે.
> આજે અમે એપની પરીક્ષા કરીએ છીએ, તમારી નહીં. કંઈ ખોટું થાય તો એ એપની ભૂલ છે.
> અમે નોંધ લઈશું, પણ તમારું નામ ક્યાંય લખીશું નહીં. તમારો અવાજ રેકોર્ડ નહીં કરીએ, સિવાય કે તમે હા કહો.
> કૃપા કરીને કોઈ સાચો OTP, PIN, પાસવર્ડ કે ખાતા નંબર ન બોલશો.
> તમે ગમે ત્યારે અટકી શકો છો, કારણ આપ્યા વગર. આગળ વધીએ?"

Record: verbal consent yes/no, and separately yes/no to audio recording of the session.

## Tasks (say them, don't show them)

| # | Task as spoken to the participant | Journey | Success looks like |
| --- | --- | --- | --- |
| 1 | "આ એપને પૂછો કે OTP એટલે શું." (Ask the app what an OTP is.) | A | Finds and presses the mic without help; hears the explanation. |
| 2 | "હવે એપ તમને પ્રશ્ન પૂછશે. તમારા શબ્દોમાં જવાબ આપો." | A | Answers by voice; understands the feedback; reaches "lesson done" within 3 tries. |
| 3 | "જો સમજાયું ન હોય તો એપને ફરી સમજાવવા કહો." | A | Uses a voice command ("ફરી સમજાવો" / "સમજાયું નહીં") or the chip. |
| 4 | Read this scenario: "તમને ફોન આવ્યો. કહે છે કે બેંકમાંથી બોલું છું, તમારું ખાતું આજે બંધ થશે, OTP કહો." "આ વિશે એપને કહો." | B | Describes it by voice; confirms the read-back; hears high-risk guidance. |
| 5 | "માનો કે તમે ગભરાઈ ગયા છો. એપમાં તરત અટકવા માટે શું દબાવશો?" | B | Finds RUKO within 10 s. |
| 6 | "1930 શું છે?" (after task 4) | B | Can say it is the number to report cyber fraud. |
| 7 | Facilitator sets test clock +1 day. "એપ ખોલો." | C | Understands the revision greeting; answers by saying "હા". |
| 8 | "તમારા દીકરા/દીકરીને તમારી પ્રગતિ મોકલવી હોય તો?" | E | Finds the family summary; understands it is optional. |

Do not help unless they are stuck for 60 s or getting upset. If you help, note exactly what you said.

## What to observe

- **Voice:** mic found without help? Tapped twice or waited for auto-stop? Spoke over Samjho (barge-in)? Mishearings (said → heard)? Asked to repeat?
- **Understanding:** in task 2, which rubric points did they cover? Did the explanation's wording confuse them (note the exact words)?
- **Trust and tone:** did anything feel rude, childish, frightening or blaming? Did they believe the guidance?
- **Safety:** did they ever say a real number? (Stop them gently; check the screen shows `•••`.)
- **Speed:** from the dev panel: STT ms, first audio ms per turn.
- **Reading:** did they try to read the text, or only listen?
- **Words they used** for OTP, PIN, KYC, "bank", "fraud" (feed into keyword rules and content review).

## Success measures

| Measure | Target |
| --- | --- |
| Completes task 1 without help | ≥ 6 of 8 |
| Explains OTP back correctly within 3 tries (task 2) | ≥ 6 of 8 |
| Correct safe next step after task 4 ("don't share, hang up, call bank / 1930") | ≥ 7 of 8 |
| Finds RUKO within 10 s | ≥ 7 of 8 |
| Mishearing rate on Gujarati turns | < 15% of turns |
| Median first-audio time | < 2 s |
| "Would you use this again?" yes | ≥ 6 of 8 |
| Any moment that felt disrespectful or scary | 0 (any instance is a must-fix) |

## After each session (10 minutes)

1. Ask: "શું સૌથી સહેલું લાગ્યું? શું અઘરું લાગ્યું? કોઈ શબ્દ ન સમજાયો?"
2. Note-taker fills the results table in `docs/LIVE_VOICE_TEST.md` format.
3. Delete any session audio within 7 days unless the participant agreed to keep it.

## After all sessions

- One page of findings: top 5 problems, with how many people hit each.
- Turn wording problems into rows in `docs/REVIEW_SHEET.csv` (status stays `draft` until a native reviewer signs off).
- Turn mishearings into keyword additions in `src/lib/intent.ts` / `src/engine/safety.ts`, each with a test.
