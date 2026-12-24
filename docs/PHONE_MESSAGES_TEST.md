# False alarms on bank messages from real phones

Made by `npm run eval:phones`. Rules only, no AI. Counts only: no message text is copied here.

4173 different wordings from 36 Indian banks and wallets, out of 100243 messages on 93 phones of delivery riders ([SMS-Data on Kaggle](https://www.kaggle.com/datasets/dshah1612/sms-data), CC0, 2022).

## Locked banks (8, never read)

| Messages | Count | Looks normal | NOT SURE | CAUTION | STOP | False alarm |
| --- | --- | --- | --- | --- | --- | --- |
| Money moved | 118 | 37 | 66 | 1 | 14 | 12.7% (likely 8–20%) |
| A code (OTP) | 24 | 9 | 0 | 0 | 15 | 62.5% (likely 43–79%) |
| Everything else: offers, reminders, notices | 694 | 13 | 40 | 551 | 90 | 92.4% (likely 90–94%) |
| **All** | 836 | 59 | 106 | 552 | 119 | 80.3% (likely 77–83%) |

## Banks opened in the second and third round (7: SBI, HDFC, ICICI, Axis, Union, Paytm, Canara)

| Messages | Count | Looks normal | NOT SURE | CAUTION | STOP | False alarm |
| --- | --- | --- | --- | --- | --- | --- |
| Money moved | 1027 | 943 | 59 | 5 | 20 | 2.4% (likely 2–4%) |
| A code (OTP) | 241 | 188 | 0 | 0 | 53 | 22.0% (likely 17–28%) |
| Everything else: offers, reminders, notices | 665 | 85 | 299 | 150 | 131 | 42.3% (likely 39–46%) |
| **All** | 1933 | 1216 | 358 | 155 | 204 | 18.6% (likely 17–20%) |

## Study banks (21)

| Messages | Count | Looks normal | NOT SURE | CAUTION | STOP | False alarm |
| --- | --- | --- | --- | --- | --- | --- |
| Money moved | 903 | 831 | 18 | 5 | 49 | 6.0% (likely 5–8%) |
| A code (OTP) | 81 | 57 | 0 | 0 | 24 | 29.6% (likely 21–40%) |
| Everything else: offers, reminders, notices | 420 | 155 | 109 | 103 | 53 | 37.1% (likely 33–42%) |
| **All** | 1404 | 1043 | 127 | 108 | 126 | 16.7% (likely 15–19%) |

What this does not show:

- **Results on the banks we read say nothing about other banks.** Before any of them was read, the first round of fixes moved the 15 unread banks from 54.1% to 47.3% false alarms on money alerts. Expect that kind of result on a bank that is not in this list. The fourth round (official links, PIN notices) cut false alarms on the opened banks from 46.8% to 18.6%, and on the locked ones only from 82.1% to 80.3%.
- Nobody labelled these messages. A message counts as genuine because its registered sender name belongs to a bank.
- They are from 2022, from delivery riders. They are not from older people, and banks have changed some wordings since.
- An offer with a link counts as a false alarm here when Samjho warns about it, although some care with such links is good advice.
- Almost all are in English.
