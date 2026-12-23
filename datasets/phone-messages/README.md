# Bank messages from real phones

**Open [bank-wordings.csv](bank-wordings.csv)** in Excel, Google Sheets or on GitHub. It has 137 wordings from 12 Indian banks and wallets.

| Column | Meaning |
| --- | --- |
| Bank | The bank or wallet, from the registered sender name (for example `VM-CANBNK` is Canara Bank) |
| About | `money` (it moved), `code` (an OTP or a warning about OTPs) or `other` |
| Wording | The message, with personal details removed |
| Phones | How many of the 93 phones received this wording |

## Where it comes from

[SMS-Data on Kaggle](https://www.kaggle.com/datasets/dshah1612/sms-data), published under CC0: 100,243 messages (about 59,000 different ones) from
93 phones of delivery riders in India, 2022.

## Why the full file is not here

This project is public, and the original holds people's own messages: names, phone numbers, email addresses, balances and what they bought.
The licence allows copying it, but the people in it did not ask to be here. So:

- every number is `0`; links, emails and UPI IDs are `[link]`, `[email]` and `[upi id]`
- words that fewer than 8 phones received, and common Indian names, are `[hidden]`
- a wording is here only when at least 3 phones received it
- eight small banks are left out, because the test keeps them unread

## Use the full set

1. Download it from Kaggle and unzip it **outside** this project.
2. Test: `PHONE_SMS=<folder>/SMS-Data.csv npm run eval:phones` (writes [docs/PHONE_MESSAGES_TEST.md](../../docs/PHONE_MESSAGES_TEST.md), counts only)
3. Make this file again: `node scripts/make-phone-wordings.mjs <folder>/SMS-Data.csv`

## What it cannot tell you

- Nobody labelled the messages. They count as genuine because the sender name belongs to a bank.
- They are from delivery riders, not older people, and from 2022. Banks have changed some wordings since.
- Almost no bank message in it is in Gujarati, so it does not test Gujarati.
