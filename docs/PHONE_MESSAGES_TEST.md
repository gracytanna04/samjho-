# False alarms on bank messages from real phones

Made by `npm run eval:phones`. Rules only, no AI. Counts only: no message text is copied here.

4173 different wordings from 36 Indian banks and wallets, out of 100243 messages on 93 phones of delivery riders ([SMS-Data on Kaggle](https://www.kaggle.com/datasets/dshah1612/sms-data), CC0, 2022).

## Locked banks (10, never read)

| Messages | Count | Looks normal | NOT SURE | CAUTION | STOP | False alarm |
| --- | --- | --- | --- | --- | --- | --- |
| Money moved | 528 | 86 | 96 | 7 | 339 | 65.5% (likely 61–69%) |
| A code (OTP) | 172 | 20 | 0 | 0 | 152 | 88.4% (likely 83–92%) |
| Everything else: offers, reminders, notices | 1020 | 15 | 91 | 657 | 257 | 89.6% (likely 88–91%) |
| **All** | 1720 | 121 | 187 | 664 | 748 | 82.1% (likely 80–84%) |

## Banks opened in the second round (5: SBI, HDFC, ICICI, Axis, Union)

| Messages | Count | Looks normal | NOT SURE | CAUTION | STOP | False alarm |
| --- | --- | --- | --- | --- | --- | --- |
| Money moved | 617 | 588 | 8 | 3 | 18 | 3.4% (likely 2–5%) |
| A code (OTP) | 93 | 56 | 0 | 0 | 37 | 39.8% (likely 30–50%) |
| Everything else: offers, reminders, notices | 339 | 43 | 76 | 113 | 107 | 64.9% (likely 60–70%) |
| **All** | 1049 | 687 | 84 | 116 | 162 | 26.5% (likely 24–29%) |

## Study banks (21)

| Messages | Count | Looks normal | NOT SURE | CAUTION | STOP | False alarm |
| --- | --- | --- | --- | --- | --- | --- |
| Money moved | 903 | 808 | 16 | 22 | 57 | 8.7% (likely 7–11%) |
| A code (OTP) | 81 | 51 | 0 | 0 | 30 | 37.0% (likely 27–48%) |
| Everything else: offers, reminders, notices | 420 | 144 | 93 | 123 | 60 | 43.6% (likely 39–48%) |
| **All** | 1404 | 1003 | 109 | 145 | 147 | 20.8% (likely 19–23%) |

What this does not show:

- Nobody labelled these messages. A message counts as genuine because its registered sender name belongs to a bank.
- They are from 2022, from delivery riders. They are not from older people, and banks have changed some wordings since.
- An offer with a link counts as a false alarm here when Samjho warns about it, although some care with such links is good advice.
- Almost all are in English.
