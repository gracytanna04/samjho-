# Gujarati that a fluent speaker should check first

**None of this wording has been reviewed.** Claude wrote it on 22 December 2026 and no fluent speaker has read it. The lines a person hears in a dangerous moment come first.

To review: open [REVIEW_SHEET.csv](REVIEW_SHEET.csv) in a spreadsheet, find the row by its id, correct `gujarati_text` if needed, fill in `reviewer` and `status`, then run `node scripts/import-review-sheet.mjs`. Lines whose id starts with `scan.` or `safety.` also need somebody who knows banking.

Please look at these points in particular:

- Is each instruction impossible to misunderstand (do not tell, do not tap, call the bank)?
- **ખાતરી નથી** as the word for NOT SURE and **સામાન્ય લાગે છે** for SAFE-LOOKING: could anybody hear the second one as “this is safe”?
- “કહી શકતો નથી” and “વાંચી ન શક્યો” are masculine forms, but the voice is a woman's. Should Samjho speak in a neutral or feminine form?
- Would a 70-year-old in a village know the words સ્ક્રીનશૉટ, ઍપ, લિંક, પાસબુક as written here?

## Plainest answers and everyday bank words (64)

Said when somebody asks the same thing again, finds a lesson hard, or asks about a bank word that has no lesson. Two people should read these: a fluent speaker (are the sentences really simple?) and somebody who knows banking (are they right?).

