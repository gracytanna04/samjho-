# False alarms on genuine bank messages

Made by `npm run eval:genuine`. Rules only, no AI. Counts only: no message text is copied here.

399 messages in the wording of 46 Indian banks, cards and wallets, from the tests of the open-source app [PennyWise](https://github.com/sarim2000/pennywiseai-tracker) (AGPL-3.0).

| Messages | Count | Looks normal | NOT SURE | CAUTION | STOP | False alarm |
| --- | --- | --- | --- | --- | --- | --- |
| All | 399 | 101 | 110 | 61 | 127 | 47.1% (likely 42–52%) |
| Locked banks (never read) | 270 | 71 | 72 | 42 | 85 | 47.0% (likely 41–53%) |
| Study banks | 129 | 30 | 38 | 19 | 42 | 47.3% (likely 39–56%) |

The shapes in `src/engine/scamShape.ts` touch 1 of them.

What this does not show:

- These are the banks' own wordings with sample details, kept by app developers. They are not messages collected from people's phones, and some were edited to test the app.
- Nearly all are about money moving. KYC reminders, offers and account notices are rare here.
- All are in English.
