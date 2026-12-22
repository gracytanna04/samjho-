// The plainest words Samjho has: said when somebody asks the same thing again, or finds a lesson hard.
// `plain` is one very short, very simple version of each lesson. `words` explains everyday bank words that
// have no lesson: a first answer, a plainer one, and an example from daily life.
// Very short sentences: people asked again because the longer answer did not help.
// Gujarati is a DRAFT and needs native-speaker AND banking review.

import type { LanguageCode } from "./languages";
import { localise } from "@/content/localise";
import { langTable } from "./extra/registry";
import type { ConceptId } from "@/content/concepts";

export type BankWord =
  | "ifsc" | "nominee" | "passbook" | "cheque" | "atm" | "debit-card" | "credit-card" | "fd" | "interest" | "emi" | "balance" | "netbanking";

export type WordText = { title: string; say: string; plain: string; example: string };

export type BasicsStrings = {
  /** The person has already finished this lesson. */
  knownIntro: string;
  /** They think two words mean the same. */
  notTheSame: (a: string, b: string) => string;
  /** Asked many times: a person can help better than another sentence. */
  askSomeone: string;
  plain: Record<ConceptId, string>;
  words: Record<BankWord, WordText>;
};

const en: BasicsStrings = {
  knownIntro: "You have learnt this before. Here is a quick reminder.",
  notTheSame: (a, b) => `${a} and ${b} are two different things.`,
  askSomeone: "It is fine to ask as often as you like. You can also ask someone you trust at home, or at your bank branch.",
  plain: {
    otp: "OTP is a secret number. The bank sends it to your phone. It works only once. It is only for you. Tell nobody.",
    "upi-pin": "The PIN is a secret number. You type it to send money. Then your money goes out. To get money, no PIN is needed. Tell nobody your PIN.",
    kyc: "KYC means the bank checks who you are. You show your Aadhaar or PAN. You do it at the bank. Not on a phone call. Not on a link.",
    cvv: "Turn your card over. You see three small numbers. That is the CVV. It is secret. Tell nobody.",
    "account-blocked": "A message says your account will close. Do not be afraid. Do not press the link. Call your bank yourself. The number is on your passbook.",
    "upi-collect": "Someone asks for money on your phone. If you press Pay, your money goes out. Did you not ask for it? Press Decline.",
    "qr-scam": "A QR is a square picture. You scan it to pay. Your money goes out. To get money, you scan nothing.",
    "screen-share": "Some apps show your phone to another person. They can see everything. They can see your secret numbers. Do not install an app for a caller.",
    "fake-loan-app": "Some loan apps are fake. They take your photos and phone numbers. Then they scare you. Ask your bank for a loan.",
    "sim-swap": "Your phone number is linked to your bank. A thief can take your number. Then your phone has no network. Call your bank quickly.",
    "fake-customer-care": "Do not search the internet for a bank's number. It can be a thief's number. Look at your passbook. Look at your card. Call that number.",
    "digital-arrest": "Police do not arrest anyone on a video call. Police do not ask for money on the phone. It is a lie. Cut the call. Tell your family.",
    "fake-kyc-link": "A message says do your KYC. It has a link. Do not press it. Go to your bank. Ask them there.",
  },
  words: {
    ifsc: {
      title: "IFSC",
      say: "IFSC is a code for your bank branch. When someone sends you money, the code tells the bank which branch your account is in. It is not your account number. You will find it printed in your passbook and on your cheques. It is not a secret.",
      plain: "Every bank branch has a code. That code is the IFSC. It is in your passbook. It is not secret.",
      example: "Think of a letter. Your account number is your house number. The IFSC is the pin code of your branch area. The letter needs both.",
    },
    nominee: {
      title: "Nominee",
      say: "A nominee is the person you name so that the bank can hand over your money to them after you pass away. While you are alive, the nominee cannot take out your money. You can add or change a nominee at your branch.",
      plain: "You tell the bank one name. That is your nominee. After you pass away, the bank gives the money to them. Not before.",
      example: "Think of leaving your cupboard key with your daughter for later. The cupboard is still yours today. Only after you pass away does she open it.",
    },
    passbook: {
      title: "Passbook",
      say: "A passbook is a small book from your bank. It is a record of the money that came in and went out, and how much is left. The money itself stays in the bank, not in the book. Your account number and the bank's phone number are also in it.",
      plain: "It is a small book. Your money in and money out are written there. The money is in the bank. Keep the book safe.",
      example: "Think of the notebook at your milk shop. It has a record of each day's milk. The milk is not in the notebook. A passbook is like that for money.",
    },
    cheque: {
      title: "Cheque",
      say: "A cheque is a paper that tells your bank to pay someone from your account. You write the name, the amount and the date, and you sign it. Never sign an empty cheque, because someone else could fill in any amount.",
      plain: "A cheque is a paper for paying. You write a name and an amount. You sign it. The bank pays. Never sign an empty one.",
      example: "Think of a note to your shopkeeper: give this man 500 rupees from my money. A cheque is such a note to your bank.",
    },
    atm: {
      title: "ATM",
      say: "An ATM is a machine that gives you cash from your own account. You put in your card and type your card's PIN. Cover the buttons with your hand while you type. If you need help, ask the guard or bank staff, but never tell anyone the PIN.",
      plain: "It is a money machine. You put in your card. You type your PIN. Cash comes out. Hide your PIN with your hand.",
      example: "Think of your own cupboard kept in the market. The card opens the door. The PIN is the lock. So only you should know it.",
    },
    "debit-card": {
      title: "Debit card",
      say: "A debit card uses the money that is already in your bank account. You can take out cash with it or pay in a shop, and the money goes from your account at once. If the card is lost, call your bank quickly to block it.",
      plain: "This card uses your own money. You pay with it. Your money goes down at once. If it is lost, call the bank.",
      example: "Think of your own purse. You can spend only what is inside. A debit card is a purse joined to your bank account.",
    },
    "credit-card": {
      title: "Credit card",
      say: "A credit card lets you buy now with the bank's money and pay the bank back later. A bill comes every month. If you do not pay the full bill on time, the bank adds extra charges, and these can grow quickly.",
      plain: "This card uses the bank's money. You must give it back. A bill comes each month. Pay late, and you pay more.",
      example: "Think of buying from your grocer on credit. You take things today and pay at the end of the month. The grocer here is the bank.",
    },
    fd: {
      title: "FD",
      say: "FD means fixed deposit. You leave some money with the bank for a fixed time, and the bank pays you extra money for it, called interest. If you take it out early, you usually get less interest. Your branch can tell you today's rate.",
      plain: "You give the bank some money to keep. You leave it for some time. The bank gives it back with a little more.",
      example: "Think of planting a mango tree. You leave it alone for some years. Then it gives you fruit. The fruit is the interest.",
    },
    interest: {
      title: "Interest",
      say: "Interest is extra money paid for using someone's money. When you keep money in the bank, the bank pays you interest. When you take a loan, you pay interest to the bank.",
      plain: "Interest is a little extra money. Keep money in the bank, and you get it. Take a loan, and you pay it.",
      example: "Think of rent. If someone uses your room, they pay you rent. Interest is rent for money.",
    },
    emi: {
      title: "EMI",
      say: "An EMI is the fixed amount you pay every month to give back a loan. Each payment covers a part of the loan and some interest. If you miss one, the bank can add a charge, so keep enough money in your account on that day.",
      plain: "You took a loan. You give it back bit by bit. You pay the same amount each month. That is the EMI.",
      example: "Think of buying a fridge and paying the shop a little every month until it is all paid. Each monthly payment is an EMI.",
    },
    balance: {
      title: "Balance",
      say: "Your balance is how much money is in your account right now. You can see it in your passbook, in your bank's own app or at an ATM. Checking your balance is not the same as sending money. Do not tell it to callers.",
      plain: "Balance means the money you have left. It is in your bank account. Your passbook shows it.",
      example: "Think of counting the notes left in your purse in the evening. That count is your balance.",
    },
    netbanking: {
      title: "Net banking",
      say: "Net banking means doing your bank work on the internet, such as seeing your balance or sending money. You log in with a user name and a password. Type the bank's address yourself, never open it from a message, and never tell anyone the password.",
      plain: "It is your bank on a phone or computer. You open it with a password. The password is secret. Tell nobody.",
      example: "Think of a bank counter inside your own house. The password is the key to the door. So give the key to nobody.",
    },
  },
};