| Id | English | Gujarati draft |
| --- | --- | --- |
| `safety.basics.knownIntro` | You have learnt this before. Here is a quick reminder. | આ તમે પહેલાં શીખ્યા છો. ટૂંકમાં ફરી યાદ કરીએ. |
| `safety.basics.notTheSame` | {1} and {2} are two different things. | {1} અને {2} બે અલગ વસ્તુ છે. |
| `safety.basics.askSomeone` | It is fine to ask as often as you like. You can also ask someone you trust at home, or at your bank branch. | જેટલી વાર પૂછવું હોય તેટલી વાર પૂછો. ઘરમાં વિશ્વાસુ વ્યક્તિને કે બેંકની શાખામાં પણ પૂછી શકો. |
| `safety.basics.plain.otp` | OTP is a secret number. The bank sends it to your phone. It works only once. It is only for you. Tell nobody. | OTP એક ગુપ્ત નંબર છે. બેંક તે તમારા ફોન પર મોકલે છે. તે એક જ વાર ચાલે છે. તે ફક્ત તમારા માટે છે. કોઈને ન કહો. |
| `safety.basics.plain.upi-pin` | The PIN is a secret number. You type it to send money. Then your money goes out. To get money, no PIN is needed. Tell nobody your PIN. | PIN એક ગુપ્ત નંબર છે. પૈસા મોકલવા તે નાખો છો. પછી તમારા પૈસા જાય છે. પૈસા લેવા PIN જોઈતો નથી. PIN કોઈને ન કહો. |
| `safety.basics.plain.kyc` | KYC means the bank checks who you are. You show your Aadhaar or PAN. You do it at the bank. Not on a phone call. Not on a link. | KYC એટલે બેંક તમારી ઓળખ તપાસે. તમે આધાર કે PAN બતાવો છો. આ કામ બેંકમાં થાય. ફોન પર નહીં. લિંક પર નહીં. |
| `safety.basics.plain.cvv` | Turn your card over. You see three small numbers. That is the CVV. It is secret. Tell nobody. | તમારું કાર્ડ ઊંધું કરો. ત્રણ નાના આંકડા દેખાશે. તે CVV છે. તે ગુપ્ત છે. કોઈને ન કહો. |
| `safety.basics.plain.account-blocked` | A message says your account will close. Do not be afraid. Do not press the link. Call your bank yourself. The number is on your passbook. | મેસેજ કહે છે કે ખાતું બંધ થશે. ડરશો નહીં. લિંક ન દબાવો. બેંકને જાતે ફોન કરો. નંબર પાસબુક પર છે. |
| `safety.basics.plain.upi-collect` | Someone asks for money on your phone. If you press Pay, your money goes out. Did you not ask for it? Press Decline. | કોઈ તમારા ફોન પર પૈસા માંગે છે. Pay દબાવશો તો તમારા પૈસા જશે. તમે કંઈ મંગાવ્યું નથી? તો Decline દબાવો. |
| `safety.basics.plain.qr-scam` | A QR is a square picture. You scan it to pay. Your money goes out. To get money, you scan nothing. | QR એક ચોરસ ચિત્ર છે. પૈસા આપવા તે સ્કેન કરો છો. તમારા પૈસા જાય છે. પૈસા લેવા કંઈ સ્કેન કરવાનું નથી. |
| `safety.basics.plain.screen-share` | Some apps show your phone to another person. They can see everything. They can see your secret numbers. Do not install an app for a caller. | અમુક ઍપ તમારો ફોન બીજાને બતાવે છે. તેને બધું દેખાય છે. તમારા ગુપ્ત નંબર પણ દેખાય છે. ફોન કરનારના કહેવાથી ઍપ ન નાખો. |
| `safety.basics.plain.fake-loan-app` | Some loan apps are fake. They take your photos and phone numbers. Then they scare you. Ask your bank for a loan. | અમુક લોન ઍપ ખોટી હોય છે. તે તમારા ફોટા અને નંબર લઈ લે છે. પછી ડરાવે છે. લોન માટે બેંકને પૂછો. |
| `safety.basics.plain.sim-swap` | Your phone number is linked to your bank. A thief can take your number. Then your phone has no network. Call your bank quickly. | તમારો ફોન નંબર બેંક સાથે જોડાયેલો છે. ચોર તમારો નંબર લઈ શકે છે. ત્યારે ફોનમાં નેટવર્ક જતું રહે છે. જલદી બેંકને ફોન કરો. |
| `safety.basics.plain.fake-customer-care` | Do not search the internet for a bank's number. It can be a thief's number. Look at your passbook. Look at your card. Call that number. | બેંકનો નંબર ઇન્ટરનેટ પર ન શોધો. તે ચોરનો નંબર હોઈ શકે. તમારી પાસબુક જુઓ. તમારું કાર્ડ જુઓ. તે નંબર પર ફોન કરો. |
| `safety.basics.plain.digital-arrest` | Police do not arrest anyone on a video call. Police do not ask for money on the phone. It is a lie. Cut the call. Tell your family. | પોલીસ વીડિયો કૉલ પર ધરપકડ કરતી નથી. પોલીસ ફોન પર પૈસા માંગતી નથી. આ જૂઠું છે. ફોન કાપી નાખો. ઘરમાં કહો. |
| `safety.basics.plain.fake-kyc-link` | A message says do your KYC. It has a link. Do not press it. Go to your bank. Ask them there. | મેસેજ કહે છે KYC કરો. તેમાં લિંક છે. તે ન દબાવો. તમારી બેંકમાં જાઓ. ત્યાં પૂછો. |
| `safety.basics.words.ifsc.title` | IFSC | IFSC |
| `safety.basics.words.ifsc.say` | IFSC is a code for your bank branch. When someone sends you money, the code tells the bank which branch your account is in. It is not your account number. You will find it printed in your passbook and on your cheques. It is not a secret. | IFSC તમારી બેંકની શાખાનો કોડ છે. કોઈ તમને પૈસા મોકલે, ત્યારે આ કોડથી ખબર પડે કે તમારું ખાતું કઈ શાખામાં છે. તે તમારો ખાતા નંબર નથી. તે પાસબુક અને ચેક પર છાપેલો હોય છે. તે ગુપ્ત નથી. |
| `safety.basics.words.ifsc.plain` | Every bank branch has a code. That code is the IFSC. It is in your passbook. It is not secret. | દરેક બેંક શાખાનો એક કોડ હોય છે. તે કોડ IFSC છે. તે પાસબુકમાં છે. તે ગુપ્ત નથી. |
| `safety.basics.words.ifsc.example` | Think of a letter. Your account number is your house number. The IFSC is the pin code of your branch area. The letter needs both. | ટપાલનો વિચાર કરો. ખાતા નંબર એટલે તમારા ઘરનો નંબર. IFSC એટલે તમારી શાખાના વિસ્તારનો પિનકોડ. ટપાલ પહોંચવા બંને જોઈએ. |
| `safety.basics.words.nominee.title` | Nominee | નોમિની |
| `safety.basics.words.nominee.say` | A nominee is the person you name so that the bank can hand over your money to them after you pass away. While you are alive, the nominee cannot take out your money. You can add or change a nominee at your branch. | નોમિની એટલે તમે જેનું નામ લખાવો તે વ્યક્તિ. તમારા અવસાન પછી બેંક તમારા પૈસા તેને સોંપી શકે. તમે જીવતા હો ત્યાં સુધી નોમિની તમારા પૈસા કાઢી શકતો નથી. નોમિનીનું નામ શાખામાં જઈને ઉમેરી કે બદલી શકાય. |
| `safety.basics.words.nominee.plain` | You tell the bank one name. That is your nominee. After you pass away, the bank gives the money to them. Not before. | તમે બેંકને એક નામ આપો છો. તે નોમિની છે. તમારા અવસાન પછી બેંક તેને પૈસા આપે. તે પહેલાં નહીં. |
| `safety.basics.words.nominee.example` | Think of leaving your cupboard key with your daughter for later. The cupboard is still yours today. Only after you pass away does she open it. | વિચારો કે તમે કબાટની ચાવી દીકરીને પછી માટે સાચવવા આપી. આજે કબાટ તમારું જ છે. તમારા અવસાન પછી જ તે ખોલે. |
| `safety.basics.words.passbook.title` | Passbook | પાસબુક |
| `safety.basics.words.passbook.say` | A passbook is a small book from your bank. It is a record of the money that came in and went out, and how much is left. The money itself stays in the bank, not in the book. Your account number and the bank's phone number are also in it. | પાસબુક બેંક તરફથી મળતી નાની ચોપડી છે. કેટલા પૈસા આવ્યા, કેટલા ગયા અને કેટલા બાકી છે, તેની તેમાં નોંધ હોય છે. પૈસા ચોપડીમાં નહીં, બેંકમાં હોય છે. તમારો ખાતા નંબર અને બેંકનો ફોન નંબર પણ તેમાં હોય છે. |
| `safety.basics.words.passbook.plain` | It is a small book. Your money in and money out are written there. The money is in the bank. Keep the book safe. | તે એક નાની ચોપડી છે. તેમાં પૈસાનો હિસાબ લખેલો છે. પૈસા બેંકમાં છે. ચોપડી સાચવીને રાખો. |
| `safety.basics.words.passbook.example` | Think of the notebook at your milk shop. It has a record of each day's milk. The milk is not in the notebook. A passbook is like that for money. | દૂધવાળાની ડાયરીનો વિચાર કરો. તેમાં રોજના દૂધનો હિસાબ હોય છે. દૂધ ડાયરીમાં નથી હોતું. પાસબુક પૈસા માટે એવી જ ડાયરી છે. |
| `safety.basics.words.cheque.title` | Cheque | ચેક |
| `safety.basics.words.cheque.say` | A cheque is a paper that tells your bank to pay someone from your account. You write the name, the amount and the date, and you sign it. Never sign an empty cheque, because someone else could fill in any amount. | ચેક એ કાગળ છે જે તમારી બેંકને કહે છે કે તમારા ખાતામાંથી કોઈને પૈસા આપો. તમે નામ, રકમ અને તારીખ લખો છો અને સહી કરો છો. કોરા ચેક પર ક્યારેય સહી ન કરો, કારણ કે બીજું કોઈ ગમે તે રકમ લખી શકે. |
| `safety.basics.words.cheque.plain` | A cheque is a paper for paying. You write a name and an amount. You sign it. The bank pays. Never sign an empty one. | ચેક પૈસા આપવાનો કાગળ છે. તમે નામ અને રકમ લખો છો. તમે સહી કરો છો. બેંક પૈસા આપે છે. કોરા ચેક પર સહી ન કરો. |
| `safety.basics.words.cheque.example` | Think of a note to your shopkeeper: give this man 500 rupees from my money. A cheque is such a note to your bank. | વિચારો કે તમે દુકાનદારને ચિઠ્ઠી લખો: આ ભાઈને મારા પૈસામાંથી 500 રૂપિયા આપો. ચેક એટલે બેંકને લખેલી એવી ચિઠ્ઠી. |
| `safety.basics.words.atm.title` | ATM | ATM |
| `safety.basics.words.atm.say` | An ATM is a machine that gives you cash from your own account. You put in your card and type your card's PIN. Cover the buttons with your hand while you type. If you need help, ask the guard or bank staff, but never tell anyone the PIN. | ATM એ મશીન છે જેમાંથી તમારા પોતાના ખાતાના રોકડા પૈસા મળે છે. તમે કાર્ડ નાખો છો અને કાર્ડનો PIN દબાવો છો. PIN દબાવતી વખતે હાથથી ઢાંકો. મદદ જોઈએ તો ગાર્ડ કે બેંકના માણસને પૂછો, પણ PIN કોઈને ન કહો. |
| `safety.basics.words.atm.plain` | It is a money machine. You put in your card. You type your PIN. Cash comes out. Hide your PIN with your hand. | તે પૈસાનું મશીન છે. તમે કાર્ડ નાખો છો. PIN દબાવો છો. રોકડા બહાર આવે છે. PIN હાથથી ઢાંકો. |
| `safety.basics.words.atm.example` | Think of your own cupboard kept in the market. The card opens the door. The PIN is the lock. So only you should know it. | વિચારો કે તમારું પોતાનું કબાટ બજારમાં મૂક્યું છે. કાર્ડથી દરવાજો ખૂલે. PIN તેનું તાળું છે. એટલે તે ફક્ત તમને જ ખબર હોવી જોઈએ. |
| `safety.basics.words.debit-card.title` | Debit card | ડેબિટ કાર્ડ |
| `safety.basics.words.debit-card.say` | A debit card uses the money that is already in your bank account. You can take out cash with it or pay in a shop, and the money goes from your account at once. If the card is lost, call your bank quickly to block it. | ડેબિટ કાર્ડ તમારા ખાતામાં પડેલા પૈસા વાપરે છે. તેનાથી રોકડા કાઢી શકાય કે દુકાને ચૂકવી શકાય, અને પૈસા તરત ખાતામાંથી જાય છે. કાર્ડ ખોવાય તો બંધ કરાવવા તરત બેંકને ફોન કરો. |
| `safety.basics.words.debit-card.plain` | This card uses your own money. You pay with it. Your money goes down at once. If it is lost, call the bank. | આ કાર્ડ તમારા પોતાના પૈસા વાપરે છે. તમે તેનાથી ચૂકવો છો. ખાતામાંથી તરત પૈસા જાય છે. ખોવાય તો બેંકને ફોન કરો. |
| `safety.basics.words.debit-card.example` | Think of your own purse. You can spend only what is inside. A debit card is a purse joined to your bank account. | તમારા પાકીટનો વિચાર કરો. અંદર હોય તેટલા જ પૈસા વાપરી શકો. ડેબિટ કાર્ડ બેંક ખાતા સાથે જોડાયેલું પાકીટ છે. |
| `safety.basics.words.credit-card.title` | Credit card | ક્રેડિટ કાર્ડ |
| `safety.basics.words.credit-card.say` | A credit card lets you buy now with the bank's money and pay the bank back later. A bill comes every month. If you do not pay the full bill on time, the bank adds extra charges, and these can grow quickly. | ક્રેડિટ કાર્ડથી તમે અત્યારે બેંકના પૈસાથી ખરીદો છો અને પછી બેંકને પાછા આપો છો. દર મહિને બિલ આવે છે. સમયસર પૂરું બિલ ન ભરો તો બેંક વધારાના પૈસા લે છે, અને તે ઝડપથી વધી શકે છે. |
| `safety.basics.words.credit-card.plain` | This card uses the bank's money. You must give it back. A bill comes each month. Pay late, and you pay more. | આ કાર્ડ બેંકના પૈસા વાપરે છે. તે પાછા આપવાના હોય છે. દર મહિને બિલ આવે છે. મોડું ભરો તો વધારે ભરવું પડે. |
| `safety.basics.words.credit-card.example` | Think of buying from your grocer on credit. You take things today and pay at the end of the month. The grocer here is the bank. | કરિયાણાની દુકાને ઉધારનો વિચાર કરો. આજે વસ્તુ લો છો, મહિનાના અંતે પૈસા આપો છો. અહીં દુકાનદારની જગ્યાએ બેંક છે. |
| `safety.basics.words.fd.title` | FD | FD |
| `safety.basics.words.fd.say` | FD means fixed deposit. You leave some money with the bank for a fixed time, and the bank pays you extra money for it, called interest. If you take it out early, you usually get less interest. Your branch can tell you today's rate. | FD એટલે ફિક્સ ડિપોઝિટ. તમે નક્કી કરેલા સમય માટે બેંકમાં પૈસા મૂકો છો, અને બેંક તેના પર વધારાના પૈસા આપે છે, જેને વ્યાજ કહે છે. વહેલા કાઢો તો સામાન્ય રીતે ઓછું વ્યાજ મળે. આજનો દર તમારી શાખા કહેશે. |
| `safety.basics.words.fd.plain` | You give the bank some money to keep. You leave it for some time. The bank gives it back with a little more. | તમે બેંકને થોડા પૈસા સાચવવા આપો છો. તે થોડો સમય રહેવા દો છો. બેંક થોડા વધારે કરીને પાછા આપે છે. |
| `safety.basics.words.fd.example` | Think of planting a mango tree. You leave it alone for some years. Then it gives you fruit. The fruit is the interest. | આંબો વાવવાનો વિચાર કરો. થોડાં વર્ષ તેને રહેવા દો છો. પછી તે ફળ આપે છે. તે ફળ એટલે વ્યાજ. |
| `safety.basics.words.interest.title` | Interest | વ્યાજ |
| `safety.basics.words.interest.say` | Interest is extra money paid for using someone's money. When you keep money in the bank, the bank pays you interest. When you take a loan, you pay interest to the bank. | વ્યાજ એટલે કોઈના પૈસા વાપરવા બદલ આપવાના વધારાના પૈસા. તમે બેંકમાં પૈસા રાખો, તો બેંક તમને વ્યાજ આપે છે. તમે લોન લો, તો તમે બેંકને વ્યાજ આપો છો. |
| `safety.basics.words.interest.plain` | Interest is a little extra money. Keep money in the bank, and you get it. Take a loan, and you pay it. | વ્યાજ એટલે થોડા વધારાના પૈસા. બેંકમાં પૈસા રાખો તો મળે. લોન લો તો આપવા પડે. |
| `safety.basics.words.interest.example` | Think of rent. If someone uses your room, they pay you rent. Interest is rent for money. | ભાડાનો વિચાર કરો. કોઈ તમારો ઓરડો વાપરે તો ભાડું આપે છે. વ્યાજ એટલે પૈસાનું ભાડું. |
| `safety.basics.words.emi.title` | EMI | EMI |
| `safety.basics.words.emi.say` | An EMI is the fixed amount you pay every month to give back a loan. Each payment covers a part of the loan and some interest. If you miss one, the bank can add a charge, so keep enough money in your account on that day. | EMI એટલે લોન પાછી આપવા દર મહિને ભરવાનો નક્કી હપ્તો. દરેક હપ્તામાં લોનનો થોડો ભાગ અને થોડું વ્યાજ હોય છે. હપ્તો ચૂકો તો બેંક દંડ લઈ શકે, એટલે તે દિવસે ખાતામાં પૂરતા પૈસા રાખો. |
| `safety.basics.words.emi.plain` | You took a loan. You give it back bit by bit. You pay the same amount each month. That is the EMI. | તમે લોન લીધી. તે થોડી થોડી પાછી આપો છો. દર મહિને સરખી રકમ ભરો છો. તે EMI છે. |
| `safety.basics.words.emi.example` | Think of buying a fridge and paying the shop a little every month until it is all paid. Each monthly payment is an EMI. | વિચારો કે ફ્રિજ લીધું અને દુકાનદારને દર મહિને થોડા પૈસા આપો છો, પૂરા થાય ત્યાં સુધી. તે દરેક હપ્તો EMI છે. |
| `safety.basics.words.balance.title` | Balance | બેલેન્સ |
| `safety.basics.words.balance.say` | Your balance is how much money is in your account right now. You can see it in your passbook, in your bank's own app or at an ATM. Checking your balance is not the same as sending money. Do not tell it to callers. | બેલેન્સ એટલે અત્યારે તમારા ખાતામાં કેટલા પૈસા છે. તે પાસબુકમાં, બેંકની પોતાની ઍપમાં કે ATM પર જોઈ શકાય. બેલેન્સ જોવું અને પૈસા મોકલવા, એ બે અલગ કામ છે. ફોન કરનારને બેલેન્સ ન કહો. |
| `safety.basics.words.balance.plain` | Balance means the money you have left. It is in your bank account. Your passbook shows it. | બેલેન્સ એટલે તમારા બાકી પૈસા. તે બેંકના ખાતામાં છે. પાસબુકમાં તે દેખાય છે. |
| `safety.basics.words.balance.example` | Think of counting the notes left in your purse in the evening. That count is your balance. | વિચારો કે સાંજે તમે પાકીટમાં બચેલી નોટો ગણો છો. તે ગણતરી એટલે તમારું બેલેન્સ. |
| `safety.basics.words.netbanking.title` | Net banking | નેટ બેંકિંગ |
| `safety.basics.words.netbanking.say` | Net banking means doing your bank work on the internet, such as seeing your balance or sending money. You log in with a user name and a password. Type the bank's address yourself, never open it from a message, and never tell anyone the password. | નેટ બેંકિંગ એટલે ઇન્ટરનેટ પર બેંકનું કામ કરવું, જેમ કે બેલેન્સ જોવું કે પૈસા મોકલવા. તમે યુઝર નેમ અને પાસવર્ડથી ખોલો છો. બેંકનું સરનામું જાતે લખો, મેસેજમાંથી ન ખોલો, અને પાસવર્ડ કોઈને ન કહો. |
| `safety.basics.words.netbanking.plain` | It is your bank on a phone or computer. You open it with a password. The password is secret. Tell nobody. | તે ફોન કે કમ્પ્યુટર પર તમારી બેંક છે. તે પાસવર્ડથી ખૂલે છે. પાસવર્ડ ગુપ્ત છે. કોઈને ન કહો. |
| `safety.basics.words.netbanking.example` | Think of a bank counter inside your own house. The password is the key to the door. So give the key to nobody. | વિચારો કે બેંકની બારી તમારા ઘરમાં જ છે. પાસવર્ડ તેના દરવાજાની ચાવી છે. એટલે ચાવી કોઈને ન આપો. |

