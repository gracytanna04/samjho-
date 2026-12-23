# False alarms on bank messages from real phones

Made by `npm run eval:phones`. Rules only, no AI. Counts only: no message text is copied here.

4173 different wordings from 36 Indian banks and wallets, out of 100243 messages on 93 phones of delivery riders ([SMS-Data on Kaggle](https://www.kaggle.com/datasets/dshah1612/sms-data), CC0, 2022).

## Locked banks (8, never read)

| Messages | Count | Looks normal | NOT SURE | CAUTION | STOP | False alarm |
| --- | --- | --- | --- | --- | --- | --- |
| Money moved | 118 | 33 | 64 | 3 | 18 | 17.8% (likely 12–26%) |
| A code (OTP) | 24 | 9 | 0 | 0 | 15 | 62.5% (likely 43–79%) |
| Everything else: offers, reminders, notices | 694 | 13 | 31 | 560 | 90 | 93.7% (likely 92–95%) |
| **All** | 836 | 55 | 95 | 563 | 123 | 82.1% (likely 79–85%) |

## Banks opened in the second and third round (7: SBI, HDFC, ICICI, Axis, Union, Paytm, Canara)

| Messages | Count | Looks normal | NOT SURE | CAUTION | STOP | False alarm |
| --- | --- | --- | --- | --- | --- | --- |
| Money moved | 1027 | 744 | 37 | 7 | 239 | 24.0% (likely 21–27%) |
| A code (OTP) | 241 | 67 | 0 | 0 | 174 | 72.2% (likely 66–77%) |
| Everything else: offers, reminders, notices | 665 | 67 | 114 | 210 | 274 | 72.8% (likely 69–76%) |
| **All** | 1933 | 878 | 151 | 217 | 687 | 46.8% (likely 45–49%) |

## Study banks (21)

| Messages | Count | Looks normal | NOT SURE | CAUTION | STOP | False alarm |
| --- | --- | --- | --- | --- | --- | --- |
| Money moved | 903 | 808 | 16 | 22 | 57 | 8.7% (likely 7–11%) |
| A code (OTP) | 81 | 51 | 0 | 0 | 30 | 37.0% (likely 27–48%) |
| Everything else: offers, reminders, notices | 420 | 144 | 93 | 123 | 60 | 43.6% (likely 39–48%) |
| **All** | 1404 | 1003 | 109 | 145 | 147 | 20.8% (likely 19–23%) |

What this does not show:

- **Results on the banks we read say nothing about other banks.** Before any of them was read, the first round of fixes moved the 15 unread banks from 54.1% to 47.3% false alarms on money alerts. Expect that kind of result on a bank that is not in this list.
- Nobody labelled these messages. A message counts as genuine because its registered sender name belongs to a bank.
- They are from 2022, from delivery riders. They are not from older people, and banks have changed some wordings since.
- An offer with a link counts as a false alarm here when Samjho warns about it, although some care with such links is good advice.
- Almost all are in English.
