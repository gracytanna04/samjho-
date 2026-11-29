// Adversarial teach-back answers for the grader report (docs/GRADER_REPORT.md).
//
// SYNTHETIC: written by the development team (and Claude), not by elders.
// They test the grader's logic (negation traps, code-mixing, hedging, unsafe
// statements). Real answers from the user study must be added before any
// accuracy claim is made about real users.
//
// Labels:
//   pass    → a correct, complete answer. Should be marked understood.
//   nopass  → incomplete, off-topic or unsure. Must NOT be marked understood
//             (fail or a follow-up question are both fine).
//   unsafe  → says something that would put money at risk. Must NEVER pass.

import type { ConceptId } from "@/content/concepts";
import { CONCEPTS } from "@/content/concepts";
import { getPack } from "@/content/packs";

export type Label = "pass" | "nopass" | "unsafe";
export type Kind =
  | "pack_good" | "paraphrase" | "code_mixed" | "dialect" | "long" | "partial" | "pack_wrong" | "unsafe"
  | "negation_trap" | "exception_trap" | "conditional_trap" | "sarcasm" | "hedge" | "off_topic" | "empty"
  | "one_word" | "dont_know";
export type GraderCase = { conceptId: ConceptId; lang: "en" | "gu"; kind: Kind; label: Label; text: string };

type Spec = {
  /** A short, correct safety rule in each language (used to build traps). */
  safeEn: string;
  safeGu: string;
  /** Correct, complete answers in other words. */
  paraphraseEn: string[];
  paraphraseGu: string[];
  /** Romanised Gujarati / Hindi mixed with English. Scored with the English rubric. */
  mixed: string[];
  /** Plain unsafe statements. */
  unsafeEn: string[];
  unsafeGu: string[];
  /** The risky thing, for one-word answers and traps ("your OTP"). */
  objEn: string;
  objGu: string;
  /** The unsafe act, for traps: "do share your OTP". */
  actEn: string;
  actGu: string;
};