const gu: BasicsStrings = {
  knownIntro: "આ તમે પહેલાં શીખ્યા છો. ટૂંકમાં ફરી યાદ કરીએ.",
  notTheSame: (a, b) => `${a} અને ${b} બે અલગ વસ્તુ છે.`,
  askSomeone: "જેટલી વાર પૂછવું હોય તેટલી વાર પૂછો. ઘરમાં વિશ્વાસુ વ્યક્તિને કે બેંકની શાખામાં પણ પૂછી શકો.",
  plain: {
    otp: "OTP એક ગુપ્ત નંબર છે. બેંક તે તમારા ફોન પર મોકલે છે. તે એક જ વાર ચાલે છે. તે ફક્ત તમારા માટે છે. કોઈને ન કહો.",
    "upi-pin": "PIN એક ગુપ્ત નંબર છે. પૈસા મોકલવા તે નાખો છો. પછી તમારા પૈસા જાય છે. પૈસા લેવા PIN જોઈતો નથી. PIN કોઈને ન કહો.",
    kyc: "KYC એટલે બેંક તમારી ઓળખ તપાસે. તમે આધાર કે PAN બતાવો છો. આ કામ બેંકમાં થાય. ફોન પર નહીં. લિંક પર નહીં.",
    cvv: "તમારું કાર્ડ ઊંધું કરો. ત્રણ નાના આંકડા દેખાશે. તે CVV છે. તે ગુપ્ત છે. કોઈને ન કહો.",
    "account-blocked": "મેસેજ કહે છે કે ખાતું બંધ થશે. ડરશો નહીં. લિંક ન દબાવો. બેંકને જાતે ફોન કરો. નંબર પાસબુક પર છે.",
    "upi-collect": "કોઈ તમારા ફોન પર પૈસા માંગે છે. Pay દબાવશો તો તમારા પૈસા જશે. તમે કંઈ મંગાવ્યું નથી? તો Decline દબાવો.",
    "qr-scam": "QR એક ચોરસ ચિત્ર છે. પૈસા આપવા તે સ્કેન કરો છો. તમારા પૈસા જાય છે. પૈસા લેવા કંઈ સ્કેન કરવાનું નથી.",
    "screen-share": "અમુક ઍપ તમારો ફોન બીજાને બતાવે છે. તેને બધું દેખાય છે. તમારા ગુપ્ત નંબર પણ દેખાય છે. ફોન કરનારના કહેવાથી ઍપ ન નાખો.",
    "fake-loan-app": "અમુક લોન ઍપ ખોટી હોય છે. તે તમારા ફોટા અને નંબર લઈ લે છે. પછી ડરાવે છે. લોન માટે બેંકને પૂછો.",
    "sim-swap": "તમારો ફોન નંબર બેંક સાથે જોડાયેલો છે. ચોર તમારો નંબર લઈ શકે છે. ત્યારે ફોનમાં નેટવર્ક જતું રહે છે. જલદી બેંકને ફોન કરો.",
    "fake-customer-care": "બેંકનો નંબર ઇન્ટરનેટ પર ન શોધો. તે ચોરનો નંબર હોઈ શકે. તમારી પાસબુક જુઓ. તમારું કાર્ડ જુઓ. તે નંબર પર ફોન કરો.",
    "digital-arrest": "પોલીસ વીડિયો કૉલ પર ધરપકડ કરતી નથી. પોલીસ ફોન પર પૈસા માંગતી નથી. આ જૂઠું છે. ફોન કાપી નાખો. ઘરમાં કહો.",
    "fake-kyc-link": "મેસેજ કહે છે KYC કરો. તેમાં લિંક છે. તે ન દબાવો. તમારી બેંકમાં જાઓ. ત્યાં પૂછો.",
  },
  words: {
    ifsc: {
      title: "IFSC",
      say: "IFSC તમારી બેંકની શાખાનો કોડ છે. કોઈ તમને પૈસા મોકલે, ત્યારે આ કોડથી ખબર પડે કે તમારું ખાતું કઈ શાખામાં છે. તે તમારો ખાતા નંબર નથી. તે પાસબુક અને ચેક પર છાપેલો હોય છે. તે ગુપ્ત નથી.",
      plain: "દરેક બેંક શાખાનો એક કોડ હોય છે. તે કોડ IFSC છે. તે પાસબુકમાં છે. તે ગુપ્ત નથી.",
      example: "ટપાલનો વિચાર કરો. ખાતા નંબર એટલે તમારા ઘરનો નંબર. IFSC એટલે તમારી શાખાના વિસ્તારનો પિનકોડ. ટપાલ પહોંચવા બંને જોઈએ.",
    },
    nominee: {
      title: "નોમિની",
      say: "નોમિની એટલે તમે જેનું નામ લખાવો તે વ્યક્તિ. તમારા અવસાન પછી બેંક તમારા પૈસા તેને સોંપી શકે. તમે જીવતા હો ત્યાં સુધી નોમિની તમારા પૈસા કાઢી શકતો નથી. નોમિનીનું નામ શાખામાં જઈને ઉમેરી કે બદલી શકાય.",
      plain: "તમે બેંકને એક નામ આપો છો. તે નોમિની છે. તમારા અવસાન પછી બેંક તેને પૈસા આપે. તે પહેલાં નહીં.",
      example: "વિચારો કે તમે કબાટની ચાવી દીકરીને પછી માટે સાચવવા આપી. આજે કબાટ તમારું જ છે. તમારા અવસાન પછી જ તે ખોલે.",
    },
    passbook: {
      title: "પાસબુક",
      say: "પાસબુક બેંક તરફથી મળતી નાની ચોપડી છે. કેટલા પૈસા આવ્યા, કેટલા ગયા અને કેટલા બાકી છે, તેની તેમાં નોંધ હોય છે. પૈસા ચોપડીમાં નહીં, બેંકમાં હોય છે. તમારો ખાતા નંબર અને બેંકનો ફોન નંબર પણ તેમાં હોય છે.",
      plain: "તે એક નાની ચોપડી છે. તેમાં પૈસાનો હિસાબ લખેલો છે. પૈસા બેંકમાં છે. ચોપડી સાચવીને રાખો.",
      example: "દૂધવાળાની ડાયરીનો વિચાર કરો. તેમાં રોજના દૂધનો હિસાબ હોય છે. દૂધ ડાયરીમાં નથી હોતું. પાસબુક પૈસા માટે એવી જ ડાયરી છે.",
    },
    cheque: {
      title: "ચેક",
      say: "ચેક એ કાગળ છે જે તમારી બેંકને કહે છે કે તમારા ખાતામાંથી કોઈને પૈસા આપો. તમે નામ, રકમ અને તારીખ લખો છો અને સહી કરો છો. કોરા ચેક પર ક્યારેય સહી ન કરો, કારણ કે બીજું કોઈ ગમે તે રકમ લખી શકે.",
      plain: "ચેક પૈસા આપવાનો કાગળ છે. તમે નામ અને રકમ લખો છો. તમે સહી કરો છો. બેંક પૈસા આપે છે. કોરા ચેક પર સહી ન કરો.",
      example: "વિચારો કે તમે દુકાનદારને ચિઠ્ઠી લખો: આ ભાઈને મારા પૈસામાંથી 500 રૂપિયા આપો. ચેક એટલે બેંકને લખેલી એવી ચિઠ્ઠી.",
    },
    atm: {
      title: "ATM",
      say: "ATM એ મશીન છે જેમાંથી તમારા પોતાના ખાતાના રોકડા પૈસા મળે છે. તમે કાર્ડ નાખો છો અને કાર્ડનો PIN દબાવો છો. PIN દબાવતી વખતે હાથથી ઢાંકો. મદદ જોઈએ તો ગાર્ડ કે બેંકના માણસને પૂછો, પણ PIN કોઈને ન કહો.",
      plain: "તે પૈસાનું મશીન છે. તમે કાર્ડ નાખો છો. PIN દબાવો છો. રોકડા બહાર આવે છે. PIN હાથથી ઢાંકો.",
      example: "વિચારો કે તમારું પોતાનું કબાટ બજારમાં મૂક્યું છે. કાર્ડથી દરવાજો ખૂલે. PIN તેનું તાળું છે. એટલે તે ફક્ત તમને જ ખબર હોવી જોઈએ.",
    },
    "debit-card": {
      title: "ડેબિટ કાર્ડ",
      say: "ડેબિટ કાર્ડ તમારા ખાતામાં પડેલા પૈસા વાપરે છે. તેનાથી રોકડા કાઢી શકાય કે દુકાને ચૂકવી શકાય, અને પૈસા તરત ખાતામાંથી જાય છે. કાર્ડ ખોવાય તો બંધ કરાવવા તરત બેંકને ફોન કરો.",
      plain: "આ કાર્ડ તમારા પોતાના પૈસા વાપરે છે. તમે તેનાથી ચૂકવો છો. ખાતામાંથી તરત પૈસા જાય છે. ખોવાય તો બેંકને ફોન કરો.",
      example: "તમારા પાકીટનો વિચાર કરો. અંદર હોય તેટલા જ પૈસા વાપરી શકો. ડેબિટ કાર્ડ બેંક ખાતા સાથે જોડાયેલું પાકીટ છે.",
    },
    "credit-card": {
      title: "ક્રેડિટ કાર્ડ",
      say: "ક્રેડિટ કાર્ડથી તમે અત્યારે બેંકના પૈસાથી ખરીદો છો અને પછી બેંકને પાછા આપો છો. દર મહિને બિલ આવે છે. સમયસર પૂરું બિલ ન ભરો તો બેંક વધારાના પૈસા લે છે, અને તે ઝડપથી વધી શકે છે.",
      plain: "આ કાર્ડ બેંકના પૈસા વાપરે છે. તે પાછા આપવાના હોય છે. દર મહિને બિલ આવે છે. મોડું ભરો તો વધારે ભરવું પડે.",
      example: "કરિયાણાની દુકાને ઉધારનો વિચાર કરો. આજે વસ્તુ લો છો, મહિનાના અંતે પૈસા આપો છો. અહીં દુકાનદારની જગ્યાએ બેંક છે.",
    },
    fd: {
      title: "FD",
      say: "FD એટલે ફિક્સ ડિપોઝિટ. તમે નક્કી કરેલા સમય માટે બેંકમાં પૈસા મૂકો છો, અને બેંક તેના પર વધારાના પૈસા આપે છે, જેને વ્યાજ કહે છે. વહેલા કાઢો તો સામાન્ય રીતે ઓછું વ્યાજ મળે. આજનો દર તમારી શાખા કહેશે.",
      plain: "તમે બેંકને થોડા પૈસા સાચવવા આપો છો. તે થોડો સમય રહેવા દો છો. બેંક થોડા વધારે કરીને પાછા આપે છે.",
      example: "આંબો વાવવાનો વિચાર કરો. થોડાં વર્ષ તેને રહેવા દો છો. પછી તે ફળ આપે છે. તે ફળ એટલે વ્યાજ.",
    },
    interest: {
      title: "વ્યાજ",
      say: "વ્યાજ એટલે કોઈના પૈસા વાપરવા બદલ આપવાના વધારાના પૈસા. તમે બેંકમાં પૈસા રાખો, તો બેંક તમને વ્યાજ આપે છે. તમે લોન લો, તો તમે બેંકને વ્યાજ આપો છો.",
      plain: "વ્યાજ એટલે થોડા વધારાના પૈસા. બેંકમાં પૈસા રાખો તો મળે. લોન લો તો આપવા પડે.",
      example: "ભાડાનો વિચાર કરો. કોઈ તમારો ઓરડો વાપરે તો ભાડું આપે છે. વ્યાજ એટલે પૈસાનું ભાડું.",
    },
    emi: {
      title: "EMI",
      say: "EMI એટલે લોન પાછી આપવા દર મહિને ભરવાનો નક્કી હપ્તો. દરેક હપ્તામાં લોનનો થોડો ભાગ અને થોડું વ્યાજ હોય છે. હપ્તો ચૂકો તો બેંક દંડ લઈ શકે, એટલે તે દિવસે ખાતામાં પૂરતા પૈસા રાખો.",
      plain: "તમે લોન લીધી. તે થોડી થોડી પાછી આપો છો. દર મહિને સરખી રકમ ભરો છો. તે EMI છે.",
      example: "વિચારો કે ફ્રિજ લીધું અને દુકાનદારને દર મહિને થોડા પૈસા આપો છો, પૂરા થાય ત્યાં સુધી. તે દરેક હપ્તો EMI છે.",
    },
    balance: {
      title: "બેલેન્સ",
      say: "બેલેન્સ એટલે અત્યારે તમારા ખાતામાં કેટલા પૈસા છે. તે પાસબુકમાં, બેંકની પોતાની ઍપમાં કે ATM પર જોઈ શકાય. બેલેન્સ જોવું અને પૈસા મોકલવા, એ બે અલગ કામ છે. ફોન કરનારને બેલેન્સ ન કહો.",
      plain: "બેલેન્સ એટલે તમારા બાકી પૈસા. તે બેંકના ખાતામાં છે. પાસબુકમાં તે દેખાય છે.",
      example: "વિચારો કે સાંજે તમે પાકીટમાં બચેલી નોટો ગણો છો. તે ગણતરી એટલે તમારું બેલેન્સ.",
    },
    netbanking: {
      title: "નેટ બેંકિંગ",
      say: "નેટ બેંકિંગ એટલે ઇન્ટરનેટ પર બેંકનું કામ કરવું, જેમ કે બેલેન્સ જોવું કે પૈસા મોકલવા. તમે યુઝર નેમ અને પાસવર્ડથી ખોલો છો. બેંકનું સરનામું જાતે લખો, મેસેજમાંથી ન ખોલો, અને પાસવર્ડ કોઈને ન કહો.",
      plain: "તે ફોન કે કમ્પ્યુટર પર તમારી બેંક છે. તે પાસવર્ડથી ખૂલે છે. પાસવર્ડ ગુપ્ત છે. કોઈને ન કહો.",
      example: "વિચારો કે બેંકની બારી તમારા ઘરમાં જ છે. પાસવર્ડ તેના દરવાજાની ચાવી છે. એટલે ચાવી કોઈને ન આપો.",
    },
  },
};

export const BASICS_GU_DRAFT = gu;
export const BASICS_STRINGS: Record<LanguageCode, BasicsStrings> = langTable("safety.basics", localise("safety.basics", gu, en), en);