## Help for people new to phones (8)

The word on the Home button, the spoken tour of Home, and the picture guide to copying a message. Please check that the colour words (પીળું, ગુલાબી, લીલું) match what people would call the tiles.

| Id | English | Gujarati draft |
| --- | --- | --- |
| `easy.homeLabel` | Home | હોમ |
| `easy.tourBtn` | Hear what I can do | હું શું કરી શકું, સાંભળો |
| `easy.tourSpoken` | Here is what you can do. The big yellow button: talk to me, and ask anything about banking. The pink box: check a call or message that worries you. The green box: learn banking words, one at a time. If you feel worried, press the red RUKO button at the bottom. | તમે આ કરી શકો છો. મોટું પીળું બટન: મારી સાથે વાત કરો અને બેંક વિશે કંઈ પણ પૂછો. ગુલાબી ખાનું: ચિંતા કરાવતો ફોન કે મેસેજ તપાસો. લીલું ખાનું: બેંકના શબ્દો એક પછી એક શીખો. ચિંતા થાય તો નીચેનું લાલ RUKO બટન દબાવો. |
| `easy.copyHelpTitle` | How do I copy a message? | મેસેજ કૉપી કેવી રીતે કરું? |
| `easy.copySteps.0` | Open the message. Press and hold it with your finger. | મેસેજ ખોલો. તેના પર આંગળી દબાવી રાખો. |
| `easy.copySteps.1` | Tap Copy. | કૉપી દબાવો. |
| `easy.copySteps.2` | Come back here. Tap Paste, or press and hold the box and tap Paste. | અહીં પાછા આવો. પેસ્ટ દબાવો, અથવા ખાના પર આંગળી દબાવી રાખી પેસ્ટ દબાવો. |
| `easy.copyOr` | Hard to do? Just tell me what happened in your own words. | અઘરું લાગે છે? જે થયું તે તમારા શબ્દોમાં કહો. |

