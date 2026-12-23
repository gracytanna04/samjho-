# False alarms on bank messages from real phones

Made by `npm run eval:phones`. Rules only, no AI. Counts only: no message text is copied here.

4173 different wordings from 36 Indian banks and wallets, out of 100243 messages on 93 phones of delivery riders ([SMS-Data on Kaggle](https://www.kaggle.com/datasets/dshah1612/sms-data), CC0, 2022).

## Locked banks (15, never read)

| Messages | Count | Looks normal | NOT SURE | CAUTION | STOP | False alarm |
| --- | --- | --- | --- | --- | --- | --- |
| Money moved | 1145 | 484 | 119 | 154 | 388 | 47.3% (likely 44–50%) |
| A code (OTP) | 265 | 50 | 0 | 0 | 215 | 81.1% (likely 76–85%) |
| Everything else: offers, reminders, notices | 1359 | 34 | 173 | 781 | 371 | 84.8% (likely 83–87%) |
| **All** | 2769 | 568 | 292 | 935 | 974 | 68.9% (likely 67–71%) |

## Study banks (21)

| Messages | Count | Looks normal | NOT SURE | CAUTION | STOP | False alarm |
| --- | --- | --- | --- | --- | --- | --- |
| Money moved | 903 | 808 | 16 | 22 | 57 | 8.7% (likely 7–11%) |
| A code (OTP) | 81 | 50 | 0 | 0 | 31 | 38.3% (likely 28–49%) |
| Everything else: offers, reminders, notices | 420 | 144 | 93 | 123 | 60 | 43.6% (likely 39–48%) |
| **All** | 1404 | 1002 | 109 | 145 | 148 | 20.9% (likely 19–23%) |

What this does not show:

- Nobody labelled these messages. A message counts as genuine because its registered sender name belongs to a bank.
- They are from 2022, from delivery riders. They are not from older people, and banks have changed some wordings since.
- An offer with a link counts as a false alarm here when Samjho warns about it, although some care with such links is good advice.
- Almost all are in English.
