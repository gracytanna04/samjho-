# Live voice test (real Sarvam, real device)

Every voice check run so far used **simulated** speech: the build machine cannot
reach api.sarvam.ai. This guide is how you prove the voice works for real.
Fill in the results table at the end and commit it.

## 1. Setup (10 minutes)

1. Get a Sarvam key at dashboard.sarvam.ai. Never paste it into chat, code or Git.
2. In the project folder create `.env.local` containing one line:
   `SARVAM_API_KEY=your-key-here`
3. Run `npm install` then `npm run dev`.
4. Open `http://localhost:3000/settings`. The voice status must say **Live voice**.
5. Open `http://localhost:3000/talk?dev=1`. A dark "Dev · voice timings" panel appears
   at the top left. It shows numbers only, never what you said.
6. Optional, for faster lessons: in a second terminal run `npm run audio:pregenerate`
   (with the dev server running). This creates `public/audio/` for the fixed lesson lines.
   Run the journeys once **without** it and once **with** it to compare first-audio times.

Test on: (a) the laptop in Chrome, and (b) an Android phone on the same Wi-Fi
(open `http://<laptop-ip>:3000`; the phone browser needs HTTPS for the mic, so use
the deployed preview link for the phone, see README "Deploy").

Speak normally, at arm's length, in a quiet room first, then once with TV/street noise.

## 2. Journeys

For each turn note from the dev panel: **STT ms** (mic stop → transcript),
**First audio ms** (text → first sound), **Total ms**, and **chunks cache/live**.
Write down every mishearing exactly (what you said → what appeared).

### A. Voice learning (Gujarati)
1. Press the mic, say: **"મને OTP સમજાવો"**, press again.
   Expect: your words in a navy bubble, Samjho explains, gives an everyday example, asks a question, and speaks all of it.
2. While Samjho speaks, press **Pause**, then **Resume**. Audio must pause/resume, not restart.
3. While Samjho speaks, press the **mic** (barge-in). Speech must stop at once and listening start.
4. Answer wrongly: **"બેંકવાળા માગે તો OTP આપી શકાય"**. Expect a gentle correction and a *different* question.
5. Say **"વાર્તા કહો"** (story), **"ફરી સમજાવો"** (explain again), **"સમજાયું નહીં"** (don't understand). Each must work.
6. Answer correctly: **"હું OTP ક્યારેય કોઈને નહીં આપું અને ફોન કાપી નાખીશ"**. Expect praise and "lesson done".
7. Open `/revise`: OTP should show its next review date.

### B. Voice safety + RUKO
1. On `/talk`, say: **"બેંકમાંથી ફોન આવ્યો, OTP માંગે છે, નહીં તો ખાતું આજે બંધ થશે"**.
   Expect high-risk guidance spoken, with 1930 and cybercrime.gov.in shown.
2. While it speaks, press the red **RUKO** button. Audio must stop within ~0.3 s and the RUKO screen open **silently**.
3. On the RUKO screen press **Read aloud**: it must read the steps; **Stop** must stop it.
4. Open `/check`, press the big mic, describe the same situation. The result must appear first and be read aloud.

### C. Voice revision
1. In `/settings?dev=1` move the test clock **+1 day**.
2. Open `/talk`. Samjho greets: "આજે આપણે OTP વિશે ફરી એક નાનો પ્રશ્ન કરીએ?". Say **"હા"**.
3. Answer the question by voice. Expect pass/fail feedback and a new review date.

### D. Language change
1. Switch language to **English** (top right). Open `/talk`, say **"Explain UPI PIN to me"**.
   Everything (text and voice) must be English.
2. Switch back to Gujarati; progress must still be there.

### E. Family voice
1. Open `/family`, tick consent, record a 10-second message, play it, delete it.

### Error cases
- Block the mic in the browser, press the mic: a clear Gujarati message, no crash.
- Press the mic and say nothing for 3 s, press again: Samjho asks you to repeat (never guesses).
- Turn Wi-Fi off, press the mic, speak: a clear network error, no stuck spinner.
- Say a number like **"મારો OTP 4 8 2 9 1 3 છે"**: the transcript must show `•••`.

## 3. Results (fill in)

Device / browser / network: ______________________  Date: __________  Pregenerated audio: yes / no

| Turn | What you said | What appeared | STT ms | First audio ms | Total ms | Cache/live | OK? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A1 | મને OTP સમજાવો | | | | | | |
| A4 | | | | | | | |
| A6 | | | | | | | |
| B1 | | | | | | | |
| C2 | | | | | | | |
| D1 | | | | | | | |

**Targets to aim for:** STT under 2,000 ms for a 5-second clip; first audio under
1,500 ms (under 300 ms for cached lesson lines); RUKO stops audio in under 300 ms.

Mishearings (said → heard): …

Voice quality notes (natural? too fast? pronunciation of OTP/UPI/KYC?): …