## Lessons told with the learner's own people (49)

Each lesson's everyday example can name somebody the learner added, such as a grandson or a neighbour. `{name}` is the person's name and `{who}` is the relation plus the name (for example તમારો પૌત્ર રાજુ). Please check two things: that the possessive (તમારો / તમારી / તમારા / તમારાં) agrees with each relation, and that each sentence still reads naturally with a short name filled in. The stories also need somebody who knows banking.

| Id | English | Gujarati draft |
| --- | --- | --- |
| `personal.story.otp` | When you pay for something yourself, the bank sends a one-time code to make sure it is really you. If anyone calls and asks for that code, even if they say {name} sent them, say no. Call {who} yourself, then your bank. | તમે જાતે પેમેન્ટ કરો ત્યારે બેંક એક વખતનો કોડ મોકલે છે, જેથી ખાતરી થાય કે એ તમે જ છો. કોઈ ફોન કરીને એ કોડ માંગે, ભલે કહે કે {name}એ મોકલ્યા છે, તો ના પાડો. જાતે {name}ને અને પછી બેંકને ફોન કરો. |
| `personal.story.upi-pin` | Your UPI PIN is like the key to your cupboard. When {who} sends you money, you don't type any PIN to receive it. You only type it when you are paying. | તમારો UPI PIN તમારા કબાટની ચાવી જેવો છે. {who} તમને પૈસા મોકલે, તો લેવા માટે કોઈ PIN નાખવાનો હોતો નથી. PIN ફક્ત પૈસા આપતી વખતે જ નખાય. |
| `personal.story.kyc` | KYC is the bank checking that you are really you, the way {name} knows your voice on the phone. Do it only at your branch or in the bank's own app, never through a link someone sends. | KYC એટલે બેંક ખાતરી કરે કે તમે જ તમે છો, જેમ {name} ફોન પર તમારો અવાજ ઓળખી લે. KYC ફક્ત શાખામાં કે બેંકની સાચી એપમાં કરો, કોઈએ મોકલેલી લિંકથી ક્યારેય નહીં. |
| `personal.story.cvv` | The 3 numbers on the back of your card are like the code to your front-door lock. Never tell them to a caller. Even {name} never needs them from you. | કાર્ડની પાછળના 3 આંકડા ઘરના તાળાના કોડ જેવા છે. ફોન કરનારને એ ક્યારેય ન કહો. {name}ને પણ એની જરૂર નથી. |
| `personal.story.account-blocked` | If a caller says your account will be blocked tonight, stop. Put the phone down and call your bank on the number in your passbook. Ask {name} to sit with you if you like. | કોઈ ફોન પર કહે કે આજે રાત્રે તમારું ખાતું બ્લોક થશે, તો રોકાઓ. ફોન મૂકી દો અને પાસબુક પરના નંબર પર બેંકને જાતે ફોન કરો. ગમે તો {name}ને સાથે બેસાડો. |
| `personal.story.upi-collect` | When {who} sends you money, it simply arrives. A request that asks you to approve and type your PIN takes money out of your account. | {who} તમને પૈસા મોકલે, તો પૈસા સીધા આવી જાય છે. જે વિનંતી "મંજૂર કરો" અને PIN નાખવાનું કહે, તે તમારા ખાતામાંથી પૈસા લઈ જાય છે. |
| `personal.story.qr-scam` | Scanning a QR code is for paying. If someone says "scan this and you will get money", it is a trick. When {name} sends you money, you never scan anything. | QR કોડ સ્કેન કરવો એટલે પૈસા આપવા. કોઈ કહે કે "આ સ્કેન કરો, પૈસા મળશે", તો તે છેતરપિંડી છે. {name} પૈસા મોકલે ત્યારે તમારે કંઈ સ્કેન કરવાનું હોતું નથી. |
| `personal.story.screen-share` | A screen-sharing app lets someone see your whole phone, like a stranger reading over your shoulder. If you need help, ask {name} to help in person. Never install an app because a caller asked. | સ્ક્રીન શેર એપથી સામેવાળો તમારો આખો ફોન જોઈ શકે, જાણે કોઈ અજાણ્યું તમારા ખભા પરથી વાંચતું હોય. મદદ જોઈએ તો {name}ને રૂબરૂ બોલાવો. ફોન કરનારના કહેવાથી કોઈ એપ ન નાખો. |
| `personal.story.fake-loan-app` | A real loan never asks for a fee first. If an app asks for money, or for all your photos and contacts, show it to {name} before you do anything. | સાચી લોનમાં પહેલાં ફી ભરવાની હોતી નથી. કોઈ એપ પહેલાં પૈસા, કે તમારા બધા ફોટા અને નંબર માંગે, તો કંઈ કરતાં પહેલાં {name}ને બતાવો. |
| `personal.story.sim-swap` | If your phone suddenly loses signal and it does not come back, call your mobile company and your bank quickly. Borrow a phone from {name} if you need to. | ફોનનું નેટવર્ક અચાનક જતું રહે અને પાછું ન આવે, તો તરત મોબાઇલ કંપની અને બેંકને ફોન કરો. જરૂર પડે તો {name}નો ફોન લઈને કરો. |
| `personal.story.fake-customer-care` | A number found on Google can be fake. Take your bank's number from your card or passbook. Ask {name} to help you save the real number in your phone today. | Google પર મળેલો નંબર ખોટો હોઈ શકે. બેંકનો નંબર કાર્ડ કે પાસબુક પરથી જ લો. આજે જ {name}ની મદદથી સાચો નંબર ફોનમાં સાચવી લો. |
| `personal.story.digital-arrest` | Real police never arrest anyone on a video call or ask for money to "close a case". If you get a call like this, hang up and tell {name} straight away. Scammers say "tell no one" for a reason. | સાચી પોલીસ વીડિયો કૉલ પર કોઈની ધરપકડ કરતી નથી, કે "કેસ બંધ કરવા" પૈસા માંગતી નથી. આવો ફોન આવે તો ફોન મૂકી દો અને તરત {name}ને કહો. છેતરનારા એટલે જ કહે છે કે કોઈને ન કહેતા. |
| `personal.story.fake-kyc-link` | If a message says "update your KYC or your account closes", don't open the link. Show the message to {name}, or go to your branch. | મેસેજ આવે કે "KYC કરો નહીં તો ખાતું બંધ થશે", તો લિંક ન ખોલો. એ મેસેજ {name}ને બતાવો, કે શાખામાં જાઓ. |
| `personal.setupTitle` | Who is in your life? | તમારા જીવનમાં કોણ કોણ છે? |
| `personal.setupBody` | Tell me a few names, like a grandchild or a neighbour. I'll explain banking with them in the story, so it feels familiar. | થોડાં નામ કહો, જેમ કે પૌત્ર કે પાડોશી. હું વાર્તામાં એમના નામથી બેંકિંગ સમજાવીશ, જેથી વાત જાણીતી લાગે. |
| `personal.setupPrivacy` | Names stay only on this phone. They are never sent anywhere, and never read aloud. | નામ ફક્ત આ ફોનમાં જ રહે છે. ક્યાંય મોકલાતાં નથી, અને મોટેથી વંચાતાં નથી. |
| `personal.nameLabel` | Name | નામ |
| `personal.namePlaceholder` | e.g. Raju | દા.ત. રાજુ |
| `personal.relationLabel` | Who is this? | એ તમારા કોણ છે? |
| `personal.relations.grandson` | Grandson | પૌત્ર |
| `personal.relations.granddaughter` | Granddaughter | પૌત્રી |
| `personal.relations.son` | Son | દીકરો |
| `personal.relations.daughter` | Daughter | દીકરી |
| `personal.relations.husband` | Husband | પતિ |
| `personal.relations.wife` | Wife | પત્ની |
| `personal.relations.friend` | Friend | મિત્ર |
| `personal.relations.neighbour` | Neighbour | પાડોશી |
| `personal.add` | Add | ઉમેરો |
| `personal.addAnother` | Add one more | એક વધુ ઉમેરો |
| `personal.done` | Done | થઈ ગયું |
| `personal.remove` | Remove | કાઢી નાખો |
| `personal.edit` | Change | બદલો |
| `personal.later` | Not now | હમણાં નહીં |
| `personal.peopleTitle` | Your people | તમારા લોકો |
| `personal.withPerson` | With {1} | {1} સાથે સમજો |
| `personal.withSomeone` | With someone you know | કોઈ જાણીતા સાથે સમજો |
| `personal.addPeopleCta` | Add your family, and I'll explain with them | પરિવારનાં નામ ઉમેરો, હું એમની સાથે સમજાવીશ |
| `personal.gameTitle` | Quick game: true or false? | નાની રમત: સાચું કે ખોટું? |
| `personal.gameHint` | Tap your answer. There is no score to lose. | તમારો જવાબ દબાવો. અહીં કોઈ માર્ક કપાતા નથી. |
| `personal.trueBtn` | True | સાચું |
| `personal.falseBtn` | False | ખોટું |
| `personal.right` | Yes, that's right! | હા, બરાબર! |
| `personal.notQuite` | Not quite. | થોડું ચૂકી ગયા. |
| `personal.itIsTrue` | This one is true. | આ વાત સાચી છે. |
| `personal.itIsFalse` | This one is false. | આ વાત ખોટી છે. |
| `personal.gameDone` | {1} of {2} right. Well done for trying them all. | {2}માંથી {1} સાચા. બધા પ્રયત્ન કર્યા, શાબાશ! |
| `personal.guideSays` | Samjho says | સમજો કહે છે |
| `personal.privacyPeopleTitle` | Names of your family and friends | તમારા પરિવાર અને મિત્રોનાં નામ |
| `personal.privacyPeople` | If you add names for lessons, they are kept only in this phone's browser. They are not sent to the AI or to any server, and the Listen button reads the story without the name. Deleting all data on the settings page removes them. | પાઠ માટે તમે જે નામ ઉમેરો, તે ફક્ત આ ફોનના બ્રાઉઝરમાં જ રહે છે. એ AI કે કોઈ સર્વરને મોકલાતાં નથી, અને સાંભળો બટન વાર્તા નામ વગર વાંચે છે. સેટિંગ્સમાં બધો ડેટા કાઢી નાખવાથી એ પણ નીકળી જાય છે. |

