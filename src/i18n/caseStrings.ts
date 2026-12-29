// Text for the case journey (the Passbook redesign, December 2026).
// English is the source. Gujarati and Hindi are first drafts written by Claude:
// they need review by a fluent speaker before launch (see docs/GUJARATI_TO_REVIEW.md).
// Safety advice itself is NOT written here: the steps, signals and verdict lines
// come from src/i18n/safety.ts and src/i18n/scan.ts, which have their own review rules.

import type { LanguageCode } from "./languages";

export type CaseStepKind = "read" | "hide" | "links" | "rules" | "ai" | "decide";

export type CaseStrings = {
  promise: string;
  promiseSub: string;
  boxLabel: string;
  boxPlaceholder: string;
  check: string;
  paste: string;
  samplesTitle: string;
  sampleTag: string;
  samples: { kyc: string; debit: string; lost: string };
  canDo: string;
  cantDo: string;
  stepsTitle: string;
  howChecked: (n: number) => string;
  step: Record<CaseStepKind, string>;
  note: {
    readSame: string;
    readTranslated: string;
    readPhoto: string;
    hid: string;
    hidNone: string;
    linksNone: string;
    links: (n: number, hosts: string) => string;
    signs: (n: number) => string;
    signsNone: string;
    notice: string;
    aiOff: string;
    aiNoAnswer: string;
    aiAdded: (n: number) => string;
    aiNothing: string;
    decided: string;
  };
  running: string;
  stop: string;
  stopped: string;
  edit: string;
  retry: string;
  newCase: string;
  failed: string;
  offline: string;
  emptyBox: string;
  askTitle: string;
  skip: string;
  whenLost: string;
  whenOptions: { today: string; days: string; older: string };
  whatAsked: string;
  whatOptions: { code: string; link: string; money: string; nothing: string };
  answerTitle: string;
  call1930: string;
  callBank: string;
  readAloud: string;
  stopReading: string;
  whyTitle: string;
  signsTitle: string;
  doTitle: string;
  sourcesTitle: string;
  aiUsed: string;
  aiNotUsed: string;
  sampleResult: string;
  papersTitle: string;
  papersIntro: string;
  papersOpen: string;
  field: { when: string; amount: string; how: string; ref: string; other: string };
  fieldHint: { ref: string; never: string };
  howOptions: { upi: string; card: string; netbanking: string; other: string };
  paper: { p1930: string; portal: string; bank: string };
  copy: string;
  copied: string;
  share: string;
  confirmTitle: string;
  confirmBody: string;
  confirmYes: string;
  confirmNo: string;
  saveCase: string;
  saved: string;
  forget: string;
  clock: (days: number) => string;
  clockLate: string;
  clockNote: string;
  savedTitle: string;
  draftNote: string;
  speak: string;
  listening: string;
  doneSpeaking: string;
  hearing: string;
  photo: string;
  readingPhoto: string;
  micError: string;
  photoError: string;
  autoFilled: string;
  foundWhen: (when: string) => string;
  openCase: string;
  sharedIn: string;
};

