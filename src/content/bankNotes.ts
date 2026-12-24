// What Samjho knows about everyday banking beyond the thirteen lessons.
//
// Short notes in our own words, checked against the public page named in each one. The note that fits the question
// goes along with it (src/server/understanding/llm.ts), and the AI explains it in the person's language. Without a note the AI
// answers from memory, which is how it once told somebody that a savings account needs a parent's power of attorney.
//
// `words` finds the note in English, Gujarati, Hindi and both written in English letters. Notes are facts, never instructions.
// Amounts and ages change: read the page again before changing `checked`. No interest rates, because those change monthly.

/** `instead`: notes that would mislead next to this one. Cash that did not come out is no theft, so no "block the card". */
export type BankNote = { id: string; text: string; source: string; checked: string; instead?: string[]; words: RegExp };

const CHECKED = "2026-12-24";
const RBI = "https://www.rbi.org.in/";
const FAME = "https://rbi.org.in/commonperson/images/FAME202426022024.pdf";

export const BANK_NOTES: BankNote[] = [
  {
    id: "open-account",
    text: "To open a savings account you go to a branch yourself with one identity paper: Aadhaar, voter card, passport, driving licence or NREGA job card (મનરેગા, मनरेगा). You also give a photo, and your PAN card, or a form called Form 60 if you have no PAN. No second paper is needed for the address; only if that paper shows an old address, a recent electricity, water or gas bill can show the new one for now. No proof of income is on the list. Aadhaar is one choice, not compulsory, unless a government benefit is to come into the account. Somebody without any of these papers can ask for a 'small account', which has limits. Somebody who cannot sign may give a thumbprint. No parent, guarantor or power of attorney is needed for an adult.",
    source: `${RBI}commonman/Upload/English/FAQs/PDFs/KYC09062025.pdf`,
    checked: CHECKED,
    words: /\bidentity (?:proof|papers?)\b|\bproof of (?:identity|address)\b|\baadhaa?r\b.{0,30}\b(?:compulsory|must|needed|necessary)\b|ઓળખ(?:ના|નો) પુરાવ|સરનામા(?:ના|નો) પુરાવ|पहचान (?:का |के |के लिए )?प्रमाण|पते का (?:प्रमाण|सबूत)|आधार.{0,20}ज़?रूरी|\b(?:open\w*|start|new)\b.{0,30}\b(?:account|khat[au])\b|\b(?:account|khat[au])\b.{0,30}\b(?:open\w*|khol\w*)\b|\bsmall account\b|\bwithout (?:aadhaar|aadhar|papers|documents)\b|ખાતું? ?(?:\S+ ){0,3}ખોલ|ખાતુ ?(?:\S+ ){0,3}ખોલ|નવું ખાત|લઘુ ખાત|ખાતું ખોલવા|(?:खाता|अकाउंट|अकाउन्ट) ?(?:\S+ ){0,3}खोल|खोल\S* ?(?:\S+ ){0,2}(?:खाता|अकाउंट)|नया खाता|छोटा खाता/i,
  },
  {
    id: "child-account",
    text: "A child of any age can have a savings account, opened with a parent or guardian, and the mother can be the guardian. From 10 years a child may also run the account alone, up to a limit each bank sets. The account can never go below zero. When the child turns 18 the bank asks for a new signature and papers.",
    source: `${RBI}Scripts/NotificationUser.aspx?Id=12835`,
    instead: ["open-account"],
    checked: CHECKED,
    words: /\b(?:minors?|child(?:'s|ren)?|grandchild\w*|grandson|granddaughter)\b.{0,40}\baccount\b|\baccount\b.{0,40}\b(?:minors?|child\w*|grandson|granddaughter)\b|સગીર|(?:બાળક|દીકર|પૌત્ર).{0,30}ખાત|नाबालिग|(?:बच्च|पोत|बेट).{0,30}(?:खात|अकाउंट)/i,
  },
  {
    id: "zero-balance",
    text: "Every bank has a simple savings account that needs no minimum balance, called a Basic Savings Bank Deposit account. Putting money in, the passbook and the ATM card are free, and at least four withdrawals a month are free. Ask the branch for the 'zero balance' or 'basic savings' account. A Jan Dhan account is of this kind. A normal savings account may take a charge if the balance falls below the bank's minimum.",
    source: `${RBI}Scripts/NotificationUser.aspx?Id=13013&Mode=0`,
    checked: CHECKED,
    words: /\b(?:zero|minimum|min|basic)[ -](?:balance|savings)\b|\bjan ?dhan\b|\bbsbd\w*\b|(?:ઝીરો|શૂન્ય|ઓછામાં ઓછ|લઘુત્તમ|મિનિમમ) ?(?:બેલેન્સ|\S* ?પૈસા)|જન ?ધન|(?:ज़ीरो|जीरो|शून्य|न्यूनतम|मिनिमम) ?(?:बैलेंस|शेष|राशि)|जन ?धन|बेसिक सेविंग/i,
  },
  {
    id: "kyc",
    text: "KYC means the bank makes sure who you are. You show an identity and address paper when you open the account, and the bank asks again after some years. If nothing has changed, telling the bank so is enough. You can do it at the branch, or in the bank's own app. A real bank never needs an OTP or a link in a message for this. If it is left undone for long, the bank gives notice first and may then limit the account.",
    source: `${RBI}commonman/Upload/English/FAQs/PDFs/KYC09062025.pdf`,
    checked: CHECKED,
    words: /\b(?:change|update)\b.{0,20}\b(?:address|phone number|mobile number)\b|\bmoved house\b|સરનામું.{0,12}(?:બદલ|સુધાર)|पता.{0,10}(?:बदल|अपडेट)|\bkyc\b|કે ?વાય ?સી|के ?वाई ?सी/i,
  },
  {
    id: "atm-no-cash",
    text: "If the ATM gives no cash but the money is cut from the account, keep the slip or the message and tell your own bank, even if the ATM was another bank's. The bank must put the money back within 5 days. After that it owes 100 rupees for each day of delay, without you asking. If the bank has not solved it in 30 days, you can complain to the Reserve Bank's ombudsman, free.",
    source: `${RBI}scripts/FS_FAQs.aspx?Id=75`,
    instead: ["money-stolen", "atm-use"],
    checked: CHECKED,
    words: /\b(?:atm|machine)\b.{0,60}\b(?:kapa\w*|kat ga\w*|nahi nikl\w*|na nikl\w*|na nikal\w*|na aav\w*)|\bmachine\b.{0,40}\b(?:no cash|no money|not give|didn'?t give)\b.{0,40}(?:\b(?:cut|deducted|debited|account)\b)?|\batm\b.{0,80}\b(?:no cash|not (?:come|give|dispense)|didn'?t|did not|without|deducted|debited|cut|failed|stuck|na nikl\w*|nathi)\b|\bcash (?:did not|didn'?t|not)\b.{0,20}\b(?:come|dispens\w*)|\bfailed (?:atm|transaction)\b|(?:એટીએમ|ATM).{0,60}(?:ન નીકળ|નીકળ્યા નહીં|નથી નીકળ|નીકળ્યા નથી|ન આવ|આવ્યા નહીં|કપાઈ|કપાયા|નિષ્ફળ)|(?:एटीएम|ATM).{0,60}(?:नहीं निकल|नहीं आए|नहीं आया|कट गए|कट गया|असफल|विफल|फेल)|(?:असफल|विफल) (?:एटीएम|लेन)/i,
  },
  {
    id: "atm-use",
    text: "To take money from an ATM: put in the card, choose the language, type the PIN while covering it with your hand, choose withdrawal and the amount, then take the cash, the card and the slip. Any bank's ATM works. At your own bank's ATM at least 5 withdrawals a month are free; at another bank's at least 5, or 3 in the biggest cities. After that there is a small charge. Never let a stranger help you, and never tell anyone the PIN, not even bank staff.",
    source: `${RBI}scripts/FS_FAQs.aspx?Id=75`,
    checked: CHECKED,
    words: /\batm\b|એટીએમ|एटीएम/i,
  },
  {
    id: "lost-card",
    text: "If the ATM card is lost or stolen, tell the bank at once and ask it to block the card: ring the number printed on the passbook, use the bank's app, or go to the branch. Note the complaint number. The money in the account stays yours, and the bank gives a new card.",
    source: `${RBI}scripts/FS_FAQs.aspx?Id=75`,
    checked: CHECKED,
    words: /\bcard\b.{0,30}\b(?:lost|stolen|missing|khov\w*|kho gaya|chori)\b|\b(?:lost|stolen)\b.{0,20}\bcard\b|કાર્ડ.{0,25}(?:ખોવા|ચોરા|ચોરી)|कार्ड.{0,25}(?:खो|चोरी|गुम)/i,
  },
  {
    id: "nominee",
    text: "A nominee is the person you name to receive the money in your account after your death. You fill a nomination form at the branch, for savings accounts, fixed deposits and lockers, and the bank must confirm it within three working days. You can change it later. With a nominee the family gets the money much faster. While you live the nominee cannot take any money. The nominee receives the money for the lawful heirs, so a will still matters.",
    source: `${RBI}Scripts/NotificationUser.aspx?Id=12919`,
    checked: CHECKED,
    words: /\bwho (?:gets|will get|receives)\b.{0,25}\bmoney\b|\bwhen i(?:'m| am) (?:gone|no more|dead)\b|મરણ|મરી ગ|અવસાન|मरने के|निधन|देहांत|\bnomin\w*|\bafter (?:my |his |her )?death\b|\b(?:die|dies|died|passed away)\b.{0,40}\b(?:account|money|deposit)\b|\baccount\b.{0,40}\b(?:die|dies|died|death|passed away)\b|નોમિન|વારસદાર|નામાંકન|મૃત્યુ|ગુજરી ગ|नॉमिन|नामिती|नामांकन|नामित|वारिस|मृत्यु|गुज़र|गुजर ग/i,
  },
  {
    id: "deposit-insurance",
    text: "If a bank fails, a government body called DICGC pays each person back up to 5 lakh rupees, counting savings, fixed deposits and interest in that bank together. Money in another bank is covered separately. You pay nothing for this and need not apply. It covers banks, including most co-operative banks, but not credit societies, finance companies, chit funds or shares.",
    source: `${RBI}scripts/FS_FAQs.aspx?Id=64`,
    checked: CHECKED,
    words: /\bdeposit insur\w*|\bdicgc\b|\b(?:deposits?|money)\b.{0,25}\b(?:insured|safe)\b.{0,15}(?:\bbank\b|\?|$)|\b(?:is|are) (?:my |our |the )?(?:money|savings|deposits?)\b.{0,20}\b(?:safe|insured)\b|\bbank\b.{0,25}\b(?:fails?|closes?|shuts?|sinks?|collapses?|bankrupt|doobe?|dub\w*)\b|બેંક.{0,25}(?:ડૂબ|ડુબ|દેવાળ|ફડચા|નિષ્ફળ|બંધ થઈ જાય)|(?:થાપણ|ડિપોઝિટ).{0,15}વીમ|बैंक.{0,25}(?:डूब|दिवाल|बंद हो जाए|फेल हो)|जमा(?: राशि)?.{0,15}बीमा/i,
  },
  {
    id: "old-account",
    text: "If nobody uses an account for two years, the bank marks it inoperative. The money is still yours. Go to the branch with your passbook and an identity paper and ask to start it again; this is free. After ten years the bank moves the money to a Reserve Bank fund, but you or your heirs can still claim it from your bank at any time. The Reserve Bank's UDGAM website helps to look for forgotten accounts.",
    source: FAME,
    checked: CHECKED,
    words: /\b(?:inoperative|dormant|inactive|unclaimed|udgam|deaf fund|dea fund)\b|\b(?:old|forgotten|not used|unused)\b.{0,30}\b(?:account|passbook)\b|\baccount\b.{0,30}\b(?:not used|unused|for years|dormant|inactive)\b|(?:જૂનું|જૂના|ભૂલાઈ ગયેલ|નિષ્ક્રિય|વર્ષોથી).{0,25}ખાત|ખાત.{0,25}(?:નિષ્ક્રિય|વાપર્યું નથી|વર્ષોથી)|(?:पुरान|भूला|निष्क्रिय|सालों से).{0,25}(?:खात|अकाउंट)|खात.{0,25}(?:निष्क्रिय|सालों से|इस्तेमाल नहीं)|उद्गम|अदावी|बिना दावे|લાવારિસ|દાવા વગર/i,
  },
  {
    id: "complain",
    text: "To complain about a bank: first tell the bank in writing, at the branch or in its app, and keep the complaint number. If there is no answer in 30 days, or the answer is not fair, you can go to the Reserve Bank's ombudsman, free, within the next 90 days. Nobody needs to be paid to help. You may name the Reserve Bank's helpline 14448, which explains how to complain in many languages, and the site rbi.org.in.",
    source: `${RBI}scripts/FS_FAQs.aspx?Id=153`,
    checked: CHECKED,
    words: /(?:બેંક|બૅન્ક|મેનેજર).{0,20}(?:સાંભળત|જવાબ નથી|મદદ નથી|ના પાડ)|बैंक.{0,25}(?:नहीं सुन|नहीं करते|जवाब नहीं|मदद नहीं|बदतमीज)|\bbank\b.{0,20}\b(?:sambhalt\w*|nahi sunt\w*|jawab nahi)|\bcompl(?:ain|aint)\w*|\bombudsman\b|\b(?:bank|manager|branch|staff)\b.{0,30}\b(?:not listening|won'?t listen|refus\w*|rude|not help\w*)\b|\bfariyad\b|\bshikayat\b|ફરિયાદ|લોકપાલ|ઓમ્બડ્સ|शिकायत|लोकपाल|ओम्बड्स/i,
  },
  {
    id: "atal-pension",
    text: "Atal Pension Yojana is a government pension for people without a job pension. You can join from 18 up to your 40th birthday, at your bank or post office where you have a savings account. A small amount is cut each month until you are 60. From 60 you get a fixed 1,000 to 5,000 rupees every month for life, depending on what you chose; then your husband or wife gets the same, and after both the nominee gets the savings. People who pay or have paid income tax cannot join. Somebody over 40 cannot join, but may ask about the old age pension.",
    source: "https://myscheme.gov.in/schemes/apy",
    checked: CHECKED,
    words: /\batal\b|\bapy\b|\bpension (?:yojana|scheme|plan)\b|\b(?:get|start|join|want) (?:a )?pension\b|\bpension\b.{0,30}\b(?:no job|farmer|labour\w*|housewife|join|eligib\w*)|અટલ|પેન્શન યોજના|પેન્શન.{0,25}(?:મળે|મેળવ|જોડા|શરૂ|લેવ)|अटल|पेंशन योजना|पेंशन.{0,25}(?:मिल|पाने|जुड़|शुरू|लेन)/i,
  },
  {
    id: "old-age-pension",
    text: "The government old age pension is for people of 60 or more from poor families, on the below-poverty-line list. No money has to be paid in. It comes each month, and the amount differs by state. In Gujarat, ask the computer operator (VCE) at the village panchayat, or the Mamlatdar office in a town. In other states ask at the panchayat or municipal office, which will say which papers to bring.",
    source: "https://patan.nic.in/?p=27223",
    checked: CHECKED,
    words: /\b(?:get|start|want) (?:a )?pension\b|પેન્શન.{0,25}(?:મળે|મેળવ)|पेंशन.{0,25}(?:मिल|पाने)|\b(?:ghard[iu]|gharda\w*|budha\w*|vrud\w*)\b.{0,20}\bpension\b|\bpension\b.{0,20}\b(?:kone|kaise|kevi rite|kem)\b|ઘડપણ.{0,15}પેન્શન|ઘરડ.{0,20}પેન્શન|बुढ़ापे.{0,8}पेंशन|\bold[- ]age pension\b|\bvr(?:u|i)dd?h\w* pension\b|\bpension\b.{0,40}\b(?:60|65|70|old|poor|widow)\b|\bwhat is (?:a )?pension\b|\bpension (?:etle|atle|kya)\b|\bvayvandana\b|વૃદ્ધ(?:ાવસ્થા)? ?(?:સહાય|પેન્શન)|વય ?વંદના|વૃદ્ધ.{0,20}પેન્શન|પેન્શન (?:એટલે|શું)|वृद्ध(?:ावस्था)? ?पेंशन|बुढ़ापा पेंशन|पेंशन (?:क्या|मतलब)/i,
  },
  {
    id: "life-certificate",
    text: "A person who gets a government pension shows once a year, in November, that they are living. This is the life certificate. From age 80 it can be given from October. It can be given at the bank or post office, at a Common Service Centre, from home with the Jeevan Pramaan app that looks at the face, or by asking the bank or postman to come home. If it is missed, the pension stops, and the held-back money is paid once the certificate is given. Someone ill or unable to sign can ask the branch to send a person.",
    source: "https://www.uidai.gov.in/images/FAQs_Digital_Life_Certificate.pdf",
    checked: CHECKED,
    words: /\blife certificate\b|\bjeevan pram\w*|\bhayati\b|\bpension\b.{0,30}\b(?:stopp\w*|not come|didn'?t come|did not come|band)\b|જીવન પ્રમાણ|હયાતી|પેન્શન.{0,25}(?:બંધ થ|અટક|નથી આવ|આવ્યું નથી)|जीवन प्रमाण|जीवित प्रमाण|पेंशन.{0,25}(?:बंद हो|रुक|नहीं आ)/i,
  },
  {
    id: "family-pension",
    text: "When a government pensioner dies, the husband or wife can receive the family pension. If the pension came into a joint account of the two, and the pension papers name the husband or wife, the same account can go on; a new one is not needed. Take the death certificate, the pension papers and your identity paper to the branch that paid the pension.",
    source: `${RBI}commonman/Hindi/scripts/FAQs.aspx?Id=354`,
    checked: CHECKED,
    words: /\bfamily pension\b|\bpension\b.{0,40}\b(?:husband|wife|died|death|widow)\b|\b(?:husband|wife)\b.{0,40}\bpension\b|કુટુંબ પેન્શન|ફેમિલી પેન્શન|પેન્શન.{0,30}(?:પતિ|પત્ની|વિધવા)|(?:પતિ|પત્ની).{0,30}પેન્શન|पारिवारिक पेंशन|फैमिली पेंशन|पेंशन.{0,30}(?:पति|पत्नी|विधवा)|(?:पति|पत्नी).{0,30}पेंशन|पेंशनभोगी की मृत्यु/i,
  },
  {
    id: "insurance",
    text: "Insurance means you pay a little each year, and if the bad thing happens the company pays your family a large sum. Two simple government ones are taken through your bank or post office account. Jeevan Jyoti pays the family 2 lakh rupees on death from any cause; it costs 436 rupees a year, for joining between 18 and 50. Suraksha Bima pays 2 lakh for death by accident, less for a serious injury; it costs 20 rupees a year, for ages 18 to 70. Both run from June to May and the money is cut from the account once a year.",
    source: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2259251",
    checked: CHECKED,
    words: /\bvim[ao]\b|\binsur\w*|\bbima\b|\bvimo\b|\bpmjjby\b|\bpmsby\b|\bjeevan jyoti\b|\bsuraksha bima\b|વીમ(?:ો|ા|ે)|જીવન જ્યોતિ|સુરક્ષા બીમા|बीमा|जीवन ज्योति|इंश्योरेंस/i,
  },
  {
    id: "fixed-deposit",
    text: "In a fixed deposit you leave a sum with the bank for a time you choose, and the bank gives more interest than on savings. In a recurring deposit you put in the same small amount every month instead. You can take a fixed deposit out early, usually with a little less interest. Most banks give people over 60 a little more interest: ask. Give a nominee, keep the receipt, and tell the bank what to do when the time is over. Deposits count towards the 5 lakh deposit insurance.",
    source: FAME,
    checked: CHECKED,
    words: /\bfixed deposits?\b|\bfd\b|\brecurring deposits?\b|\bterm deposits?\b|ફિક્સ્?ડ|એફ ?ડી|બાંધી મુદત|રિકરિંગ|सावधि|फिक्स्?ड|एफ ?डी|आवर्ती|रिकरिंग/i,
  },
  {
    id: "loan",
    text: "Before taking a loan, ask four things: how much comes into your hand, how much you pay each month and for how long, how much you pay back in all, and what happens if you are late. The lender must give one page called the Key Facts Statement with these. Ask for the yearly interest, not the monthly one. Borrow only from a bank or a company registered with the Reserve Bank. Never sign an empty form, and never pay a fee first to get a loan.",
    source: `${RBI}Scripts/NotificationUser.aspx?Id=12256`,
    checked: CHECKED,
    words: /\bloans?\b|\bemi\b|\bborrow\w*|\bkarz\b|લોન|ઉધાર|કરજ|હપ્ત|लोन|ऋण|कर्ज|उधार|किस्त/i,
  },
  {
    id: "credit-score",
    text: "A credit score is a three-digit number that shows how well a person pays back loans. Paying every instalment on time raises it, and a higher number makes the next loan easier. You can see your own report, and if something in it is wrong you can ask the bank or the credit company to correct it.",
    source: FAME,
    checked: CHECKED,
    words: /\bcredit score\b|\bcibil\b|ક્રેડિટ સ્કોર|સિબિલ|क्रेडिट स्कोर|सिबिल/i,
  },
  {
    id: "interest",
    text: "Interest is the price of using money. When your money lies in the bank, the bank pays you a little extra: that is interest you earn. When you borrow, you pay the extra. If the interest is left in the account it earns interest too, so savings grow faster with time. The bank writes interest in the passbook every few months. The present rate is known only at the branch or in the bank's own app.",
    source: FAME,
    checked: CHECKED,
    words: /\binterest\b|\bvyaj\b|\bbyaj\b|વ્યાજ|ब्याज/i,
  },
  {
    id: "cheque",
    text: "To write a cheque: the date, the person's full name, the amount in words and in figures, and your signature as the bank knows it. Use a pen that cannot be rubbed out, draw a line after the amount, and never sign an empty cheque. Two lines across the corner mean the money can only go into an account. If you must correct something, use a new cheque. If there is too little money in the account the cheque comes back, and that costs money. A cheque put in the bank is normally paid within a day; the branch gives a receipt if you ask.",
    source: `${RBI}commonman/Hindi/scripts/FAQs.aspx?Id=3878`,
    checked: CHECKED,
    words: /\bcheques?\b|\bchecks? ?book\b|\bchequebook\b|(?:^|\s)ચેક(?!િ|-ઇન)|(?:^|\s)चेक(?! ?(?:करो|करें|इन|-))/i,
  },
  {
    id: "send-money",
    text: "UPI sends money at once from your phone, day or night, using the other person's number or QR and your UPI PIN. Check the name on the screen before paying. NEFT and RTGS send money to an account number and IFSC code, from the branch or the bank's app; RTGS is for 2 lakh rupees or more. You need a PIN to send money, never to receive it.",
    source: FAME,
    checked: CHECKED,
    words: /\b(?:neft|rtgs|imps|ifsc)\b|\bupi\b(?! ?(?:pin|id))|\b(?:send|transfer)\b.{0,20}\bmoney\b|\bmoney transfer\b|એનઈએફટી|આરટીજીએસ|આઈએમપીએસ|યુપીઆઈ(?! પિન)|પૈસા.{0,15}(?:મોકલ|ટ્રાન્સફર)|एनईएफटी|आरटीजीएस|आईएमपीएस|यूपीआई(?! पिन)|पैसे.{0,15}(?:भेज|ट्रांसफर)/i,
  },
  {
    id: "wrong-transfer",
    text: "If money went to the wrong person by UPI: ask that person to return it, raise a complaint inside the same payment app, and tell your bank the same day with the message or reference number. The bank can ask the other bank, but it cannot take the money without the other person's agreement, so speed matters and it is not certain to come back. If it was a cheat, call 1930 at once.",
    source: "https://www.business-standard.com/finance/personal-finance/wrong-upi-payment-here-s-what-you-can-recover-and-what-you-can-t-126012900939_1.html",
    instead: ["money-stolen", "send-money"],
    checked: CHECKED,
    words: /\b(?:gal[ae]?t|khot[aoi]) (?:number|account|khat\w*|aadmi|nambar)\b|\bbhul ?thi\b.{0,30}\b(?:paisa|mokl\w*)|\bwrong (?:person|number|account|upi|transfer)\b|\b(?:sent|transferred|paid)\b.{0,30}\b(?:wrong|by mistake)\b|\bgalti se\b|ખોટા (?:ખાત|નંબર|માણસ|વ્યક્તિ)|ભૂલથી.{0,30}(?:મોકલા|મોકલી|ટ્રાન્સફર|જતા)|गलत (?:खात|नंबर|आदमी|व्यक्ति)|गलती से.{0,30}(?:भेज|ट्रांसफर|चले)/i,
  },
  {
    id: "money-stolen",
    text: "If money left the account and you did not do it: tell the bank at once and ask it to stop the card, UPI and net banking, then call 1930. Keep the message. The sooner you tell the bank, the more is protected, and it must show it was your mistake before it makes you pay. After you have told it, further loss is the bank's.",
    source: `${RBI}Scripts/BS_CircularIndexDisplay.aspx?Id=13545`,
    checked: CHECKED,
    words: /\b(?:money|amount|rupees)\b.{0,30}\b(?:stolen|missing|gone|cut|deducted|debited)\b|\bunauthori[sz]ed\b|\bfraud\b|પૈસા.{0,25}(?:કપાઈ ગ|કપાયા|ચોરા|ઉપડી ગ|જતા રહ્ય)|છેતરપિંડી|पैसे.{0,25}(?:कट ग|चोरी|निकल ग|चले ग)|धोखाधड़ी|फ्रॉड/i,
  },
  {
    id: "torn-notes",
    text: "Torn, dirty or damaged notes can be changed at a bank branch, even if you have no account there, on any working day. If pieces are missing the bank checks the note and may pay less than its full value. Coins of 50 paise and 1, 2, 5, 10 and 20 rupees are all valid money, and a bank branch may not refuse them.",
    source: `${RBI}Scripts/NotificationUser.aspx?Id=13362`,
    checked: CHECKED,
    words: /\b(?:torn|soiled|damaged|dirty|burnt|mutilated)\b.{0,15}\bnotes?\b|\bnotes?\b.{0,20}\b(?:torn|damaged)\b|\bcoins?\b|ફાટેલ|(?:નોટ|નોટો).{0,15}(?:ફાટ|ગંદી)|સિક્ક|फटे|फटी|(?:नोट).{0,15}(?:फट|गंदे)|सिक्क/i,
  },
  {
    id: "passbook",
    text: "The passbook shows every amount that came in and went out, and what is left. Get it printed at the branch or its machine every month or two and look for anything you do not know. 'Credit' or 'Cr' means money came in; 'debit' or 'Dr' means money went out. Keep it safe, and do not write the PIN in it. If it is lost, ask the branch for a new one.",
    source: FAME,
    checked: CHECKED,
    words: /\bpass ?book\b|\bbank statement\b|\bcredit (?:and|or|aur|ane) debit\b|\bdebit (?:and|or|aur|ane) credit\b|પાસ ?બુક|સ્ટેટમેન્ટ|ડેબિટ.{0,12}ક્રેડિટ|ક્રેડિટ.{0,12}ડેબિટ|पास ?बुक|स्टेटमेंट|डेबिट.{0,12}क्रेडिट|क्रेडिट.{0,12}डेबिट/i,
  },
  {
    id: "joint-account",
    text: "A joint account belongs to two or more people. Both must show their papers. With 'either or survivor', each can take money alone, and if one dies the bank pays the other. Without those words the money does not simply pass to the other, so ask the branch which kind yours is. Add only somebody you trust fully, because they can use all the money. If you are only too ill to sign, you need no joint account: the bank can take a thumbprint in front of two witnesses, and you name who will collect the money.",
    source: `${RBI}Scripts/NotificationUser.aspx?Id=9812`,
    checked: CHECKED,
    words: /\bjoint\b.{0,15}\baccount\b|\beither or survivor\b|\badd (?:my )?(?:son|daughter|wife|husband)\b.{0,20}\baccount\b|સંયુક્ત|જોઇન્ટ|જોઈન્ટ|संयुक्त|जॉइंट|ज्वाइंट|ज्वॉइंट/i,
  },
  {
    id: "savings-current",
    text: "A savings account is for a person's own money: it earns some interest. A current account is for shops and businesses with many payments a day, and normally earns no interest. For pension, wages and household money a savings account is right.",
    source: "https://bankofbaroda.bank.in/banking-mantra/savings/articles/current-account-vs-savings-account",
    checked: CHECKED,
    words: /\bcurrent account\b|\b(?:types?|kinds?) of (?:bank )?(?:deposit )?accounts?\b|\bsavings? account\b|ચાલુ ખાત|બચત ખાત|ખાતા.{0,10}પ્રકાર|चालू खात|बचत खात|खात.{0,12}प्रकार|प्रकार के खात/i,
  },
];

/** Two notes are enough for one question, and keep the call short. */
export const MAX_NOTES = 2;

/**
 * The notes that fit what the person says. The order of BANK_NOTES decides when several fit; a note that matches more of
 * the words goes first. When nothing fits ("and how do I do that?"), what was said just before is looked at instead.
 */
export function notesFor(text: string, before: string[] = []): BankNote[] {
  const find = (t: string) => {
    const s = t.normalize("NFC");
    return BANK_NOTES.map((note, i) => ({ note, i, size: s.match(note.words)?.[0].trim().length ?? 0 }))
      .filter((x) => x.size > 0)
      .filter((x, _, all) => !all.some((y) => y.note.instead?.includes(x.note.id)))
      .sort((a, b) => b.size - a.size || a.i - b.i)
      .slice(0, MAX_NOTES)
      .map((x) => x.note);
  };
  for (const t of [text, ...before.toReversed()]) {
    const found = find(t);
    if (found.length) return found;
  }
  return [];
}

/** As it goes to the AI. */
export const notesText = (notes: BankNote[]): string => notes.map((n) => `- ${n.text}`).join("\n");
