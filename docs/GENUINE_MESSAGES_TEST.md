# False alarms on genuine bank messages

Made by `npm run eval:genuine`. Rules only, no AI. Counts only: no message text is copied here.

399 messages in the wording of 46 Indian banks, cards and wallets, from the tests of the open-source app [PennyWise](https://github.com/sarim2000/pennywiseai-tracker) (AGPL-3.0).

| Messages | Count | Looks normal | NOT SURE | CAUTION | STOP | False alarm |
| --- | --- | --- | --- | --- | --- | --- |
| All | 399 | 171 | 102 | 49 | 77 | 31.6% (likely 27–36%) |
| Locked banks (never read) | 270 | 94 | 77 | 36 | 63 | 36.7% (likely 31–43%) |
| Study banks | 129 | 77 | 25 | 13 | 14 | 20.9% (likely 15–29%) |

The shapes in `src/engine/scamShape.ts` touch 1 of them.

What this does not show:

- These are the banks' own wordings with sample details, kept by app developers. They are not messages collected from people's phones, and some were edited to test the app.
- Nearly all are about money moving. KYC reminders, offers and account notices are rare here.
- All are in English.