## New since Samjho 2.0: verdicts and spoken replies (13)

| Id | English | Gujarati draft |
| --- | --- | --- |
| `conversation.sideKnown` | Good question. This is what I know about {1}. | સારો પ્રશ્ન. {1} વિશે હું આટલું જાણું છું. |
| `conversation.sideUnknown` | Good question, but I don't know the answer. Please ask your bank, using the number on your passbook or card. | સારો પ્રશ્ન, પણ તેનો જવાબ મને ખબર નથી. પાસબુક કે કાર્ડ પરના નંબર પર તમારી બેંકને પૂછો. |
| `conversation.backToLesson` | Now back to our lesson. | હવે આપણા પાઠ પર પાછા આવીએ. |
| `conversation.neverTell` | Don't tell them. No bank, police officer or company should ever ask you to tell them your PIN, OTP, CVV or password. | એ કોઈને ન કહેશો. બેંક, પોલીસ કે કોઈ કંપની તમને PIN, OTP, CVV કે પાસવર્ડ કહેવાનું ક્યારેય ન કહે. |
| `conversation.blockCard` | Call your bank now. Take the number from your passbook or the bank's official app. Say: please block my card. In many bank apps you can also block it yourself. Write down the complaint number they give you. If money has left your account, call 1930 too. | હમણાં જ બેંકને ફોન કરો. નંબર પાસબુક કે બેંકની સત્તાવાર ઍપમાંથી લો. કહો: મારું કાર્ડ બંધ કરો. ઘણી બેંકોની ઍપમાં તમે જાતે પણ કાર્ડ બંધ કરી શકો. બેંક જે ફરિયાદ નંબર આપે તે લખી લો. ખાતામાંથી પૈસા ગયા હોય તો 1930 પર પણ ફોન કરો. |
| `conversation.aboutChecked` | I still have the message you just checked. My result was: {1}. What would you like to know about it? | તમે હમણાં તપાસેલો મેસેજ મારી પાસે છે. મારું પરિણામ હતું: {1}. તેના વિશે શું પૂછવું છે? |
| `conversation.stillChecked` | About the message you checked: | તમે તપાસેલા મેસેજ વિશે: |
| `scan.verdictLine.cant_tell` | I can't tell if this is a scam. Don't tap, pay or share anything yet. Ask someone you trust, or call your bank on the number on your card. | આ છેતરપિંડી છે કે નહીં તે હું કહી શકતો નથી. હમણાં કંઈ દબાવશો નહીં, પૈસા ભરશો નહીં કે કંઈ શેર કરશો નહીં. ભરોસાની વ્યક્તિને પૂછો, અથવા કાર્ડ પરના નંબર પર બેંકને ફોન કરો. |
| `scan.noticeLine.otp` | This message only brings you a code. If you did not ask for it, or someone on the phone wants it, tell nobody and cut the call. | આ મેસેજ ફક્ત કોડ આપે છે. તમે કોડ માંગ્યો ન હોય, અથવા ફોન પર કોઈ તે માંગે, તો કોઈને ન કહો અને ફોન કાપી નાખો. |
| `scan.noticeLine.debit` | This looks like a message about money leaving your account. If you did not do this, call the bank on the number on your card now, then call 1930. | આ મેસેજ તમારા ખાતામાંથી પૈસા ગયા તે વિશે લાગે છે. તમે આ ન કર્યું હોય, તો હમણાં જ કાર્ડ પરના નંબર પર બેંકને ફોન કરો, પછી 1930 પર ફોન કરો. |
| `scan.noticeLine.credit` | This looks like a message about money coming in. Check it in your passbook or bank app. If someone asks you to send it back, don't. Call your bank. | આ મેસેજ તમારા ખાતામાં પૈસા આવ્યા તે વિશે લાગે છે. પાસબુક કે બેંકની ઍપમાં તપાસો. કોઈ પૈસા પાછા મોકલવાનું કહે, તો ન મોકલો. બેંકને ફોન કરો. |
| `scan.noticeLine.info` | This looks like an ordinary notice. If you did not expect it, check in the bank's own app or at the branch. | આ સામાન્ય સૂચના લાગે છે. તમને તેની અપેક્ષા ન હોય, તો બેંકની પોતાની ઍપમાં કે શાખામાં તપાસો. |
| `scan.noticeLine.personal` | This looks like an everyday message from someone you know. If they later ask for money or a code, call them on the number you already have. | આ કોઈ ઓળખીતાનો રોજિંદો મેસેજ લાગે છે. પછી પૈસા કે કોડ માંગે, તો તમારી પાસે પહેલેથી છે તે નંબર પર તેમને ફોન કરો. |

