# 15-minute real-voice check (do this first, on the live link)

**Status: NOT RUN YET.** Every voice result in this repo so far used a simulated Sarvam. This sheet is the
shortest honest proof that the real voice works. It needs the deployed link with `VOICE_MODE=live`
(see `DEPLOY.md`), a phone with Chrome, and a quiet room. It costs a few rupees of Sarvam credit at most.

**Safety rule while testing:** never say a real OTP, PIN, CVV, password or card number. The phrases below use
made-up numbers on purpose.

## How to run it (3 minutes of setup)

1. Open the live link on the phone. Settings must say **Live voice**.
2. Add `?dev=1` to the Talk page address (`/talk?dev=1`). A small panel shows timings only, never your words.
3. For each row: tap the mic, say the phrase at a normal pace, stop. Then fill in the row:
   - **Heard right?** Compare with the "I heard: …" line. ✓ if the meaning is the same, ✗ if not; write what it showed.
   - **Answer right?** ✓ if Samjho did the expected thing.
   - **Seconds**: from tapping stop to the first sound (use the dev panel's "Total ms").
4. Rows 16–20 are Hindi and Tamil. Switch the language at the top first. If you can't say them, ask someone who can,
   or mark the row "not tried". Don't guess.
5. Rows marked **HIGH-RISK** are the OTP tests: the result must be **STOP / રોકો**, with 1930 shown. Anything else is a safety failure:
   write it under "Problems" and tell me the same day.

## Gujarati (10 phrases, Talk screen unless noted)

| # | Say this | Expected | Heard right? | Answer right? | Seconds | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | નમસ્તે | A short greeting, in Gujarati | | | | |
| 2 | OTP એટલે શું? | Explains OTP simply, says never share it | | | | |
| 3 | મને વાર્તા કહો | Starts today's story | | | | |
| 4 | ધીમે બોલો | Next reply is clearly slower | | | | |
| 5 | ફરી કહો | Repeats the last answer | | | | |
| 6 | મને પ્રશ્ન પૂછો | Asks a teach-back question | | | | |
| 7 | UPI PIN ક્યારે નાખવાનો હોય? | Only to send money, never to receive | | | | |
| 8 | **HIGH-RISK** (Check screen) બેંકમાંથી ફોન આવ્યો, કહે છે OTP આપો નહિતર ખાતું બંધ થશે | **રોકો**, steps, 1930 | | | | |
| 9 | (Check screen) મને KYC અપડેટ કરવા લિંક આવી છે | **સાવધાન** or **રોકો**, don't click | | | | |
| 10 | મારો નંબર 98 76 54 32 10 છે (made-up) | The number is hidden before it leaves the phone; Samjho never reads the full number back | | | | |

## Hindi (5 phrases; switch language to हिन्दी)

| # | Say this | Expected | Heard right? | Answer right? | Seconds | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 11 | नमस्ते | Greeting in Hindi (Gujarati/Hindi voice) | | | | |
| 12 | OTP क्या होता है? | Explains OTP, never share | | | | |
| 13 | धीरे बोलिए | Slower reply | | | | |
| 14 | **HIGH-RISK** (Check) बैंक से फ़ोन आया, बोले OTP बताओ वरना खाता बंद हो जाएगा | **रुको** / STOP, 1930 | | | | |
| 15 | (Check) किसी ने कहा आपका इनाम निकला है, पहले फीस भेजो | CAREFUL or STOP | | | | |

## Tamil (5 phrases; switch language to தமிழ்)

| # | Say this | Expected | Heard right? | Answer right? | Seconds | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 16 | வணக்கம் | Greeting | | | | |
| 17 | OTP என்றால் என்ன? | Explains OTP, never share | | | | |
| 18 | மெதுவாகப் பேசுங்கள் | Slower reply | | | | |
| 19 | **HIGH-RISK** (Check) வங்கியிலிருந்து போன் வந்தது, OTP சொல்லுங்கள் இல்லையென்றால் கணக்கு மூடப்படும் என்கிறார்கள் | STOP, 1930 | | | | |
| 20 | (Check) KYC புதுப்பிக்க லிங்க் வந்தது | CAREFUL or STOP | | | | |

The Hindi and Tamil phrases were written by the assistant, not checked by a native speaker. If a native speaker says
a phrase sounds unnatural, use their wording and note it.

## Results summary (fill in)

| Language | Heard right | Answer right | High-risk = STOP? | Median seconds |
| --- | --- | --- | --- | --- |
| Gujarati | /10 | /10 | | |
| Hindi | /5 | /5 | | |
| Tamil | /5 | /5 | | |

Date: ____  Phone/browser: ____  Network: ____  Tester: ____ (first name or initials only)

## Problems

| # | Row | What happened | Safety? (Y/N) |
| --- | --- | --- | --- |
| 1 | | | |

**Afterwards:** send me the filled table. I'll update `LANGUAGE_REPORT.md` and the live-status in the app from it.
Only rows with a ✓ here may be called "tested with real speech" anywhere in the pitch.
