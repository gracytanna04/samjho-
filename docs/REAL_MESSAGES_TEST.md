# Test on real messages

Made by `npm run eval:real`. Samjho's rules alone, with no AI. Counts only: no message text is printed here.

## 1. Real scams that people in public reported

| Scams | Messages | STOP | CAUTION | NOT SURE | Looks normal | Warned (STOP or CAUTION) |
| --- | --- | --- | --- | --- | --- | --- |
| All | 1884 | 241 | 1379 | 257 | 7 | 86.0% |
| Locked half (never read) | 944 | 123 | 697 | 119 | 5 | 86.9% |
| Study half | 940 | 118 | 682 | 138 | 2 | 85.1% |
| Kind: banking | 1247 | 218 | 925 | 97 | 7 | 91.7% |
| Kind: delivery | 15 | 4 | 9 | 2 | 0 | 86.7% |
| Kind: government | 54 | 0 | 44 | 10 | 0 | 81.5% |
| Kind: others | 324 | 14 | 193 | 117 | 0 | 63.9% |
| Kind: telecom | 244 | 5 | 208 | 31 | 0 | 87.3% |

What this does not show:

- **False alarms.** The set holds scams only, no genuine bank message.
- **Gujarati.** Every message is in English.
- **Today's scams.** The messages were collected by researchers for a 2025 paper, and many are older.
- **Links.** The researchers removed them, so Samjho had less to go on than it would on a phone.
- **Truth of each label.** The labels are the reporters' and the researchers'. We did not check them one by one.

Source: Agarwal et al., *Fishing for Smishing*, IMC 2025, <https://github.com/reportsmishing/Smishing-Dataset-IMC25>, CC BY 4.0.

## 2. Messages collected from our own testers

**None yet.** See `docs/REAL_MESSAGES_KIT.md`.
