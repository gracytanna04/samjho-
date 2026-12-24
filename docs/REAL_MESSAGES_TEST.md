# Test on real messages

Made by `npm run eval:real`. Samjho's rules alone, with no AI. Counts only: no message text is printed here.

## 1. Real scams that people in public reported

| Scams | Messages | STOP | CAUTION | NOT SURE | Looks normal | Warned (STOP or CAUTION) |
| --- | --- | --- | --- | --- | --- | --- |
| All | 1884 | 276 | 1445 | 159 | 4 | 91.3% |
| Locked half (never read) | 944 | 136 | 717 | 87 | 4 | 90.4% |
| Study half | 940 | 140 | 728 | 72 | 0 | 92.3% |
| Kind: banking | 1247 | 222 | 954 | 67 | 4 | 94.3% |
| Kind: delivery | 15 | 6 | 8 | 1 | 0 | 93.3% |
| Kind: government | 54 | 1 | 46 | 7 | 0 | 87.0% |
| Kind: others | 324 | 42 | 220 | 62 | 0 | 80.9% |
| Kind: telecom | 244 | 5 | 217 | 22 | 0 | 91.0% |

What this does not show:

- **False alarms.** The set holds scams only, no genuine bank message.
- **Gujarati.** Every message is in English.
- **Today's scams.** The messages were collected by researchers for a 2025 paper, and many are older.
- **Links.** The researchers removed them, so Samjho had less to go on than it would on a phone.
- **Truth of each label.** The labels are the reporters' and the researchers'. We did not check them one by one.

Source: Agarwal et al., *Fishing for Smishing*, IMC 2025, <https://github.com/reportsmishing/Smishing-Dataset-IMC25>, CC BY 4.0.

## 2. Messages collected from our own testers

**None yet.** See `docs/REAL_MESSAGES_KIT.md`.