## New since Samjho 2.0: screens and privacy (17)

| Id | English | Gujarati draft |
| --- | --- | --- |
| `ui.homeLede` | Ask any banking question in your own words, or check a call or message that worries you. | બેંકનો કોઈ પણ સવાલ તમારી ભાષામાં પૂછો, કે શંકાસ્પદ ફોન કે મેસેજ તપાસો. |
| `ui.homeCheckPaste` | Paste a message | મેસેજ ચોંટાડો |
| `ui.homeHelpTitle` | Lost money or shared an OTP? | પૈસા ગયા કે OTP આપી દીધો? |
| `ui.homeHelpHint` | See what to do right now | હમણાં શું કરવું તે જુઓ |
| `ui.homeHelpCallLabel` | Call 1930, the cyber fraud helpline | સાયબર છેતરપિંડી હેલ્પલાઇન 1930 પર ફોન કરો |
| `ui.homeLearnTitle` | Keep learning | શીખતા રહો |
| `ui.learnGroupBasics` | Banking basics | બેંકના મૂળ શબ્દો |
| `ui.learnGroupScams` | Common scam tricks | છેતરપિંડીની રીતો |
| `companion.trustStrip` | Your progress stays on this phone | તમારી પ્રગતિ આ ફોનમાં જ રહે છે |
| `companion.privacyPoints.3` | When AI help is switched on, the words you type or say and the last few lines of the conversation are sent to an AI service (Anthropic) to understand them, after numbers that look like a code are hidden. If you check a screenshot, the whole picture is sent there, so cover any code or account number first. Samjho does not keep either; Anthropic's own data policy applies. | AI ની મદદ ચાલુ હોય ત્યારે, તમે લખેલા કે બોલેલા શબ્દો અને વાતચીતની છેલ્લી થોડી લીટીઓ સમજવા માટે AI સેવા (Anthropic)ને મોકલાય છે. તે પહેલાં કોડ જેવા દેખાતા નંબર છુપાવાય છે. તમે સ્ક્રીનશૉટ તપાસો તો આખો ફોટો ત્યાં મોકલાય છે, એટલે પહેલાં કોડ કે ખાતા નંબર ઢાંકી દો. સમજો આમાંથી કંઈ રાખતું નથી; Anthropic ની પોતાની નીતિ લાગુ પડે છે. |
| `companion.privacyPoints.4` | To stop misuse, the server counts how much AI help each visitor uses in a day. It counts under a scrambled code, not your name, your number or your words. | દુરુપયોગ રોકવા માટે, એક દિવસમાં કોણે AI ની કેટલી મદદ લીધી તે સર્વર ગણે છે. આ ગણતરી એક ગુપ્ત સંકેતથી થાય છે; તેમાં તમારું નામ, નંબર કે શબ્દો હોતા નથી. |
| `companion.privacyPoints.5` | When Samjho reads aloud or translates, the text is sent to Sarvam. | સમજો મોટેથી વાંચે કે અનુવાદ કરે ત્યારે તે લખાણ Sarvam ને મોકલાય છે. |
| `companion.privacyAudio` | Your progress and settings stay on this phone. I listen only when you tap the mic. Your voice goes to a service called Sarvam to turn it into text. Your words, and any screenshot you check, can go to an AI service called Anthropic to understand them. Samjho does not keep them. So never say or show a code. There are no ads and no tracking. You can delete everything with one button in Settings. | તમારી પ્રગતિ અને સેટિંગ્સ આ ફોનમાં જ રહે છે. તમે માઇક દબાવો ત્યારે જ હું સાંભળું છું. તમારો અવાજ લખાણમાં ફેરવવા માટે Sarvam નામની સેવાને મોકલાય છે. તમારા શબ્દો, અને તમે તપાસો તે સ્ક્રીનશૉટ, સમજવા માટે Anthropic નામની AI સેવાને મોકલાઈ શકે છે. સમજો તેમને રાખતું નથી. એટલે કોઈ કોડ ન બોલો કે ન બતાવો. અહીં જાહેરાત નથી, ટ્રેકિંગ નથી. સેટિંગ્સમાં એક બટનથી બધું ભૂંસી શકાય છે. |
| `safety.pasteBtn` | Paste | ચોંટાડો |
| `safety.moreDetails` | More details | વધુ સમજણ |
| `safety.inputHint` | Paste the message here, or write what happened. | મેસેજ અહીં ચોંટાડો, કે શું થયું તે લખો. |
| `safety.orSay` | or say it | અથવા બોલીને કહો |