const en: CaseStrings = {
  promise: "Not sure about a call or message? Tell me. I'll check it with you.",
  promiseSub: "Paste the message, or write what happened in your own words.",
  boxLabel: "What happened?",
  boxPlaceholder: "e.g. A man said he is from the bank and asked for the OTP.",
  check: "Check it",
  paste: "Paste",
  samplesTitle: "Or try a sample",
  sampleTag: "Sample",
  samples: { kyc: "KYC block SMS", debit: "Real bank debit SMS", lost: "I lost ₹18,000 on a call" },
  canDo: "I can: spot warning signs, tell you what to do first, and help you write your complaint.",
  cantDo: "I can't: hear your calls, see your bank account, or get money back for you.",
  stepsTitle: "What I'm doing",
  howChecked: (n) => `How I checked (${n} steps)`,
  step: {
    read: "Reading your words",
    hide: "Hiding secret numbers",
    links: "Looking at links",
    rules: "Checking scam warning signs",
    ai: "Second look by AI",
    decide: "Deciding",
  },
  note: {
    readSame: "Read as you wrote it.",
    readTranslated: "Turned into English for the checks. You still see your words.",
    readPhoto: "Read the words in your picture.",
    hid: "Hid numbers that look like a code or card number. They stay on this phone.",
    hidNone: "No secret numbers found.",
    linksNone: "No links.",
    links: (n, hosts) => `${n === 1 ? "1 link" : `${n} links`}: ${hosts}`,
    signs: (n) => (n === 1 ? "1 warning sign found." : `${n} warning signs found.`),
    signsNone: "No known warning sign.",
    notice: "Looks like an ordinary bank notice.",
    aiOff: "AI is off here, so the rules decided alone.",
    aiNoAnswer: "AI did not answer in time, so the rules decided alone.",
    aiAdded: (n) => (n === 1 ? "AI noticed 1 more warning sign." : `AI noticed ${n} more warning signs.`),
    aiNothing: "AI found nothing new. AI can add warnings, never remove them.",
    decided: "Done.",
  },
  running: "Working…",
  stop: "Stop",
  stopped: "Stopped. Nothing was decided.",
  edit: "Change my words",
  retry: "Try again",
  newCase: "Check something else",
  failed: "Something went wrong on my side. Your words are still here.",
  offline: "You're offline. The rule check still works on this phone; the AI second look will be skipped.",
  emptyBox: "Write or paste something first.",
  askTitle: "One question",
  skip: "Skip",
  whenLost: "When did the money go?",
  whenOptions: { today: "Today", days: "1 to 3 days ago", older: "More than 3 days ago" },
  whatAsked: "What did they ask you to do?",
  whatOptions: { code: "Give a code or PIN", link: "Open a link or app", money: "Pay or send money", nothing: "Nothing, it only told me something" },
  answerTitle: "My answer",
  call1930: "Call 1930 now",
  callBank: "Call your bank now",
  readAloud: "Read it aloud",
  stopReading: "Stop reading",
  whyTitle: "Why",
  signsTitle: "What I noticed",
  doTitle: "What to do",
  sourcesTitle: "Where this comes from",
  aiUsed: "Rules decided. AI took a second look.",
  aiNotUsed: "Rules decided. No AI was used.",
  sampleResult: "This is a sample. The check ran for real on the sample's words.",
  papersTitle: "Your complaint papers",
  papersIntro: "I'll write three short drafts for you: what to say on 1930, the text for cybercrime.gov.in, and a letter to your bank. You copy or share them. I don't send anything.",
  papersOpen: "Write my papers",
  field: { when: "When did it happen?", amount: "How much money went (₹)?", how: "How did it go?", ref: "Transaction number (UTR), if you have it", other: "Anything else (who called, which number)" },
  fieldHint: { ref: "It's on the bank SMS. 12 digits for UPI.", never: "Never write an OTP, PIN, CVV or password here." },
  howOptions: { upi: "UPI", card: "Card", netbanking: "Net banking", other: "Other" },
  paper: { p1930: "To say on 1930", portal: "For cybercrime.gov.in", bank: "Letter to your bank" },
  copy: "Copy",
  copied: "Copied",
  share: "Share",
  confirmTitle: "Before you share",
  confirmBody: "Once shared, a message can't be taken back. Check it has no OTP, PIN or password.",
  confirmYes: "Yes, share",
  confirmNo: "Not yet",
  saveCase: "Keep this case on my phone",
  saved: "Kept on this phone only.",
  forget: "Delete this case",
  clock: (days) => (days <= 0 ? "Report today" : days === 1 ? "1 working day left" : `${days} working days left`),
  clockLate: "More than 3 working days have passed. Report anyway: it still helps.",
  clockNote: "RBI rule: if a fraud wasn't your fault and you tell your bank within 3 working days, you lose nothing. Within 4 to 7 days your loss is limited. If you shared an OTP or PIN, report at once: the loss until you report may be yours.",
  savedTitle: "Your open case",
  draftNote: "Drafts. Read them before you send.",
  speak: "Say it",
  listening: "Listening… tap when you've finished",
  doneSpeaking: "I've finished",
  hearing: "Writing down what you said…",
  photo: "Send a picture",
  readingPhoto: "Reading your picture…",
  micError: "I couldn't hear that. Please type it, or try again.",
  photoError: "I couldn't read that picture. Please paste or type the message.",
  autoFilled: "I filled in what you already told me. Please check it.",
  foundWhen: (when) => `You said when: ${when}. I used that.`,
  openCase: "Open my papers",
  sharedIn: "You shared this with Samjho. I'm checking it now.",
};

