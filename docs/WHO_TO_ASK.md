# Who to ask, and what to send them

You need two kinds of help. They are different people.

## A. 5–8 people to try the app (user test, about 40 minutes plus 5 minutes the next day)

**Who fits**
- Age 55 or older, speaks Gujarati at home (one or two Hindi speakers is a bonus).
- Has a smartphone and uses WhatsApp or makes calls on it. They do **not** need to use UPI or online banking.
- A mix, roughly:
  - 2 who use UPI or online banking a little;
  - 2 or 3 who never do;
  - 1 or 2 who find reading hard or have weak eyesight;
  - at least 2 women and at least 2 men.

**Who to avoid for this test**
- Your own parents or grandparents as the *only* testers. They want to please you. One is fine, alongside people you don't know well.
- People who work, or worked, in IT or in a bank. Ask them to be reviewers (part B) instead.
- Anyone who lost money to a scam recently and is still upset. Talking about scam calls may distress them. Don't push.
- Anyone who can't give consent themselves.

**Where to find them**
- A senior citizens' club, satsang or temple group, or a morning-walk group in a park.
- Neighbours in your building or society.
- Friends' parents (ask your friends to introduce you).
- A local library or community hall.

**How many**: book 7 so that 5 actually happen. Same phone and same link for everyone if you can.

## B. Reviewers (no meeting needed, about 45 minutes on their own phone or laptop)

| Who | Checks | File to send |
| --- | --- | --- |
| 1 native Gujarati speaker who writes well (a teacher, a writer, someone who reads Gujarati newspapers daily) | The ~60 core Gujarati lines: natural? respectful to elders? clear? | `docs/CORE_REVIEW.csv` (Gujarati rows) |
| 1 person with banking experience (retired bank staff is ideal) | Are the safety lines correct and not frightening? | Same file, the Check, RUKO and OTP rows |
| 1 Hindi speaker and 1 Tamil speaker | The 7 lines each shown in the demo video | `docs/CORE_REVIEW.csv` (`hi` and `ta` rows), after the one-time translation run |

Reviewers write only **OK** or **Fix** and, for Fix, a better line. Afterwards you (or I) run
`node scripts/import-core-review.mjs reviewed.csv --reviewer "initials"`, which shows every change before saving.
Write their initials or first name only, never a full name, in the sheet.

## Messages you can send (WhatsApp or read on the phone)

### To a possible tester: Gujarati (draft: ask a Gujarati speaker to read it once)

> નમસ્તે 🙏 હું ___ છું. હું વડીલો માટે "સમજો" નામની એક ફોન એપ બનાવું છું. તે ગુજરાતીમાં બોલીને બેંકિંગ સમજાવે છે અને ફોન પરની છેતરપિંડીથી બચવામાં મદદ કરે છે.
> શું તમે લગભગ 40 મિનિટ આપી શકો? તમે એપને પ્રશ્ન પૂછશો અને જોશો કે તે સમજાય છે કે નહીં. અમે એપની પરીક્ષા કરીએ છીએ, તમારી નહીં.
> તમારું નામ ક્યાંય નહીં લખાય, અને તમારો અવાજ રેકોર્ડ નહીં થાય. તમારે કોઈ OTP, PIN કે ખાતાની માહિતી આપવાની નથી.
> આભાર રૂપે ₹300 નું રિચાર્જ આપીશ. ક્યારે અનુકૂળ રહેશે?

### To a possible tester: Hindi (draft: ask a Hindi speaker to read it once)

> नमस्ते 🙏 मैं ___ हूँ। मैं बुज़ुर्गों के लिए "समझो" नाम का एक फ़ोन ऐप बना रहा/रही हूँ। यह बोलकर बैंकिंग समझाता है और फ़ोन पर होने वाली धोखाधड़ी से बचने में मदद करता है।
> क्या आप लगभग 40 मिनट दे सकते हैं? आप ऐप से सवाल पूछेंगे और देखेंगे कि वह समझ आता है या नहीं। हम ऐप की जाँच कर रहे हैं, आपकी नहीं।
> आपका नाम कहीं नहीं लिखा जाएगा, और आपकी आवाज़ रिकॉर्ड नहीं होगी। आपको कोई OTP, PIN या खाते की जानकारी नहीं देनी है।
> धन्यवाद के रूप में ₹300 का रिचार्ज दूँगा/दूँगी। आपके लिए कब ठीक रहेगा?

### To a reviewer: English (works for all three reviewers)

> Hi ___, I'm building Samjho, a voice app that helps older people understand banking and avoid phone scams, in Gujarati first.
> Could you check about 60 short lines (about 45 minutes, on your own time)? The sheet has the English, the Gujarati (or Hindi/Tamil), and a link to hear it in the app.
> For each line just write **OK** or **Fix**, and for Fix a better way to say it. I'll credit you by initials only, unless you'd like your name used.
> Thank you!

## Before you send anything

- Fill in your name where it says ___ . Don't promise anything the kit doesn't (no "the bank approved this", no "it catches every scam").
- Give the ₹300 recharge whatever happens, even if they stop early.
- Keep the paper notes with participant codes (P1, P2…) only.
