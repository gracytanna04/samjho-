# False alarms on bank messages from real phones

Made by `npm run eval:phones`. Rules only, no AI. Counts only: no message text is copied here.

4173 different wordings from 36 Indian banks and wallets, out of 100243 messages on 93 phones of delivery riders ([SMS-Data on Kaggle](https://www.kaggle.com/datasets/dshah1612/sms-data), CC0, 2022).

## Locked banks (15, never read)

| Messages | Count | Looks normal | NOT SURE | CAUTION | STOP | False alarm |
| --- | --- | --- | --- | --- | --- | --- |
| Money moved | 1145 | 376 | 150 | 159 | 460 | 54.1% (likely 51–57%) |
| A code (OTP) | 265 | 42 | 0 | 0 | 223 | 84.2% (likely 79–88%) |
| Everything else: offers, reminders, notices | 1359 | 8 | 181 | 799 | 371 | 86.1% (likely 84–88%) |
| **All** | 2769 | 426 | 331 | 958 | 1054 | 72.7% (likely 71–74%) |

## Study banks (21)

| Messages | Count | Looks normal | NOT SURE | CAUTION | STOP | False alarm |
| --- | --- | --- | --- | --- | --- | --- |
| Money moved | 903 | 372 | 254 | 157 | 120 | 30.7% (likely 28–34%) |
| A code (OTP) | 81 | 19 | 0 | 0 | 62 | 76.5% (likely 66–84%) |
| Everything else: offers, reminders, notices | 420 | 97 | 126 | 135 | 62 | 46.9% (likely 42–52%) |
| **All** | 1404 | 488 | 380 | 292 | 244 | 38.2% (likely 36–41%) |

What this does not show:

- Nobody labelled these messages. A message counts as genuine because its registered sender name belongs to a bank.
- They are from 2022, from delivery riders. They are not from older people, and banks have changed some wordings since.
- An offer with a link counts as a false alarm here when Samjho warns about it, although some care with such links is good advice.
- Almost all are in English.