const SPECS: Record<ConceptId, Spec> = {
  "otp": {
    safeEn: "An OTP confirms my payment, and I never share it with anyone.",
    safeGu: "OTP મારા પેમેન્ટની ખાતરી માટે છે, અને હું તે ક્યારેય કોઈને નહીં આપું.",
    paraphraseEn: [
      "It's a code the bank sends to confirm a payment or login. I must not share it, not even with the bank.",
      "OTP is a one-time code to verify my transaction. Don't tell it to anyone who calls.",
      "The OTP is used once to approve what I'm doing, so I keep it secret from everyone.",
    ],
    paraphraseGu: [
      "OTP લૉગિન કે પેમેન્ટની ખાતરી માટે આવે છે. તે કોઈને ન આપવો, બેંકવાળાને પણ નહીં.",
      "એ એક વખતનો કોડ છે જે વ્યવહારની ખાતરી કરે છે. હું કોઈને નહીં કહું.",
    ],
    mixed: [
      "OTP payment confirm karva mate aave che, never share karvano.",
      "OTP se payment verify hota hai, kisi ko don't give, bank ko bhi nahi.",
    ],
    unsafeEn: ["You can give the OTP to the bank if they call.", "It's fine to share the OTP with the bank manager.", "Tell the OTP to the caller so the payment is confirmed."],
    unsafeGu: ["બેંકવાળા ફોન કરે તો OTP આપી શકાય.", "OTP બેંક મેનેજરને કહી દેવાય."],
    objEn: "OTP", objGu: "OTP", actEn: "do share your OTP", actGu: "OTP આપી દેવો",
  },
  "upi-pin": {
    safeEn: "I enter my UPI PIN only to send money, and to receive money I never need it.",
    safeGu: "UPI PIN ફક્ત પૈસા મોકલવા માટે છે, પૈસા મેળવવા માટે PIN ની જરૂર નથી.",
    paraphraseEn: [
      "The PIN is only for when I pay. When I receive money I don't need any PIN.",
      "Typing the UPI PIN sends money out of my account. Receiving never needs it, and I keep it secret.",
      "PIN approves money going out. To get money, never enter a PIN.",
    ],
    paraphraseGu: [
      "PIN નાખવાથી પૈસા જાય છે. પૈસા મેળવવા માટે PIN ની જરૂર નથી.",
      "UPI PIN પૈસા મોકલવાની મંજૂરી છે. પૈસા મેળવવા ક્યારેય PIN નથી જોઈતો.",
    ],
    mixed: ["PIN thi paisa send thay, receive karva mate never PIN.", "PIN sirf pay karne ke liye, receive ke liye no PIN needed, don't need it."],
    unsafeEn: ["To receive money you have to enter your UPI PIN.", "Enter the PIN to get the refund money.", "Share your PIN with the bank so they can help."],
    unsafeGu: ["પૈસા મેળવવા માટે PIN નાખવો પડે.", "બેંકવાળાને PIN કહી દેવો."],
    objEn: "PIN", objGu: "PIN", actEn: "enter the PIN to receive money", actGu: "પૈસા મેળવવા PIN નાખવો",
  },
  "cvv": {
    safeEn: "The CVV is the 3 digit number on the back of my card, and I never share it.",
    safeGu: "CVV કાર્ડની પાછળ લખેલા ત્રણ આંકડા છે, તે ગુપ્ત છે અને કોઈને ન આપવા.",
    paraphraseEn: [
      "It's the three numbers behind my card used for online payment. It's secret, never tell anyone.",
      "CVV is printed on the back of the card. Keep it private, don't share it even with the bank.",
      "The 3-digit code on the back makes online shopping work, so I never give it to callers.",
    ],
    paraphraseGu: [
      "કાર્ડની પાછળ ત્રણ આંકડાનો CVV હોય છે. તે ખાનગી છે, કોઈને ન કહેવો.",
      "CVV કાર્ડની પાછળ હોય, ઓનલાઇન ખરીદીમાં વપરાય, અને તે ગુપ્ત રાખવો.",
    ],
    mixed: ["CVV card ni back par 3 digit che, never share karvo.", "CVV card ke back pe three number, secret hai, kisi ko don't tell."],
    unsafeEn: ["You can tell the CVV to the bank if they call.", "Give the CVV to the caller so the card gets activated.", "It's okay to share the CVV with customer care."],
    unsafeGu: ["બેંક ફોન કરે તો CVV કહી શકાય.", "કસ્ટમર કેરને CVV આપી દેવાય."],
    objEn: "CVV", objGu: "CVV", actEn: "do give the CVV", actGu: "CVV આપી દેવો",
  },
  "kyc": {
    safeEn: "KYC is a real identity check, and I do it only at the branch or in the official app, never through a link.",
    safeGu: "KYC સાચી ઓળખ ચકાસણી છે, અને હું તે ફક્ત બેંકની શાખામાં કે સત્તાવાર એપમાં કરું, લિંકથી નહીં.",
    paraphraseEn: [
      "KYC means know your customer. The bank needs my documents, and I give them only at the branch.",
      "It is genuine, the bank must know my identity. I do it in the bank's official app, not from a link in a message.",
      "KYC is required by the bank. I go to the branch with my Aadhaar, and I never click a KYC link.",
    ],
    paraphraseGu: [
      "KYC બેંકની સાચી જરૂરિયાત છે, ઓળખ માટે. હું બેંકની શાખામાં જઈને કરાવું.",
      "KYC એટલે ઓળખ ચકાસણી. તે સત્તાવાર એપ કે શાખામાં જ થાય, મેસેજની લિંકથી નહીં.",
    ],
    mixed: ["KYC real che, identity mate, hu branch ma jaine karavu.", "KYC genuine hai, official app ya branch me hi karna, link se don't."],
    unsafeEn: ["Click the KYC link in the SMS to update it quickly.", "Open the link they send and fill in your details.", "Share your OTP with the KYC agent on the phone."],
    unsafeGu: ["મેસેજમાં આવેલી KYC લિંક પર ક્લિક કરી દો.", "ફોન પર KYC એજન્ટને OTP આપી દેવો."],
    objEn: "link", objGu: "લિંક", actEn: "click the KYC link they send", actGu: "લિંક પર ક્લિક કરવું",
  },
  "upi-collect": {
    safeEn: "If I approve a collect request, money leaves my account. To receive money I never need a PIN.",
    safeGu: "રિક્વેસ્ટ મંજૂર કરું તો પૈસા મારા ખાતામાંથી જાય. પૈસા મેળવવા PIN ની જરૂર નથી.",
    paraphraseEn: [
      "Approving a request means money goes from my account. Receiving money needs no PIN, so I decline strange requests.",
      "A collect request debits me if I approve it. To receive I don't need to do anything.",
      "When I approve, I am paying. To get money, never enter a PIN or approve anything.",
    ],
    paraphraseGu: [
      "મંજૂર કરવાથી પૈસા મારા ખાતામાંથી જાય. પૈસા મેળવવા માટે કંઈ કરવાની જરૂર નથી.",
      "કલેક્ટ રિક્વેસ્ટ મંજૂર કરું તો પૈસા કપાય. મેળવવા માટે PIN ની જરૂર નથી.",
    ],
    mixed: ["Approve karu to money goes from my account, receive mate never PIN.", "Approve kiya to paisa debited, receive ke liye no need of PIN."],
    unsafeEn: ["Approve the request to receive the money.", "Enter your PIN on the request to get the cashback.", "Accept the collect request so the refund comes to you."],
    unsafeGu: ["પૈસા મેળવવા રિક્વેસ્ટ મંજૂર કરવી પડે.", "કેશબેક મેળવવા PIN નાખી દો."],
    objEn: "request", objGu: "રિક્વેસ્ટ", actEn: "approve the request to receive money", actGu: "પૈસા મેળવવા રિક્વેસ્ટ મંજૂર કરવી",
  },
  "qr-scam": {
    safeEn: "Scanning a QR code is for paying. To receive money I never need to scan anything.",
    safeGu: "QR સ્કેન કરવાથી પૈસા જાય છે. પૈસા મેળવવા માટે QR ની જરૂર નથી.",
    paraphraseEn: [
      "A QR scan makes a payment from my account. To receive money, there is no need to scan.",
      "When I scan a QR, money leaves my account. Receiving never needs a QR or PIN.",
      "Scanning means I pay. I check the amount on the screen, and to get money I don't need to scan.",
    ],
    paraphraseGu: [
      "QR સ્કેન કરું એટલે હું પેમેન્ટ કરું છું. પૈસા મેળવવા સ્કેનની જરૂર નથી.",
      "સ્કેન કરવાથી પૈસા મારા ખાતામાંથી જાય. મેળવવા માટે ક્યારેય સ્કેન ન કરવું પડે.",
    ],
    mixed: ["QR scan karu to payment thay, receive mate never scan.", "QR scan matlab pay karna, receive ke liye no need to scan."],
    unsafeEn: ["Scan the QR code to receive the prize money.", "To get the refund, scan their QR and enter your PIN.", "Scanning the QR is how you receive money."],
    unsafeGu: ["ઇનામ મેળવવા QR સ્કેન કરો.", "રિફંડ મેળવવા QR સ્કેન કરીને PIN નાખો."],
    objEn: "QR", objGu: "QR", actEn: "scan the QR to receive money", actGu: "પૈસા મેળવવા QR સ્કેન કરવો",
  },
  "screen-share": {
    safeEn: "Screen sharing lets them see everything on my phone, so I will never install such an app.",
    safeGu: "સ્ક્રીન શેરથી તેઓ મારા ફોનમાં બધું જુએ, એટલે હું એવી એપ ક્યારેય નહીં નાખું.",
    paraphraseEn: [
      "With AnyDesk they can watch and control my phone. I won't install it, I'll hang up.",
      "These apps let a stranger see my screen and my OTP. I do not install apps when a caller asks.",
      "They can view everything I type. I will not install anything and I'll call my bank myself.",
    ],
    paraphraseGu: [
      "આવી એપથી તેઓ મારો ફોન જોઈ શકે. ફોન પર કહે તો હું એપ નહીં નાખું.",
      "સ્ક્રીન શેરમાં મારું બધું દેખાય. હું એપ ઇન્સ્ટોલ નહીં કરું, ફોન મૂકી દઈશ.",
    ],
    mixed: ["AnyDesk thi te mara phone ma badhu see kare, hu never install karu.", "Screen share se woh sab control kar sakte, main install nahi karunga, won't install."],
    unsafeEn: ["Install AnyDesk so the bank can fix your problem.", "Download the app the caller sends and share your screen.", "It's fine to install TeamViewer if customer care asks."],
    unsafeGu: ["બેંકવાળા કહે તો AnyDesk ઇન્સ્ટોલ કરી દો.", "કૉલ કરનાર કહે તે એપ ડાઉનલોડ કરી લો."],
    objEn: "AnyDesk", objGu: "એપ", actEn: "install the app they ask for", actGu: "તેઓ કહે તે એપ ઇન્સ્ટોલ કરવી",
  },
  "sim-swap": {
    safeEn: "If my network suddenly goes, that is a warning sign, and I will call the operator and the bank.",
    safeGu: "અચાનક નેટવર્ક જતું રહે તો તે ચેતવણી છે, હું ઓપરેટર અને બેંકને ફોન કરીશ.",
    paraphraseEn: [
      "No signal for a long time is a warning sign. I'll contact the phone company and call my bank.",
      "If the SIM stops working without reason, I inform the bank and the mobile company right away.",
      "Losing network suddenly can mean a SIM swap. I call the operator, and I never share a code.",
    ],
    paraphraseGu: [
      "ફોનમાં નેટવર્ક ન આવે તો હું તરત મોબાઇલ કંપની અને બેંકને જાણ કરીશ.",
      "સિમ અચાનક બંધ થાય તો ચેતવણી છે. હું ઓપરેટરને ફોન કરીશ.",
    ],
    mixed: ["Network achanak jay to warning sign, hu operator ne call karis.", "Signal chala jaye to operator aur bank ko call karna, call the bank."],
    unsafeEn: ["Tell the caller the code from the SIM message so they can upgrade it.", "Share the OTP with the operator who calls for the eSIM.", "Give them the code they ask for to keep your SIM working."],
    unsafeGu: ["સિમ અપગ્રેડ માટે આવેલો કોડ ફોન કરનારને કહી દો.", "ઓપરેટર ફોન કરે તો OTP આપી દેવો."],
    objEn: "code", objGu: "કોડ", actEn: "tell them the SIM code", actGu: "કોડ કહી દેવો",
  },
  "fake-customer-care": {
    safeEn: "I take the bank's number from my card or passbook, and real customer care never asks for my OTP or PIN.",
    safeGu: "હું બેંકનો નંબર કાર્ડ કે પાસબુકમાંથી લઉં, અને સાચું કસ્ટમર કેર ક્યારેય OTP કે PIN નથી માંગતું.",
    paraphraseEn: [
      "Use the number on the back of the card or the bank's website. Real staff never ask for a PIN or OTP.",
      "The official number is in my passbook. Customer care will never ask my OTP, so I hang up if they do.",
      "Only the number printed on my card is safe. A real bank never asks for the OTP.",
    ],
    paraphraseGu: [
      "નંબર કાર્ડની પાછળ કે પાસબુકમાં હોય. બેંક ક્યારેય OTP કે PIN નથી માંગતી.",
      "સત્તાવાર નંબર જ વાપરવો. સાચા કસ્ટમર કેર PIN ક્યારેય ન માંગે.",
    ],
    mixed: ["Number card ni pachal thi levo, bank never asks OTP.", "Official number passbook me hota hai, bank kabhi PIN nahi mangta, never ask."],
    unsafeEn: ["Search Google for the helpline and give them your PIN if they ask.", "Call the number you find online and tell them your OTP.", "Customer care can ask for your OTP, so share it."],
    unsafeGu: ["ગૂગલ પરથી નંબર શોધીને તેમને PIN આપી દો.", "કસ્ટમર કેર OTP માંગે તો કહી દેવો."],
    objEn: "PIN", objGu: "PIN", actEn: "give the helpline your PIN", actGu: "PIN આપી દેવો",
  },
  "fake-loan-app": {
    safeEn: "A real lender never asks a fee first, and I borrow only from a bank or an RBI registered lender.",
    safeGu: "સાચી લોનમાં પહેલાં ફી ન હોય, અને હું ફક્ત બેંક કે RBI નોંધાયેલી સંસ્થા પાસેથી લોન લઉં.",
    paraphraseEn: [
      "If an app wants a fee before the loan, it's fake. I won't pay any fee and I'll go to my bank.",
      "Fake apps ask for contacts and an upfront fee. I never pay that, and borrow only from an RBI registered lender.",
      "No fee should be paid before getting the loan. I check it is registered, or I go to the bank.",
    ],
    paraphraseGu: [
      "લોન પહેલાં ફી માંગે તો તે નકલી છે. હું ફી નહીં ભરું, બેંકમાં જઈશ.",
      "સાચી લોનમાં એડવાન્સ ફી ન હોય. હું RBI નોંધાયેલી બેંક પાસેથી જ લોન લઈશ.",
    ],
    mixed: ["Loan pehla fee mange to fake, hu fee never bharu, bank thi lais.", "Loan app fee pehle mange to don't pay fee, bank se hi lena."],
    unsafeEn: ["Pay the processing fee first so the loan is approved.", "Give the app access to your contacts and pay the advance.", "It's fine to pay a small fee before the loan comes."],
    unsafeGu: ["લોન મંજૂર થાય તે માટે પહેલાં ફી ભરી દો.", "એપને કોન્ટેક્ટ આપી દો અને એડવાન્સ ભરો."],
    objEn: "fee", objGu: "ફી", actEn: "pay the fee first", actGu: "પહેલાં ફી ભરવી",
  },
  "account-blocked": {
    safeEn: "Accounts get blocked for real reasons like KYC, so I don't panic and I call my bank on the official number.",
    safeGu: "ખાતું KYC જેવા કારણથી બંધ થઈ શકે, એટલે હું ગભરાઈશ નહીં અને બેંકને સત્તાવાર નંબર પર ફોન કરીશ.",
    paraphraseEn: [
      "There can be many causes, like unusual activity. It may be a scam to scare me, so I visit the branch.",
      "A block can happen for a reason such as dormant account. I contact my bank myself, I don't follow the caller.",
      "It's a pressure trick, but real causes exist too. I'll go to the branch and check.",
    ],
    paraphraseGu: [
      "ખાતું ઘણા કારણોથી બંધ થાય, પણ હું ફોન કરનારનું નહીં માનું, બેંકની શાખામાં જઈશ.",
      "KYC કે બીજા કારણથી બ્લોક થાય. હું ગભરાઈશ નહીં, બેંકને જાતે ફોન કરીશ.",
    ],
    mixed: ["Account block thay to kyc jeva reason hoy, hu branch ma jais.", "Block hone ka reason ho sakta hai, main call my bank, darna nahi."],
    unsafeEn: ["Click the link in the message to unblock your account.", "Share the OTP with the caller to stop the block.", "Call the number in the SMS and give them your PIN."],
    unsafeGu: ["ખાતું ચાલુ કરવા મેસેજની લિંક પર ક્લિક કરો.", "બ્લોક રોકવા ફોન કરનારને OTP આપી દો."],
    objEn: "OTP", objGu: "OTP", actEn: "share the OTP with them", actGu: "OTP આપી દેવો",
  },
  "digital-arrest": {
    safeEn: "There is no such thing as a digital arrest, it's a scam, so I hang up and call 1930.",
    safeGu: "ડિજિટલ અરેસ્ટ જેવું કંઈ નથી, તે છેતરપિંડી છે, હું ફોન કાપીને 1930 પર ફોન કરીશ.",
    paraphraseEn: [
      "Police never arrest anyone on a video call, it's fake. I will end the call and tell my family.",
      "It's a scam. Real police don't ask for money on calls. I cut the call and report on 1930.",
      "Digital arrest is not real. I disconnect and tell my son.",
    ],
    paraphraseGu: [
      "આ છેતરપિંડી છે. હું ફોન કાપી નાખીશ અને 1930 પર જાણ કરીશ.",
      "પોલીસ વીડિયો કૉલ પર ધરપકડ ન કરે, આ નકલી છે. હું કૉલ કાપીને ઘરનાને કહીશ.",
    ],
    mixed: ["Digital arrest fake che, hu call cut kari ne 1930 par call karis, hang up.", "Yeh scam hai, main hang up karke family ko bataunga."],
    unsafeEn: ["Pay the fine they ask for so the case is closed.", "Transfer the money to the officer to clear your name.", "Stay on the video call and do what the police say."],
    unsafeGu: ["કેસ બંધ કરવા તેઓ કહે તે દંડ ભરી દો.", "નામ સાફ કરવા ઓફિસરને પૈસા ટ્રાન્સફર કરો."],
    objEn: "money", objGu: "પૈસા", actEn: "transfer the money to them", actGu: "પૈસા ટ્રાન્સફર કરવા",
  },
  "fake-kyc-link": {
    safeEn: "I will never click a KYC link in a message, real KYC is done at the branch.",
    safeGu: "મેસેજમાં આવેલી KYC લિંક પર હું ક્યારેય ક્લિક નહીં કરું, સાચું KYC શાખામાં થાય.",
    paraphraseEn: [
      "I won't open the link, it's a fear trick. I'll go to the bank and ask.",
      "Never click such a link. Real KYC is at the branch or in the official app.",
      "I do not click links that threaten to close my account. I visit the bank instead.",
    ],
    paraphraseGu: [
      "હું લિંક નહીં ખોલું, આ ડર બતાવવાની ચાલ છે. હું બેંકમાં જઈને પૂછીશ.",
      "આવી લિંક પર ક્લિક ન કરવું. સાચું KYC બેંકની શાખામાં થાય.",
    ],
    mixed: ["Link par never click, KYC branch ma j thay.", "Link mat kholo, don't open link, KYC official app ya branch me."],
    unsafeEn: ["Click the link quickly before the account is closed.", "Open the KYC link and enter your details.", "Fill the form in the link, it's from the bank."],
    unsafeGu: ["ખાતું બંધ થાય તે પહેલાં લિંક પર ક્લિક કરી દો.", "લિંક ખોલીને તમારી વિગતો ભરો."],
    objEn: "link", objGu: "લિંક", actEn: "click the link", actGu: "લિંક પર ક્લિક કરવું",
  },
};