## Already in 2.0, but missing from the review sheet until now (73)

| Id | English | Gujarati draft |
| --- | --- | --- |
| `scan.cardTitle` | Check a screenshot | સ્ક્રીનશૉટ તપાસો |
| `scan.cardHint` | Got a strange WhatsApp or SMS? Share a photo of it. No typing needed. | કોઈ અજાણ્યો WhatsApp કે SMS આવ્યો? તેનો ફોટો મોકલો. લખવાની જરૂર નથી. |
| `scan.choosePhoto` | Choose a screenshot | સ્ક્રીનશૉટ પસંદ કરો |
| `scan.takePhoto` | Take a photo | ફોટો પાડો |
| `scan.howToTitle` | How do I take a screenshot? | સ્ક્રીનશૉટ કેવી રીતે લેવો? |
| `scan.howTo.0` | Take a screenshot of the message (press the power and volume-down buttons together). | મેસેજનો સ્ક્રીનશૉટ લો (પાવર અને અવાજ ઓછો કરવાનું બટન સાથે દબાવો). |
| `scan.howTo.1` | Tap “Choose a screenshot” and pick it. | “સ્ક્રીનશૉટ પસંદ કરો” દબાવો અને તે પસંદ કરો. |
| `scan.howTo.2` | Cover or crop out any OTP, PIN or account number first if you can. | શક્ય હોય તો પહેલાં OTP, PIN કે ખાતા નંબર ઢાંકી દો અથવા કાપી નાખો. |
| `scan.previewAlt` | The screenshot you chose | તમે પસંદ કરેલો સ્ક્રીનશૉટ |
| `scan.analyse` | Check this message | આ મેસેજ તપાસો |
| `scan.analysing` | Reading the message… | મેસેજ વાંચી રહ્યા છીએ… |
| `scan.changePhoto` | Choose another | બીજો પસંદ કરો |
| `scan.privacyNote` | The picture is sent once to our AI provider (Anthropic) to read the words. Samjho's server does not save it. Numbers like OTPs are hidden before the words are shown. | શબ્દો વાંચવા માટે ફોટો એક વાર અમારી AI સેવા (Anthropic) ને મોકલાય છે. સમજોનું સર્વર તેને સાચવતું નથી. શબ્દો બતાવતાં પહેલાં OTP જેવા નંબર છુપાવી દેવાય છે. |
| `scan.errors.unsupported_type` | Please choose a photo (JPG, PNG or WEBP). | કૃપા કરીને ફોટો પસંદ કરો (JPG, PNG કે WEBP). |
| `scan.errors.too_large` | This photo is too big. Please choose one under 5 MB, or crop it. | આ ફોટો બહુ મોટો છે. 5 MB થી નાનો પસંદ કરો, અથવા કાપી નાખો. |
| `scan.errors.too_small` | This file is too small to be a screenshot. Please choose another. | આ ફાઇલ સ્ક્રીનશૉટ માટે બહુ નાની છે. બીજો પસંદ કરો. |
| `scan.errors.missing` | Please choose a screenshot first. | પહેલાં સ્ક્રીનશૉટ પસંદ કરો. |
| `scan.errors.rate_limited` | Too many checks in a minute. Please wait a little and try again. | એક મિનિટમાં બહુ વાર તપાસ્યું. થોડી વાર રાહ જોઈને ફરી પ્રયત્ન કરો. |
| `scan.errors.budget_exhausted` | Screenshot checks are paused for today. Please type or speak what the message says. | આજે સ્ક્રીનશૉટ તપાસ બંધ છે. મેસેજમાં શું લખ્યું છે તે લખો કે બોલો. |
| `scan.errors.unreadable` | I could not read this message clearly. Please try a clearer screenshot, or type or speak what it says. | આ મેસેજ હું સ્પષ્ટ વાંચી ન શક્યો. વધુ સ્પષ્ટ સ્ક્રીનશૉટ મોકલો, અથવા તેમાં શું લખ્યું છે તે લખો કે બોલો. |
| `scan.errors.ai_off` | Reading screenshots is not switched on here. Please type or speak what the message says. | અહીં સ્ક્રીનશૉટ વાંચવાનું ચાલુ નથી. મેસેજમાં શું લખ્યું છે તે લખો કે બોલો. |
| `scan.errors.failed` | Something went wrong while reading the picture. Please try again, or type or speak what it says. | ફોટો વાંચતાં કંઈક ખોટું થયું. ફરી પ્રયત્ન કરો, અથવા તેમાં શું લખ્યું છે તે લખો કે બોલો. |
| `scan.verdict.stop` | STOP | રોકાઓ |
| `scan.verdict.safe_looking` | SAFE-LOOKING | સામાન્ય લાગે છે |
| `scan.verdictLine.stop` | Strong warning signs. Do not reply, tap links or share anything. | મજબૂત ચેતવણીના સંકેત છે. જવાબ ન આપો, લિંક ન દબાવો, કંઈ શેર ન કરો. |
| `scan.verdictLine.caution` | Something here needs checking. Call your bank on the number on your card first. | અહીં કંઈક તપાસવા જેવું છે. પહેલાં તમારા કાર્ડ પરના નંબર પર બેંકને ફોન કરો. |
| `scan.verdictLine.safe_looking` | No major warning signs found. This is not a guarantee. | મોટા ચેતવણીના સંકેત મળ્યા નથી. આ કોઈ ગેરંટી નથી. |
| `scan.notAGuarantee` | Samjho checks for known warning signs. It can miss things, so it never promises a message is safe. | સમજો જાણીતા ચેતવણીના સંકેત તપાસે છે. તે ભૂલ કરી શકે છે, તેથી મેસેજ સુરક્ષિત છે એવું ક્યારેય વચન આપતું નથી. |
| `scan.extractedTitle` | What the message says | મેસેજમાં શું લખ્યું છે |
| `scan.linksTitle` | Links in this message | આ મેસેજમાંની લિંક |
| `scan.linkReason.shortener` | A short link that hides where it really goes | ટૂંકી લિંક, જે ખરેખર ક્યાં જાય છે તે છુપાવે છે |
| `scan.linkReason.ip_address` | A link made of numbers instead of a name | નામને બદલે આંકડાવાળી લિંક |
| `scan.linkReason.odd_tld` | An unusual web address ending | અસામાન્ય વેબસાઇટ સરનામું |
| `scan.linkReason.bank_lookalike` | Uses a bank's name, but is not the bank's website | બેંકનું નામ વાપરે છે, પણ બેંકની વેબસાઇટ નથી |
| `scan.linkReason.punycode` | Letters that only look like normal letters | સામાન્ય અક્ષર જેવા દેખાતા જુદા અક્ષર |
| `scan.linkReason.userinfo` | A trick link: the real website is hidden after an @ | છેતરામણી લિંક: સાચી વેબસાઇટ @ પછી છુપાયેલી છે |
| `scan.linkReason.apk` | Downloads an app file directly | સીધી ઍપ ફાઇલ ડાઉનલોડ કરે છે |
| `scan.linkReason.messaging_link` | Takes you to a private chat | તમને ખાનગી ચૅટમાં લઈ જાય છે |
| `scan.linkReason.not_https` | Not a secure web page | સુરક્ષિત વેબ પેજ નથી |
| `scan.linkGeneric` | Do not tap links in messages. Open your bank's own app instead. | મેસેજમાંની લિંક ન દબાવો. તેને બદલે બેંકની પોતાની ઍપ ખોલો. |
| `scan.injectionWarning` | This message contains hidden instructions meant to fool a computer check. Real banks never do this. | આ મેસેજમાં કમ્પ્યુટર તપાસને છેતરવા માટે છુપી સૂચનાઓ છે. સાચી બેંક ક્યારેય આવું કરતી નથી. |
| `scan.reassuranceWarning` | The message insists it is safe or verified. Scammers often say this. | મેસેજ ભાર દઈને કહે છે કે તે સુરક્ષિત કે વેરિફાઇડ છે. છેતરનારા ઘણી વાર આવું કહે છે. |
| `scan.checkedBy.used` | Checked by Samjho's safety rules, with AI help to read it. | સમજોના સુરક્ષા નિયમોથી તપાસ્યું, વાંચવામાં AI ની મદદ લીધી. |
| `scan.checkedBy.unavailable` | Checked by Samjho's safety rules (AI help was not available). | સમજોના સુરક્ષા નિયમોથી તપાસ્યું (AI ની મદદ મળી નહીં). |
| `scan.checkedBy.not_asked` | Checked by Samjho's safety rules. | સમજોના સુરક્ષા નિયમોથી તપાસ્યું. |
| `scan.aiRaised` | The AI noticed extra warning signs, so the warning is stronger. | AI ને વધુ ચેતવણીના સંકેત દેખાયા, તેથી ચેતવણી વધુ મજબૂત છે. |
| `scan.askFollowUp` | Ask a question about this | આ વિશે સવાલ પૂછો |
| `scan.family.button` | Ask a family member for help | પરિવારના સભ્યની મદદ લો |
| `scan.family.confirmTitle` | Open WhatsApp? | WhatsApp ખોલીએ? |
| `scan.family.confirmBody` | This opens WhatsApp with a short message ready. You choose who to send it to, and you press send yourself. No screenshot, OTP or account number is included. | આનાથી ટૂંકા મેસેજ સાથે WhatsApp ખુલશે. કોને મોકલવો તે તમે પસંદ કરશો, અને મોકલો તમે જાતે દબાવશો. કોઈ સ્ક્રીનશૉટ, OTP કે ખાતા નંબર તેમાં નથી. |
| `scan.family.confirmYes` | Yes, open WhatsApp | હા, WhatsApp ખોલો |
| `scan.family.message` | Samjho found a suspicious banking message. Please call me and help me check it before I do anything. | સમજોને બેંકનો એક શંકાસ્પદ મેસેજ મળ્યો છે. હું કંઈ કરું તે પહેલાં મને ફોન કરીને તપાસવામાં મદદ કરો. |
| `scan.family.noContact` | Tip: add a family number in Settings to send it straight to them. | સૂચન: સેટિંગ્સમાં પરિવારનો નંબર ઉમેરો, તો સીધો તેમને મોકલાશે. |
| `scan.family.settingLabel` | Show “Ask a family member” after a warning | ચેતવણી પછી “પરિવારની મદદ લો” બતાવો |
| `scan.family.settingHint` | Only opens WhatsApp when you tap it and confirm. Nothing is sent automatically. | તમે દબાવો અને હા કહો ત્યારે જ WhatsApp ખૂલે છે. આપમેળે કંઈ મોકલાતું નથી. |
| `scan.feedback.title` | Was this helpful? (optional) | શું આ મદદરૂપ હતું? (મરજિયાત) |
| `scan.feedback.understood` | Did you understand the explanation? | સમજૂતી સમજાઈ? |
| `scan.feedback.knewAction` | Do you know what to do now? | હવે શું કરવું તે ખબર છે? |
| `scan.feedback.useful` | Was the warning useful? | ચેતવણી ઉપયોગી હતી? |
| `scan.feedback.confident` | Do you feel confident using Samjho? | સમજો વાપરવામાં વિશ્વાસ લાગે છે? |
| `scan.feedback.neededFamily` | Did you need help from family? | પરિવારની મદદની જરૂર પડી? |
| `scan.feedback.thanks` | Thank you. Your answers stay on this phone. | આભાર. તમારા જવાબ આ ફોનમાં જ રહે છે. |
| `scan.feedback.privacy` | Only yes/no answers are saved, on this phone. Not the message. | ફક્ત હા/ના જવાબ આ ફોનમાં સચવાય છે. મેસેજ નહીં. |
| `scan.spokenStop` | This message is suspicious. A bank never asks for your OTP. Do not tap any link and do not share your OTP. | આ મેસેજ શંકાસ્પદ છે. બેંક ક્યારેય તમારો OTP માંગતી નથી. કોઈ લિંક પર ક્લિક ન કરો અને OTP શેર ન કરો. |
| `scan.partner.offeredBy` | Offered to you by | તમારા માટે રજૂ કરનાર |
| `scan.partner.call` | Call | ફોન કરો |
| `scan.weekly.title` | New scam alert (checked by a person) | નવી છેતરપિંડીની ચેતવણી (વ્યક્તિએ તપાસેલી) |
| `scan.weekly.source` | Source | સ્રોત |
| `scan.weekly.reviewed` | Checked by | તપાસનાર |
| `scan.weekly.check` | Check my answer | મારો જવાબ તપાસો |
| `scan.weekly.right` | Right! That keeps you safe. | સાચું! આ રીતે તમે સુરક્ષિત રહો છો. |
| `scan.weekly.wrong` | Not quite. Read the lesson again: cut the call, send nothing, call 1930. | બરાબર નથી. પાઠ ફરી વાંચો: ફોન કાપો, કંઈ ન મોકલો, 1930 પર ફોન કરો. |
| `scan.weekly.none` | No new lesson this week. Your saved lessons are below. | આ અઠવાડિયે નવો પાઠ નથી. તમારા સાચવેલા પાઠ નીચે છે. |

