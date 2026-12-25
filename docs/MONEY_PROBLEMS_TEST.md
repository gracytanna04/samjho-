# Ordinary money problems, not fraud

**What was wrong.** On 25 December 2026 the live site was asked 18 everyday questions it had been kept away from. "I sent money to the wrong
person by mistake" and an ATM that gave no cash both got the fraud steps: call 1930, block the card, freeze the account. Those two questions
showed the problem, so they are no longer an unseen test. No rule or test here copies them.

**What changed.** `src/engine/moneyProblem.ts` (fixed rules, no AI) recognises three kinds: money sent to the wrong place, an ATM without cash,
and a payment that failed or went twice. The person is told to go to their own bank and the payment app first. A sign of somebody else, or money
that nobody can explain, keeps the fraud steps. While a scam is being checked, nothing changes. Every new reply starts with "if nobody else was
involved" and ends with when to call 1930 and block the card, because no word list is complete.

**How well it works.** All sentences are synthetic, written by Claude, and the Gujarati is not reviewed. They say nothing about real users.

| Set | Ordinary problems recognised | Frauds kept away from these replies |
| --- | --- | --- |
| Written before the rules, by the same hand (not a fair test) | 28 / 29 | 21 / 21 |
| Second set, scored once | 7 / 20 | 15 / 20 |
| Rules made broader, then a third set, scored once | **12 / 18** | **12 / 16** |
| All of them after the last fixes (optimistic) | 62 / 67 | 57 / 57 |
| 1,884 real scam messages from `datasets/real/` | | 1,884 / 1,884 |

The third row is the honest one. A missed ordinary problem still gets the fraud steps or an answer from the AI. A missed fraud gets the bank's
steps together with "call 1930 right away and ask your bank to block your card and UPI". The next test needs sentences from real people.

**Where the steps come from.** The 5 days for an ATM without cash: RBI circular
[RBI/2019-20/67](https://www.rbi.org.in/scripts/NotificationUser.aspx?Id=11693&Mode=0) on failed transactions. A wrong transfer often needs the other
person's consent, so no reply promises the money back
([Ujjivan bank's guide](https://ujjivansfb.bank.in/banking-blogs/personal-finance/money-transfer-to-wrong-account-recovery)).

The AI's instructions also got two general rules: not every problem is fraud, and never send people to a number printed on the thing they just lost.
These have **not been tried with the real AI**.