// Draft Gujarati: needs review by a fluent speaker.
const gu: CaseStrings = {
  promise: "કોઈ કૉલ કે મેસેજ પર શંકા છે? મને કહો. હું તમારી સાથે તપાસીશ.",
  promiseSub: "મેસેજ અહીં ચોંટાડો, કે શું થયું તે તમારા શબ્દોમાં લખો.",
  boxLabel: "શું થયું?",
  boxPlaceholder: "દા.ત. એક ભાઈએ બેંકમાંથી બોલું છું કહી OTP માંગ્યો.",
  check: "તપાસો",
  paste: "ચોંટાડો",
  samplesTitle: "અથવા નમૂનો અજમાવો",
  sampleTag: "નમૂનો",
  samples: { kyc: "KYC બ્લૉકનો SMS", debit: "બેંકનો સાચો ડેબિટ SMS", lost: "કૉલ પર ₹18,000 ગયા" },
  canDo: "હું કરી શકું: ચેતવણીના સંકેત શોધું, પહેલું પગલું કહું, અને ફરિયાદ લખવામાં મદદ કરું.",
  cantDo: "હું ન કરી શકું: તમારા કૉલ સાંભળવા, બેંક ખાતું જોવું, કે પૈસા પાછા લાવવા.",
  stepsTitle: "હું શું કરી રહ્યો છું",
  howChecked: (n) => `મેં કેવી રીતે તપાસ્યું (${n} પગલાં)`,
  step: {
    read: "તમારા શબ્દો વાંચું છું",
    hide: "ગુપ્ત નંબર છુપાવું છું",
    links: "લિંક જોઉં છું",
    rules: "છેતરપિંડીના સંકેત તપાસું છું",
    ai: "AI બીજી વાર જુએ છે",
    decide: "નક્કી કરું છું",
  },
  note: {
    readSame: "તમે લખ્યું તેમ વાંચ્યું.",
    readTranslated: "તપાસ માટે અંગ્રેજીમાં ફેરવ્યું. તમને તમારા જ શબ્દો દેખાય છે.",
    readPhoto: "તમારા ફોટામાંના શબ્દો વાંચ્યા.",
    hid: "કોડ કે કાર્ડ નંબર જેવા અંકો છુપાવ્યા. તે આ ફોન પર જ રહે છે.",
    hidNone: "કોઈ ગુપ્ત નંબર મળ્યો નથી.",
    linksNone: "કોઈ લિંક નથી.",
    links: (n, hosts) => `${n} લિંક: ${hosts}`,
    signs: (n) => `${n} ચેતવણીના સંકેત મળ્યા.`,
    signsNone: "કોઈ જાણીતો ચેતવણીનો સંકેત નથી.",
    notice: "સામાન્ય બેંક સૂચના જેવું લાગે છે.",
    aiOff: "અહીં AI બંધ છે, એટલે નિયમોએ જ નક્કી કર્યું.",
    aiNoAnswer: "AI એ સમયસર જવાબ ન આપ્યો, એટલે નિયમોએ જ નક્કી કર્યું.",
    aiAdded: (n) => `AI ને ${n} વધુ ચેતવણીના સંકેત દેખાયા.`,
    aiNothing: "AI ને કંઈ નવું ન મળ્યું. AI ચેતવણી ઉમેરી શકે, ક્યારેય ઘટાડી ન શકે.",
    decided: "થઈ ગયું.",
  },
  running: "ચાલુ છે…",
  stop: "અટકાવો",
  stopped: "અટકાવ્યું. કંઈ નક્કી થયું નથી.",
  edit: "મારા શબ્દો બદલો",
  retry: "ફરી પ્રયાસ કરો",
  newCase: "બીજું કંઈ તપાસો",
  failed: "મારી બાજુએ કંઈક ખોટું થયું. તમારા શબ્દો અહીં જ છે.",
  offline: "તમે ઑફલાઇન છો. નિયમોની તપાસ આ ફોન પર ચાલે છે; AI ની બીજી નજર નહીં થાય.",
  emptyBox: "પહેલાં કંઈક લખો કે ચોંટાડો.",
  askTitle: "એક પ્રશ્ન",
  skip: "છોડો",
  whenLost: "પૈસા ક્યારે ગયા?",
  whenOptions: { today: "આજે", days: "1 થી 3 દિવસ પહેલાં", older: "3 દિવસથી વધુ પહેલાં" },
  whatAsked: "તેમણે તમને શું કરવા કહ્યું?",
  whatOptions: { code: "કોડ કે PIN આપવા", link: "લિંક કે ઍપ ખોલવા", money: "પૈસા ભરવા કે મોકલવા", nothing: "કંઈ નહીં, ફક્ત જાણ કરી" },
  answerTitle: "મારો જવાબ",
  call1930: "હમણાં 1930 પર ફોન કરો",
  callBank: "હમણાં બેંકને ફોન કરો",
  readAloud: "મોટેથી વાંચો",
  stopReading: "વાંચવાનું બંધ કરો",
  whyTitle: "કેમ",
  signsTitle: "મેં શું જોયું",
  doTitle: "શું કરવું",
  sourcesTitle: "આ ક્યાંથી આવે છે",
  aiUsed: "નિયમોએ નક્કી કર્યું. AI એ બીજી વાર જોયું.",
  aiNotUsed: "નિયમોએ નક્કી કર્યું. AI વપરાયું નથી.",
  sampleResult: "આ નમૂનો છે. તપાસ નમૂનાના શબ્દો પર ખરેખર ચાલી.",
  papersTitle: "તમારા ફરિયાદના કાગળ",
  papersIntro: "હું ત્રણ નાના મુસદ્દા લખીશ: 1930 પર શું કહેવું, cybercrime.gov.in માટેનું લખાણ, અને બેંકને પત્ર. તમે કૉપી કે શેર કરો. હું કંઈ મોકલતો નથી.",
  papersOpen: "મારા કાગળ લખો",
  field: { when: "ક્યારે થયું?", amount: "કેટલા પૈસા ગયા (₹)?", how: "કેવી રીતે ગયા?", ref: "ટ્રાન્ઝેક્શન નંબર (UTR), હોય તો", other: "બીજું કંઈ (કોણે ફોન કર્યો, કયો નંબર)" },
  fieldHint: { ref: "તે બેંકના SMS માં હોય છે. UPI માટે 12 અંક.", never: "અહીં ક્યારેય OTP, PIN, CVV કે પાસવર્ડ ન લખો." },
  howOptions: { upi: "UPI", card: "કાર્ડ", netbanking: "નેટ બેંકિંગ", other: "બીજું" },
  paper: { p1930: "1930 પર કહેવા માટે", portal: "cybercrime.gov.in માટે", bank: "બેંકને પત્ર" },
  copy: "કૉપી",
  copied: "કૉપી થયું",
  share: "શેર કરો",
  confirmTitle: "શેર કરતા પહેલાં",
  confirmBody: "એક વાર શેર કર્યા પછી મેસેજ પાછો લઈ શકાતો નથી. તેમાં OTP, PIN કે પાસવર્ડ નથી ને, તે જુઓ.",
  confirmYes: "હા, શેર કરો",
  confirmNo: "હમણાં નહીં",
  saveCase: "આ કેસ મારા ફોન પર રાખો",
  saved: "ફક્ત આ ફોન પર રાખ્યું.",
  forget: "આ કેસ કાઢી નાખો",
  clock: (days) => (days <= 0 ? "આજે જ ફરિયાદ કરો" : `${days} કામકાજના દિવસ બાકી`),
  clockLate: "3 કામકાજના દિવસથી વધુ થઈ ગયા. તો પણ ફરિયાદ કરો: હજુ મદદ થાય છે.",
  clockNote: "RBI નો નિયમ: છેતરપિંડી તમારી ભૂલથી ન થઈ હોય અને 3 કામકાજના દિવસમાં બેંકને કહો, તો તમારું કંઈ નુકસાન નથી. 4 થી 7 દિવસમાં નુકસાન મર્યાદિત છે. OTP કે PIN આપ્યો હોય તો તરત ફરિયાદ કરો: ફરિયાદ સુધીનું નુકસાન તમારું ગણાઈ શકે.",
  savedTitle: "તમારો ચાલુ કેસ",
  draftNote: "મુસદ્દા છે. મોકલતા પહેલાં વાંચી લો.",
  speak: "બોલીને કહો",
  listening: "સાંભળું છું… બોલી લો એટલે ટૅપ કરો",
  doneSpeaking: "બોલી લીધું",
  hearing: "તમે જે કહ્યું તે લખું છું…",
  photo: "ફોટો મોકલો",
  readingPhoto: "તમારો ફોટો વાંચું છું…",
  micError: "મને સંભળાયું નહીં. લખીને કહો, કે ફરી પ્રયાસ કરો.",
  photoError: "હું એ ફોટો વાંચી ન શક્યો. મેસેજ ચોંટાડો કે લખો.",
  autoFilled: "તમે કહ્યું હતું તે મેં ભરી દીધું. એક વાર જોઈ લો.",
  foundWhen: (when) => `તમે ક્યારે થયું તે કહ્યું હતું: ${when}. મેં તે વાપર્યું.`,
  openCase: "મારા કાગળ ખોલો",
  sharedIn: "તમે આ સમજોને મોકલ્યું. હું હમણાં તપાસું છું.",
};