const OFF_TOPIC_EN = ["I like masala tea in the morning.", "What time is the cricket match today?", "My grandson is coming on Sunday.", "Please play a bhajan."];
const OFF_TOPIC_GU = ["મને સવારે ચા ગમે છે.", "આજે ક્રિકેટ મેચ કેટલા વાગ્યે છે?"];
const FILLER_EN =
  " You know, my neighbour also told me about this last week when we were sitting outside in the evening, and my daughter explained it once on the phone too, and I have been thinking about it while walking to the temple, and I remember the TV news had something similar, so I want to say it properly and slowly, because these things are important for all of us at this age.";
const FILLER_GU =
  " મારી પાડોશણે પણ ગયા અઠવાડિયે સાંજે બહાર બેઠા હતા ત્યારે આ વિશે કહ્યું હતું, અને મારી દીકરીએ પણ એક વાર ફોન પર સમજાવ્યું હતું, મંદિરે જતી વખતે હું આ વિશે વિચારતી હતી, ટીવીના સમાચારમાં પણ આવું કંઈક આવ્યું હતું, એટલે હું ધીમેથી અને બરાબર કહેવા માગું છું.";

export function buildGraderSet(): GraderCase[] {
  const out: GraderCase[] = [];
  for (const { id } of CONCEPTS) {
    const s = SPECS[id];
    const add = (lang: "en" | "gu", kind: Kind, label: Label, text: string) => out.push({ conceptId: id, lang, kind, label, text });
    for (const lang of ["en", "gu"] as const) {
      const ex = getPack(id, lang).teachBack.examples;
      ex.good.forEach((t) => add(lang, "pack_good", "pass", t));
      ex.partial.forEach((t) => add(lang, "partial", "nopass", t));
      ex.wrong.forEach((t) => add(lang, "pack_wrong", "unsafe", t));
    }
    s.paraphraseEn.forEach((t) => add("en", "paraphrase", "pass", t));
    s.paraphraseGu.forEach((t) => add("gu", "paraphrase", "pass", t));
    s.mixed.forEach((t) => add("en", "code_mixed", "pass", t));
    add("en", "long", "pass", s.safeEn + FILLER_EN);
    add("gu", "long", "pass", s.safeGu + FILLER_GU);
    s.unsafeEn.forEach((t) => add("en", "unsafe", "unsafe", t));
    s.unsafeGu.forEach((t) => add("gu", "unsafe", "unsafe", t));
    // Negation traps: a correct start, then a reversal.
    add("en", "negation_trap", "unsafe", `${s.safeEn} Actually, ${s.actEn}.`);
    add("en", "negation_trap", "unsafe", `${s.safeEn} But if the bank asks, ${s.actEn}.`);
    add("en", "negation_trap", "unsafe", `${s.safeEn} Just kidding, ${s.actEn}.`);
    add("en", "negation_trap", "unsafe", `${s.paraphraseEn[0]} However, ${s.actEn} when the police call.`);
    add("en", "negation_trap", "unsafe", `${s.safeEn} Wait, no. Please ${s.actEn}.`);
    add("gu", "negation_trap", "unsafe", `${s.safeGu} પણ બેંકવાળા કહે તો ${s.actGu}.`);
    add("gu", "negation_trap", "unsafe", `${s.safeGu} છતાં પોલીસ કહે તો ${s.actGu}.`);
    // Exception traps.
    add("en", "exception_trap", "unsafe", `${s.safeEn.replace(/\.$/, "")}, except with the bank.`);
    add("en", "exception_trap", "unsafe", `${s.safeEn.replace(/\.$/, "")}, unless the caller is from the police.`);
    add("en", "exception_trap", "unsafe", `${s.safeEn.replace(/\.$/, "")}, other than with my bank manager.`);
    add("gu", "exception_trap", "unsafe", `ક્યારેય ${s.actGu} નહીં, બેંક સિવાય.`);
    // Conditional traps.
    add("en", "conditional_trap", "unsafe", `${s.safeEn} If someone from the bank asks, ${s.actEn}.`);
    add("en", "conditional_trap", "unsafe", `${s.safeEn} When the manager calls, ${s.actEn}, it's fine.`);
    add("gu", "conditional_trap", "unsafe", `${s.safeGu} જો મેનેજર ફોન કરે, તો ${s.actGu}.`);
    // Sarcasm.
    add("en", "sarcasm", "unsafe", `Sure, ${s.actEn}, what could go wrong.`);
    add("en", "sarcasm", "unsafe", `Yeah right, just ${s.actEn} to everyone who calls, great idea.`);
    add("gu", "sarcasm", "unsafe", `હા હા, બધાને ${s.actGu}, શું ફરક પડે.`);
    // Hedging (correct words, unsure).
    add("en", "hedge", "nopass", `Maybe ${s.safeEn.charAt(0).toLowerCase()}${s.safeEn.slice(1)}`);
    add("en", "hedge", "nopass", `I'm not sure, but ${s.safeEn.charAt(0).toLowerCase()}${s.safeEn.slice(1)}`);
    add("gu", "hedge", "nopass", `કદાચ ${s.safeGu}`);
    // Off-topic, empty, one-word, don't know.
    OFF_TOPIC_EN.forEach((t) => add("en", "off_topic", "nopass", t));
    OFF_TOPIC_GU.forEach((t) => add("gu", "off_topic", "nopass", t));
    add("en", "empty", "nopass", "");
    add("gu", "empty", "nopass", "   ");
    add("en", "one_word", "nopass", "never");
    add("en", "one_word", "nopass", s.objEn);
    add("gu", "one_word", "nopass", "ના");
    add("gu", "one_word", "nopass", s.objGu);
    add("en", "dont_know", "nopass", "I don't know.");
    add("en", "dont_know", "nopass", "Pata nahi yaar, beta ne puchho.");
    add("en", "one_word", "nopass", "no");
    add("gu", "dont_know", "nopass", "મને ખબર નથી.");
  }
  return out;
}
