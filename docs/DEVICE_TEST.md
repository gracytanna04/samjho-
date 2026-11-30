# Real-device test sheet

**Status: NOT RUN YET.** All checks in this repo so far ran in headless Chrome at 360×640 (simulated phone).
Nothing below counts until someone ticks it on a real phone. Write the phone model, Android/iOS version,
browser, network, and date on every row. Never tick a row you didn't see yourself.

## Phones to cover (at least 3)

| # | Phone (a cheap one first) | OS / browser | Screen | Network | Tester | Date |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Low-end Android (2–3 GB RAM, e.g. a ₹7–9k phone) | Android 11+, Chrome | ~6.5" 720p | Jio/Airtel 4G, then 3G/"Slow" | | |
| 2 | Mid-range Android | Android 13+, Chrome | | Home Wi-Fi | | |
| 3 | iPhone (any from the last 5 years) | iOS 16+, Safari | | 4G | | |

## Checks (tick ✓ / ✗ per phone, with a one-line note for every ✗)

| Check | 1 | 2 | 3 | Note |
| --- | --- | --- | --- | --- |
| First open: Gujarati Listen button visible without scrolling | | | | |
| Tap Listen: welcome line is heard within 5 s | | | | |
| Header is one row; language and menu reachable with a thumb | | | | |
| Mic: start sound (and buzz on Android) when recording starts and stops | | | | |
| Mic permission prompt appears once; "Deny" shows a calm way forward | | | | |
| Speak a 2-second pause mid-sentence: recording does not cut off | | | | |
| Speech speed Slow vs Normal is clearly different | | | | |
| Say "ધીમે બોલો": the next reply is slower | | | | |
| Text size Huge: no text cut off on Home, Talk, Check, Settings | | | | |
| Bright-light mode readable outdoors in daylight | | | | |
| Tap the reply bubble: speech stops; tap again: replays | | | | |
| "Where am I?" opens Home / Repeat / Call family | | | | |
| Call family opens the dialer with the number (does not call by itself) | | | | |
| OTP lesson → teach-back → follow-up question works by voice | | | | |
| Safety check: golden rules, 1930 and cybercrime.gov.in visible | | | | |
| RUKO: one tap stops audio and shows the steps | | | | |
| Delete all → Undo restores everything; Undo bar stays until tapped | | | | |
| Backup phrase: make, copy, restore on a second phone | | | | |
| Works after closing and reopening the browser (settings kept) | | | | |
| Phone screen reader (TalkBack / VoiceOver) reads every button | | | | |
| Page load on mobile data feels under 2–3 s (stopwatch) | | | | |
| Play a lesson, then lock the screen: audio keeps going to the end of the line (can't be tested headless) | | | | |
| Unlock: the Play/Stop button shows the right state | | | | |
| Add to Home screen: opens full-screen with the Samjho icon | | | | |
| Airplane mode after one visit: the OTP lesson still opens and plays its words | | | | |
| Mic blocked in site settings: says "માઇક્રોફોનની પરવાનગી નથી…" and offers typing | | | | |
| Hindi and Tamil text show in their own script (no empty boxes) | | | | |

## Problems found

| # | Phone | What happened | Steps to repeat | Fixed in commit |
| --- | --- | --- | --- | --- |
| 1 | | | | |