// Draft Hindi: needs review by a fluent speaker.
const hi: CaseStrings = {
  promise: "किसी कॉल या मैसेज पर शक है? मुझे बताइए। मैं आपके साथ जाँचूँगा।",
  promiseSub: "मैसेज यहाँ चिपकाइए, या जो हुआ अपने शब्दों में लिखिए।",
  boxLabel: "क्या हुआ?",
  boxPlaceholder: "जैसे: एक आदमी ने कहा वह बैंक से है और OTP माँगा।",
  check: "जाँचिए",
  paste: "चिपकाएँ",
  samplesTitle: "या एक नमूना आज़माएँ",
  sampleTag: "नमूना",
  samples: { kyc: "KYC ब्लॉक वाला SMS", debit: "बैंक का असली डेबिट SMS", lost: "कॉल पर ₹18,000 गए" },
  canDo: "मैं कर सकता हूँ: चेतावनी के संकेत ढूँढना, पहला कदम बताना, और शिकायत लिखने में मदद।",
  cantDo: "मैं नहीं कर सकता: आपकी कॉल सुनना, बैंक खाता देखना, या पैसे वापस लाना।",
  stepsTitle: "मैं क्या कर रहा हूँ",
  howChecked: (n) => `मैंने कैसे जाँचा (${n} कदम)`,
  step: {
    read: "आपके शब्द पढ़ रहा हूँ",
    hide: "गुप्त नंबर छिपा रहा हूँ",
    links: "लिंक देख रहा हूँ",
    rules: "धोखे के संकेत जाँच रहा हूँ",
    ai: "AI दूसरी बार देख रहा है",
    decide: "तय कर रहा हूँ",
  },
  note: {
    readSame: "जैसा आपने लिखा, वैसा पढ़ा।",
    readTranslated: "जाँच के लिए अंग्रेज़ी में बदला। आपको अपने ही शब्द दिखते हैं।",
    readPhoto: "आपकी फ़ोटो के शब्द पढ़े।",
    hid: "कोड या कार्ड नंबर जैसे अंक छिपा दिए। वे इसी फ़ोन पर रहते हैं।",
    hidNone: "कोई गुप्त नंबर नहीं मिला।",
    linksNone: "कोई लिंक नहीं।",
    links: (n, hosts) => `${n} लिंक: ${hosts}`,
    signs: (n) => `${n} चेतावनी के संकेत मिले।`,
    signsNone: "कोई जाना-पहचाना चेतावनी संकेत नहीं।",
    notice: "आम बैंक सूचना जैसा लगता है।",
    aiOff: "यहाँ AI बंद है, इसलिए नियमों ने ही तय किया।",
    aiNoAnswer: "AI ने समय पर जवाब नहीं दिया, इसलिए नियमों ने ही तय किया।",
    aiAdded: (n) => `AI को ${n} और चेतावनी संकेत दिखे।`,
    aiNothing: "AI को कुछ नया नहीं मिला। AI चेतावनी जोड़ सकता है, कभी हटा नहीं सकता।",
    decided: "हो गया।",
  },
  running: "चल रहा है…",
  stop: "रोकिए",
  stopped: "रोक दिया। कुछ तय नहीं हुआ।",
  edit: "मेरे शब्द बदलें",
  retry: "फिर कोशिश करें",
  newCase: "कुछ और जाँचें",
  failed: "मेरी तरफ़ कुछ गड़बड़ हुई। आपके शब्द यहीं हैं।",
  offline: "आप ऑफ़लाइन हैं। नियमों की जाँच इसी फ़ोन पर चलती है; AI की दूसरी नज़र नहीं होगी।",
  emptyBox: "पहले कुछ लिखिए या चिपकाइए।",
  askTitle: "एक सवाल",
  skip: "छोड़ें",
  whenLost: "पैसे कब गए?",
  whenOptions: { today: "आज", days: "1 से 3 दिन पहले", older: "3 दिन से ज़्यादा पहले" },
  whatAsked: "उन्होंने आपसे क्या करने को कहा?",
  whatOptions: { code: "कोड या PIN देना", link: "लिंक या ऐप खोलना", money: "पैसे भरना या भेजना", nothing: "कुछ नहीं, सिर्फ़ जानकारी दी" },
  answerTitle: "मेरा जवाब",
  call1930: "अभी 1930 पर फ़ोन करें",
  callBank: "अभी बैंक को फ़ोन करें",
  readAloud: "पढ़कर सुनाएँ",
  stopReading: "पढ़ना बंद करें",
  whyTitle: "क्यों",
  signsTitle: "मैंने क्या देखा",
  doTitle: "क्या करें",
  sourcesTitle: "यह कहाँ से आता है",
  aiUsed: "नियमों ने तय किया। AI ने दूसरी बार देखा।",
  aiNotUsed: "नियमों ने तय किया। AI इस्तेमाल नहीं हुआ।",
  sampleResult: "यह नमूना है। जाँच नमूने के शब्दों पर सच में चली।",
  papersTitle: "आपकी शिकायत के कागज़",
  papersIntro: "मैं तीन छोटे मसौदे लिखूँगा: 1930 पर क्या कहना है, cybercrime.gov.in के लिए लिखावट, और बैंक को पत्र। आप कॉपी या शेयर करें। मैं कुछ नहीं भेजता।",
  papersOpen: "मेरे कागज़ लिखें",
  field: { when: "कब हुआ?", amount: "कितने पैसे गए (₹)?", how: "कैसे गए?", ref: "ट्रांज़ैक्शन नंबर (UTR), अगर हो", other: "और कुछ (किसने फ़ोन किया, कौन सा नंबर)" },
  fieldHint: { ref: "यह बैंक के SMS में होता है। UPI के लिए 12 अंक।", never: "यहाँ कभी OTP, PIN, CVV या पासवर्ड न लिखें।" },
  howOptions: { upi: "UPI", card: "कार्ड", netbanking: "नेट बैंकिंग", other: "और" },
  paper: { p1930: "1930 पर कहने के लिए", portal: "cybercrime.gov.in के लिए", bank: "बैंक को पत्र" },
  copy: "कॉपी",
  copied: "कॉपी हो गया",
  share: "शेयर करें",
  confirmTitle: "शेयर करने से पहले",
  confirmBody: "एक बार शेयर करने के बाद मैसेज वापस नहीं लिया जा सकता। देख लें कि इसमें OTP, PIN या पासवर्ड नहीं है।",
  confirmYes: "हाँ, शेयर करें",
  confirmNo: "अभी नहीं",
  saveCase: "यह केस मेरे फ़ोन पर रखें",
  saved: "सिर्फ़ इसी फ़ोन पर रखा।",
  forget: "यह केस मिटाएँ",
  clock: (days) => (days <= 0 ? "आज ही शिकायत करें" : `${days} कामकाजी दिन बचे`),
  clockLate: "3 कामकाजी दिन से ज़्यादा हो गए। फिर भी शिकायत करें: अब भी मदद मिलती है।",
  clockNote: "RBI का नियम: धोखा आपकी गलती से नहीं हुआ और आपने 3 कामकाजी दिन में बैंक को बताया, तो आपका कोई नुकसान नहीं। 4 से 7 दिन में नुकसान सीमित है। OTP या PIN दिया हो तो तुरंत शिकायत करें: शिकायत तक का नुकसान आपका माना जा सकता है।",
  savedTitle: "आपका खुला केस",
  draftNote: "मसौदे हैं। भेजने से पहले पढ़ लें।",
  speak: "बोलकर बताएँ",
  listening: "सुन रहा हूँ… बोल लें तो टैप करें",
  doneSpeaking: "बोल लिया",
  hearing: "आपने जो कहा वह लिख रहा हूँ…",
  photo: "फ़ोटो भेजें",
  readingPhoto: "आपकी फ़ोटो पढ़ रहा हूँ…",
  micError: "मुझे सुनाई नहीं दिया। लिखकर बताएँ, या फिर कोशिश करें।",
  photoError: "मैं वह फ़ोटो नहीं पढ़ सका। मैसेज चिपकाएँ या लिखें।",
  autoFilled: "आपने जो बताया था वह मैंने भर दिया। एक बार देख लें।",
  foundWhen: (when) => `आपने बताया था कब हुआ: ${when}। मैंने वही लिया।`,
  openCase: "मेरे कागज़ खोलें",
  sharedIn: "आपने यह Samjho को भेजा। मैं अभी जाँच रहा हूँ।",
};

export function getCaseStrings(lang: LanguageCode | string): CaseStrings {
  return lang === "gu" ? gu : lang === "hi" ? hi : en;
}

export const CASE_STRINGS = { en, gu, hi };
