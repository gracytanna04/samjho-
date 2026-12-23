# Testing Samjho on real messages

Every other message set in this project was written by the team. This is the plan for real ones.

## What we have

| Set | What it is | What it can tell us |
| --- | --- | --- |
| `datasets/real/public-scams-india.json` | 1,884 real scams sent from Indian mobile numbers, from a public research set (CC BY 4.0) | How many real English scams get a warning |
| `datasets/private/messages.csv` | Messages our own testers agree to share. **Not collected yet.** | The same for Gujarati, and how often a genuine bank message gets a false alarm |

## How to collect

Use the collection sheet (the project owner has it). Its first tab has the steps and the words to ask with. In short:

- About 10 people, 5 scams and 5 genuine messages each. Try to make half of them Gujarati.
- Ask first. People pick the messages themselves.
- Before a message goes in the sheet, names become `NAME`, and the digits of OTPs, phones, accounts and cards become `0`.
- A second person, ideally from a bank, agrees on "scam" or "genuine" without seeing Samjho's answer.

## How to score

1. Download the **Messages** tab as CSV and save it as `datasets/private/messages.csv`. Git ignores that folder: **this repository is public, so collected messages must never be committed.**
2. Run `npm run eval:real`. It
   - cleans numbers, link codes and UPI names once more,
   - holds back rows with no permission, an unsure label, a repeat, or a name after "Dear" or "Mr". It cannot find every name, so a person still reads the sheet once,
   - prints which rows were held back or judged wrongly,
   - writes `docs/REAL_MESSAGES_TEST.md`, with counts only.

## Rules

- Do not change Samjho's rules to fit the collected messages or the **locked** half of the public set. Learn from the **study** half, write new examples in the tuning sets, fix against those, then run this again.
- While the first public set was being prepared, 14 messages from the whole set were looked at to understand the format, so a few of the locked ones may have been seen. The rules were not changed after that.
- 100 messages give a rough range, not an exact rate. The report prints the range.