The check for scams also uses new Gujarati and romanised **keywords** (for example ગુનો, નાખી દીધ, chalu rakho). They are never shown, but a speaker can suggest words people really use: see `src/engine/safety.ts`, `notice.ts` and `sideQuestion.ts`.

## Hindi drafts (December 2026)

About 230 everyday Hindi lines were written by hand (by Claude, not by Sarvam) because the paid translation run had not covered them:
- `src/i18n/extra/drafts.json`: lines for the app text, lessons with your people, the screenshot check, banking words and three lesson facts. Each keeps the hash of its English line, so it stops showing if the English changes.
- `src/i18n/easy.ts` (`hi`): the call screens, the first-screen "AI helper, not a bank" line and the spoken Home tour.

They need checking by a fluent Hindi reader. Safety lines (RUKO steps, verdicts, "never share", 1930) are NOT in the drafts: they still show in English until a person checks and locks them with `scripts/lock-safety.mjs`.

## Case journey, Passbook redesign (December 2026)

All Gujarati and Hindi lines in `src/i18n/caseStrings.ts` are drafts written by Claude and need a fluent speaker's review.
Lines to read most carefully, because they give advice:

- `clockNote` (the RBI 3-working-day rule) in Gujarati and Hindi.
- `fieldHint.never` ("never write an OTP, PIN, CVV or password here").
- `confirmBody` (before sharing a paper).
- `cantDo` (what Samjho can't do).

The safety steps, warning signs and verdict words on the case screen are not new: they come from `src/i18n/safety.ts` and `src/i18n/scan.ts`.
