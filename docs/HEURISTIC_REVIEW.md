# Heuristic review (Nielsen's 10 + older-adult guidelines)

**Who reviewed:** Claude (the coding assistant), on 30 Nov 2026, from screenshots at 360×640
(`docs/screens/readnothing/`, `docs/screens/budget/`) in Gujarati, Hindi and Tamil, at Large and Huge text.
**This is an expert-style review, not a user test.** It finds likely problems; only real elders can confirm them
(see `USER_TEST_KIT.md` and the `?study=1` session).

Severity: **Major** = an elder could get stuck, misread a warning, or give up. **Minor** = slower or less pleasant, but not blocking.
Older-adult guidelines used: large targets (≥ 48 px), one primary action per screen, no time pressure, plain words,
redundant cues (icon + colour + word), forgiving errors, a way home from everywhere, voice as an equal path to reading.

## Summary

| Severity | Found | Fixed in this round | Left (logged below) |
| --- | --- | --- | --- |
| Major | 3 | 3 | 0 |
| Minor | 7 | 3 | 4 |

## Major issues (all fixed)

| # | Heuristic | Where | Problem | Fix | Evidence |
| --- | --- | --- | --- | --- | --- |
| M1 | Consistency; match with the real world | Lesson, teach-back, Listen buttons | A network or mic problem was shown in the same red as a scam warning. Red must mean "danger" only, or elders learn to ignore it. | `.error-text` is now a calm cream chip with a marigold edge; red stays for STOP/CAREFUL. | `globals.css` `.error-text` |
| M2 | Visibility; one primary action | Check, Huge text | The title filled the whole first screen, so the mic (the only action) was below the fold. | At Huge text the panel title is smaller and the decorative icon is hidden. | `budget.mjs` B5, `huge-gu-check.png` |
| M3 | Readability (older adults) | Check title, Gujarati, Huge | The title broke in the middle of words ("શંકા / સ્પદ"). | Shorter title "કોલ કે મેસેજ તપાસો" (same name everywhere); header row wraps so the speaker drops below; words break only if one word is wider than the line. | `huge-gu-check.png` |

Test gap closed along the way: the budget test browser had no (fake) microphone, so it only ever saw "no microphone found".
It now uses a fake device and a real denial, and checks the screen says "Microphone permission is off. Allow it in browser settings"
with typing still offered (`budget.mjs` B2, `mic-denied-gu.png`).

## Minor issues

| # | Heuristic | Where | Problem | Status |
| --- | --- | --- | --- | --- |
| m1 | Accessibility | Settings language list | Odia was tagged `lang="od"` (not a real language tag), so screen readers might use the wrong voice. | **Fixed**: `htmlLang()` maps it to `or` everywhere. Lighthouse Accessibility 96 → 100. |
| m2 | Accessibility | RUKO button | The spoken name and the visible text didn't match for voice-control users ("RUKOરુકો"). | **Fixed**: a space between the two words. |
| m3 | Readability | Tamil at Huge text | The speaker button was pushed off the right edge of Check, Settings and Family. | **Fixed**: header rows wrap. `budget.mjs` 20/20. |
| m4 | Visibility | Home, 360×640 | The three tiles (Learn, Check, Family) start just under the fold, behind the bottom bar. Their labels are hidden until you scroll. | Logged. Mic and Listen are the two main actions and are visible; watch in user tests whether anyone looks for the tiles. |
| m5 | Aesthetic, minimalist | Lesson | The speaker button sits alone on its own row under the title, and the "new" pill floats by itself. | Logged. Cosmetic. |
| m6 | Error prevention | Mic blocked | The big mic button still looks tappable after permission is blocked; tapping it only shows the same message again. | Logged. Typing is offered; consider dimming the mic and making "Type instead" the main button. |
| m7 | Flexibility | "Where am I?" at Huge | The label wraps to two lines. | Logged. Still a 48 px+ target and readable. |

## What already meets the guidelines (checked)

- **Way home from everywhere**: the "Where am I?" button and RUKO are on every screen (fixed bottom bar).
- **No time pressure**: no countdowns, streak guilt, red badges or fake urgency anywhere (`grep` + review).
- **Redundant cues**: the result is readable from icon + colour + one word (`readnothing.mjs`: STOP / CAREFUL / UNSURE / NORMAL).
- **Read nothing**: ≤ 25 visible words above the fold and a speaker on every block over 6 words (`readnothing.mjs` 30/30).
- **Targets**: all buttons ≥ 48 px (`elder.mjs`).
- **Forgiving**: Delete all has Undo; nothing is sent anywhere without a tap.
- **Contrast and screen readers**: Lighthouse mobile Accessibility 100 on Home, Check, RUKO, Learn, Settings.

## Next

Re-review after the first 5 real sessions; anything a real person trips on goes into `CHANGED_BECAUSE_OF_USERS.md`.
