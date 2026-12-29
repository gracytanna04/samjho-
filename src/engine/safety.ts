// Deterministic scam-safety engine.
// It reads the user's description, spots what is being asked of them, and
// applies fixed, conservative rules. No AI model decides risk here, and it
// never produces a "fraud score": only plain-language levels and steps.

import { redactSecrets } from "@/lib/redact";
import { findEntry, matchesTokens, tokenize, type TokenRule } from "./tokens";
import {
  SAFETY_STRINGS,
  type SafetyLang,
  type SignalId,
  type StepId,
} from "@/i18n/safety";

export type SafetyLevel = "high_risk" | "suspicious" | "unclear" | "likely_safe";

export type SafetyAssessment = {
  level: SafetyLevel;
  /** Money already gone or a secret already handed over: recovery steps come first. */
  postIncident: "money_lost" | "secret_shared" | null;
  detected: SignalId[];
  warningSigns: string[];
  whyItMatters: string;
  safeSteps: string[];
  /** The step ids behind safeSteps (used to show "Where this comes from"). */
  stepIds: StepId[];
  clarifyingQuestions: string[];
  showReporting: boolean;
  uncertaintyNote: string;
  /** The 3 golden rules: shown and spoken after every check, whatever the level. */
  goldenRules: string[];
  /** The description after hiding secret-looking numbers. */
  redactedText: string;
  redacted: boolean;
};

/** ANY alternative matches; an alternative matches when ALL its entries appear (each entry = whole words, see tokens.ts). */
type Rule = TokenRule;
const w = (...words: string[]): Rule => words.map((x) => [x]);

function has(t: string[], rule: Rule): boolean {
  return matchesTokens(t, rule);
}

// ---------- Keyword rules (English, Gujarati, romanised Gujarati/Hindi) ----------
// Every entry matches whole tokens (see src/engine/tokens.ts). Latin words need the
// exact form, so inflections are listed; "word*" is an explicit stem. Gujarati and
// Devanagari entries match the start of a word, to allow case and verb endings.

const OTP = w("otp", "otps", "ઓટીપી", "ઓ ટી પી", "ओटीपी", "one time password", "one-time password", "verification code", "વેરિફિકેશન કોડ", "કોડ");
const PIN = w("pin", "pins", "પિન", "પીન", "पिन");
const CVV_CARD: Rule = [
  ...w("cvv", "સીવીવી", "card number", "card no", "card numbers", "કાર્ડ નંબર", "expiry", "expiry date", "એક્સપાયરી", "card details", "કાર્ડની વિગત", "card ni vigat"),
  ["card", "back", "number*"],
  ["card", "back", "digit*"],
  ["card", "back", "code"],
  ["કાર્ડ", "પાછળ"],
];
const PASSWORD = w("password", "passwords", "પાસવર્ડ", "पासवर्ड", "passcode", "login details", "login id", "લોગિન આઈડી", "લોગિન વિગત", "net banking id", "user id");
const APPROVE: Rule = [
  ...w("collect request", "payment request", "money request", "accept request", "accept the request", "approve it", "approve karo", "મંજૂર કર", "manjur karo", "એપ્રૂવ", "કલેક્ટ રિક્વેસ્ટ", "પેમેન્ટ રિક્વેસ્ટ"),
  ["approve", "request"], ["approve", "payment"], ["approve", "pin"], ["approve", "refund"], ["approve", "money"], ["approve", "receive"],
  ["મંજૂર", "રિક્વેસ્ટ"], ["મંજૂર", "પૈસા મળશે"],
];
const APPROVE_WORD = w("approve", "accept");
const QR = w("qr", "ક્યુઆર", "ક્યૂઆર", "કયુઆર", "scanner", "સ્કેનર");
const RECEIVING = w(
  "receive", "receives", "received", "receiving", "to receive", "sent me", "send me money", "get money", "get the money", "get your money",
  "મેળવ", "મોકલ્યા", "આવ્યા", "malse", "maḷse", "મળશે", "મળે", "credited to me", "jama",
);
const ASKING = w(
  "asked", "asking", "asks", "ask me", "told me", "tells me", "telling me", "wants", "wanted", "said", "saying", "call*", "sms*", "message*", "whatsapp*",
  "કહે", "કહ્યું", "માંગ", "માગ", "ફોન", "મેસેજ", "પૂછ", "kahe", "kahyu", "mange", "mangyo", "puchhe",
);
const LINK = w("link", "links", "લિંક", "click", "clicked", "clicking", "ક્લિક", "url", "http*", "www", "website", "this site", "વેબસાઇટ");
const INSTALL: Rule = [
  ...w(
    "anydesk", "any desk", "teamviewer", "team viewer", "quicksupport", "quick support", "screen share", "screen sharing",
    "share my screen", "share screen", "share your screen", "સ્ક્રીન શેર", "apk", "install", "installed", "installing", "installs", "ઇન્સ્ટોલ",
    "download app", "download the app", "download this app", "download an app", "remote app",
  ),
  ["ડાઉનલોડ", "એપ"], ["ડાઉનલોડ", "ઍપ"], ["ડાઉનલોડ", "app"], ["ડાઉનલોડ", "apk"],
];
/** The official bank app installed by family is not a remote-access request. */
const OFFICIAL_APP = w("official bank app", "official app", "play store", "bank's app", "bank app", "સત્તાવાર ઍપ", "સત્તાવાર એપ");
const REMOTE_APP = w("anydesk", "any desk", "teamviewer", "team viewer", "quicksupport", "quick support", "screen share", "screen sharing", "share my screen", "share screen", "apk", "સ્ક્રીન શેર", "remote app");
const KYC = w("kyc", "કેવાયસી", "કે વાય સી", "know your customer");
const BLOCK: Rule = [
  ...w(
    "block", "blocked", "blocking", "બ્લોક", "freeze", "frozen", "freezed", "freez*", "ફ્રીઝ", "ફ્રિઝ", "suspend", "suspended", "deactivat*",
    "account close", "account closed", "account will be closed", "band thai", "બંધ થઈ જશે", "બંધ થશે", "બંધ કરી",
  ),
  // "Your electricity will be cut tonight": a service threat.
  ["electricity", "cut"], ["electricity", "disconnect*"], ["power", "cut off"], ["connection", "cut"], ["વીજળી", "કપાઈ જશે"], ["લાઇટ", "કપાઈ જશે"], ["કનેક્શન", "કપાઈ જશે"],
];
const URGENCY_STRONG = w(
  "immediately", "urgent", "urgently", "within 24", "24 hours", "24 કલાક", "તાત્કાલિક", "turant", "arrest", "arrested", "ધરપકડ", "penalty",
  "દંડ", "fine of", "last chance", "warrant", "2 hours", "within 2",
);
/** Too common in everyday talk to count on their own ("my pension came today"). */
const URGENCY_WEAK = w("right now", "today", "આજે", "તરત", "જલદી", "jaldi", "aaje");
const IMPERSONATION = w(
  "from bank", "from my bank", "from the bank", "from sbi", "bank manager", "bank officer", "bank employee", "rbi", "આરબીઆઈ", "police", "પોલીસ",
  "customer care", "customer service", "કસ્ટમર કેર", "government", "સરકાર", "બેંકમાંથી", "બેંક માંથી", "bank mathi", "bank thi bolu",
  "income tax", "cyber cell", "sbi officer", "courier", "customs", "trai", "ટ્રાઈ", "ટ્રાઇ", "pension office", "electricity office", "પેન્શન ઓફિસ",
);
/** An instruction from someone else ("must be updated", "you have to pay"): makes "today" count as pressure. */
const INSTRUCTION = w("must", "have to", "has to", "need to", "needs to", "should", "or else", "otherwise", "નહીં તો", "કરવું પડશે", "karvu padse");
/** The person went to the bank themselves ("I collected my pension slip from the bank"). */
const SELF_VISIT = w("i went", "i visited", "visited", "i collected", "collected", "i met", "went to", "took out", "i got", "discuss", "explained");
/** Telecom impersonation: "TRAI will disconnect your number", "SIM will be blocked". */
const TELECOM: Rule = [
  ...w("trai", "ટ્રાઈ", "ટ્રાઇ"),
  ["number", "disconnect*"], ["sim", "block*"], ["sim", "disconnect*"], ["sim", "deactivat*"], ["mobile number", "block*"],
  ["નંબર", "બંધ થઈ જશે"], ["સિમ", "બંધ થઈ જશે"],
];
/** Identity documents asked for over a call or message. */
const ID_DOC: Rule = [
  ["aadhaar", "number"], ["aadhaar", "photo"], ["aadhaar", "copy"], ["aadhar", "number"], ["aadhar", "photo"], ["aadhar", "copy"],
  ["આધાર", "નંબર"], ["આધાર", "ફોટો"], ["આધાર", "કોપી"], ...w("pan card", "pan number", "pan details", "પાન કાર્ડ", "પાન નંબર"),
];
const PRIZE = w(
  "lottery", "લોટરી", "prize", "prizes", "ઇનામ", "inam", "cashback", "કેશબેક", "કૅશબૅક", "refund", "refunds", "you won", "i won", "you have won",
  "lucky draw", "number won", "won rs", "won ₹", "જીત્યા", "gift", "gifts", "gift card", "reward", "rewards",
);
const SEND_MONEY: Rule = [
  ["deposit", "task"], ["deposit", "bigger"], ["tax", "release"], ["transfer", "rs"], ["transfer", "₹"], ["transfer", "rupees"],
  ["pay", "rupees"], ["pay", "money"], ["pay", "₹"], ["pay", "rs"], ["pay", "lakh"],
  ...w(
  "send money", "transfer money", "transfer the money", "pay a fee", "pay fee", "pay the fee", "processing fee", "registration fee", "pay money",
  "pay first", "send 1 rupee", "want me to pay", "wants me to pay", "asked me to pay", "asking me to pay", "told me to pay", "pay to release",
  "ફી", "પૈસા ભરો", "પૈસા ભરવા", "ભરવા", "ભરો", "પૈસા મોકલો", "મોકલવા", "paisa mokalo", "paisa bharo", "fee bharo",
  ),
];
// ---------- Common scam patterns ----------
const LOAN = w("loan", "loans", "લોન", "lon app");
const LOAN_APP = w("loan app", "lon app", "instant loan", "instant", "તરત લોન", "5 minute", "5 minutes", "5 મિનિટ", "લોન ઍપ", "લોન એપ");
const LOAN_FEE = w("fee", "fees", "ફી", "advance", "એડવાન્સ", "insurance", "deposit", "ભરો", "ભરવા", "pay", "processing fee");
const LOAN_DATA = w("contacts", "contact list", "કોન્ટેક્ટ", "gallery", "ગેલેરી", "photos", "ફોટા", "permission", "પરમિશન", "પરવાનગી", "harass", "harassing", "threat", "threaten", "threatening", "morph*", "બદનામ", "ધમકી", "dhamki");
const SIM_SWAP: Rule = [
  ...w(
    "sim swap", "esim", "e-sim", "sim upgrade", "sim will be upgraded", "upgraded to 5g", "upgrade to 5g", "5g upgrade", "4g to 5g", "new sim", "sim replace", "sim block", "sim band", "sim card band",
    "sim stopped", "sim not working", "no network", "network gone", "lost network", "no signal", "network chalu nathi", "network nathi",
    "નવું સિમ", "સિમ અપગ્રેડ", "સિમ બંધ", "સિમ બ્લોક", "નેટવર્ક જતું", "નેટવર્ક નથી", "નેટવર્ક ગયું", "નેટવર્ક બંધ",
  ),
];
const SEARCHED = w("google", "googled", "ગૂગલ", "searched", "search kar", "internet par", "ઇન્ટરનેટ", "facebook", "ફેસબુક", "instagram", "social media", "youtube", "સોશિયલ મીડિયા");
const HELPLINE = w("number", "નંબર", "customer care", "કસ્ટમર કેર", "helpline", "હેલ્પલાઇન", "toll free");
const DIGITAL_ARREST: Rule = [
  ...w("digital arrest", "ડિજિટલ અરેસ્ટ", "ડિજિટલ ધરપકડ", "cbi", "સીબીઆઈ", "narcotics", "ncb", "money laundering", "enforcement directorate", "ed officer", "drugs", "ડ્રગ્સ"),
  ["court", "notice"], ["gunho"], ["ગુનો"], ["ગુના"], ["video call", "chalu rakh*"],
  ["parcel", "police"], ["parcel", "customs"], ["courier", "police"], ["courier", "customs"], ["પાર્સલ", "પોલીસ"], ["પાર્સલ", "કસ્ટમ"],
  ["video", "police"], ["video", "arrest"], ["વીડિયો", "પોલીસ"], ["વિડિયો", "પોલીસ"], ["video call", "warrant"],
  ["stay on", "call"], ["don't disconnect"], ["do not disconnect"], ["ફોન ન કાપ"], ["કૉલ ન કાપ"], ["કોલ ન કાપ"],
];
const BENIGN_PLACE = w(
  "branch", "શાખા", "બ્રાન્ચ", "official app", "bank's app", "bank app", "સત્તાવાર ઍપ", "સત્તાવાર એપ", "bank ni app", "went to the bank",
  "at the bank", "to the bank", "બેંકમાં", "post office", "counter", "કાઉન્ટર",
);
// ---------- Universal red flags (work on scripts Samjho has never seen) ----------
const SECRECY = w(
  "don't tell anyone", "do not tell anyone", "don't tell your family", "don't tell his parents", "don't tell her parents", "keep it secret",
  "keep this secret", "keep it confidential", "don't inform", "tell no one", "between us", "don't tell the bank", "do not tell the bank",
  "કોઈને કહેતા નહીં", "કોઈને ન કહેતા", "કોઈને કહેશો નહીં", "કોઈને ન કહો", "ઘરનાને ન કહ", "ખાનગી રાખ", "ગુપ્ત રાખ",
  "koi ne kaheta nahi", "koine kaheta nahi", "kisi ko mat batana", "kisi ko mat bolna", "koine kehta nahi", "koi ne na kaheta", "secret rakho", "kisi ko nahi batana",
);
const MONEY_OFFER: Rule = [
  ...w(
    "sent by mistake", "send it back", "send back", "send the money back", "return the money", "refund the extra", "excess amount",
    "પાછા મોકલ", "પાછા આપ", "wapas bhej", "pacha mokal",
    "will give you money", "earn money", "work from home", "part time job", "part-time job", "like videos", "task", "tasks", "double your money",
    "guaranteed return", "guaranteed returns", "ઘરે બેઠા કમાણી", "પૈસા ડબલ", "paisa double", "ghar baithe",
  ),
  // Easy-money offers, however the job or scheme is called
  ["earn", "day"], ["earn", "daily"], ["earn", "home"], ["earn", "weekly"], ["salary", "fee"], ["job", "fee"], ["job", "registration"], ["reply yes"],
  ["profit", "group"], ["profit", "invest*"], ["kamaye", "roz"], ["kamao", "roz"], ["કમાઓ"], ["કમાણી", "રોજ"],
  // "by mistake" only about MONEY someone sent you ("I shared my OTP by mistake" is not this).
  ["by mistake", "money"], ["by mistake", "credited"], ["by mistake", "transferred"], ["by mistake", "rupees"],
  ["ભૂલથી", "પૈસા"], ["ભૂલથી", "મોકલ્યા"], ["galti se", "paise"], ["galti se", "paisa"], ["bhool thi", "paisa"], ["bhulthi", "paisa"],
  ["doubl*", "savings"], ["doubl*", "days"], ["investment", "double"], ["investment", "guaranteed"], ["investment", "profit"], ["investment", "telegram"], ["investment", "whatsapp"], ["રોકાણ", "ડબલ"],
  // Investment "doubling" schemes (jury review): invest + double / get more back / a social-media tip.
  ["invest*", "doubl*"], ["money", "doubl*"], ["invest*", "get", "back"], ["invest*", "facebook"], ["invest*", "telegram"],
  ["invest*", "whatsapp"], ["invest*", "instagram"], ["રોકાણ", "વધારે"], ["પૈસા", "ડબલ"],
];
const VIDEO_AUTHORITY: Rule = [
  ["video", "court"], ["video", "judge"], ["video", "cbi"], ["video", "officer"], ["video", "customs"],
  ["વીડિયો", "કોર્ટ"], ["વિડિયો", "કોર્ટ"], ["court", "case", "against"], ["કોર્ટ", "કેસ"], ["arrest warrant"],
  // An FIR only counts when it is a threat ("an FIR against you", "FIR … arrest"), not "I want to file an FIR".
  ["fir", "against you"], ["fir", "arrest"], ["fir", "warrant"], ["fir", "video"],
  ["court case", "will be filed"], ["case will be filed"], ["court case", "fine"],
];
/** "This is my new number, please send money": someone claiming to be family from a phone nobody knows. */
const CLAIMED_FAMILY: Rule = [
  ["new number"], ["friend's number"], ["another number"], ["lost", "phone"], ["phone", "broken"], ["phone", "stolen"], ["phone", "fell"], ["phone", "water"],
  ["navo number"], ["naya number"], ["નવો નંબર"], ["ફોન", "ખોવાઈ"], ["ફોન", "તૂટી"], ["ફોન", "બગડી"], ["મિત્રનો", "ફોન"],
];
const NEEDS_MONEY: Rule = [
  ["send", "rs"], ["send", "₹"], ["send", "money"], ["send", "rupees"], ["need", "rs"], ["need", "₹"], ["need", "money"], ["need", "rupees"], ["transfer", "rs"],
  ["paisa", "mokl*"], ["paise", "bhej*"], ["rupiya", "mokl*"], ["રૂપિયા", "મોકલ"], ["રૂપિયા", "જોઈએ"], ["પૈસા", "મોકલ"], ["પૈસા", "જોઈએ"], ["₹", "મોકલ"], ["₹", "જોઈએ"],
];
const AUTH_CODE = w("code", "codes", "કોડ", "कोड", "otp", "pin");
const ASKED_ACTION = w(
  "asked", "asking", "ask", "asks", "wants", "want", "told", "send", "share", "give", "tell", "read", "say",
  "માંગ", "માગ", "કહ્યું", "કહે", "આપો", "મોકલો", "mange", "mangyo", "maang", "batao", "bhejo",
);
/** An OTP described without the word: "the 6 digit number that came on SMS", "the code in the message". */
const CODE_NOUN = w("number", "numbers", "digit", "digits", "code", "નંબર", "આંકડા", "કોડ");
const CODE_ARRIVED = w("came", "come", "comes", "arrived", "received", "got", "sms", "message", "આવેલ", "આવ્યો", "આવ્યા", "મેસેજ", "aavyo", "aayo", "aaya");
const CODE_ASK = w("forward", "asked", "asking", "ask", "asks", "wants", "want", "read", "tell", "say", "share", "give", "send", "told", "માંગ", "માગ", "કહો", "બોલો", "mange", "batao");

/** Paying a shop yourself ("I scanned the vegetable seller's QR and entered my PIN"). */
const SHOP_PAY = w(
  "shop", "shops", "seller", "shopkeeper", "vendor", "store", "દુકાન", "દુકાનદાર", "શાકવાળા", "dukan", "dukandar", "kirana", "petrol pump",
  "restaurant", "chemist", "pharmacy", "auto driver", "milkman", "કરિયાણા",
);
const SELF_PAID = w("i paid", "i scanned", "paid the", "entered my pin", "મેં ચૂકવ", "ચૂકવ્યા", "મેં સ્કેન", "maine pay", "mein pay", "to pay");

/** Ordinary banking a person does themselves (shown as "no warning signs I know of" when nothing else is found). */
const ROUTINE = w(
  "emi", "installment", "instalment", "fixed deposit", "recurring deposit", "fd", "rd", "passbook", "cheque", "cheque book", "atm", "pension",
  "salary", "balance", "interest", "nominee", "locker", "statement", "payment", "loan", "savings", "withdrew", "withdraw", "deposited",
  "premium", "life certificate", "demand draft", "ifsc", "debit card",
  "હપ્તો", "હપ્તા", "પાસબુક", "ચેક", "એટીએમ", "પેન્શન", "પગાર", "બેલેન્સ", "વ્યાજ", "નોમિની", "લૉકર", "લોકર", "ફિક્સ્ડ ડિપોઝિટ", "લોન",
);
/** Family members: money a relative sent, that the person simply received, is ordinary (jury review). */
const KIN = w(
  "son", "daughter", "brother", "sister", "wife", "husband", "grandson", "granddaughter", "nephew", "niece", "son-in-law", "daughter-in-law",
  "દીકરો", "દીકરા", "દીકરાએ", "દીકરી", "દીકરીએ", "ભાઈ", "ભાઈએ", "બહેન", "બહેને", "પતિ", "પત્ની", "પૌત્ર", "પૌત્રી", "beta", "beti", "bhai", "dikro", "dikri",
);
/** Words that show it was the person's own, planned banking. */
const ROUTINE_SELF = w("my", "i", "મારો", "મારી", "મારું", "મારા", "મેં", "mera", "meri", "maru", "mari");

/** A plain question about a word ("What is a UPI PIN?", "OTP એટલે શું?"): a lesson question, not a request for a secret. */
const LEARN_QUESTION = w(
  "what is", "what's", "what are", "what does", "learn about", "tell me about", "teach me", "explain", "meaning of",
  "એટલે શું", "શું છે", "વિશે શીખ", "વિશે સમજાવ", "atle shu", "etle shu", "shu che", "kya hai", "kya hota", "क्या है",
);

const CHANNEL = w("call*", "phone", "sms*", "message*", "whatsapp*", "link", "ફોન", "મેસેજ", "લિંક", "કૉલ", "કોલ", "email", "ઈમેલ");

// ---------- Post-incident: money already lost, or a secret already handed over ----------
// Runs before every other rule: a person in this situation needs recovery steps now,
// not prevention advice or the question "has any money been taken?".

/** Money left the account (no actor needed). */
const LOSS_VERB = w(
  "lost", "gone", "stolen", "taken", "debited", "deducted", "withdrawn", "cut",
  "કપાઈ", "કપાયા", "કપાઇ", "કપાય", "ઉપડી ગયા", "ઉપડી ગયા", "જતા રહ્યા", "ચાલ્યા ગયા",
  "kapai", "kapaai", "kapaya", "upadi gaya", "jata rahya", "kat gaye", "kat gaya", "chale gaye", "chala gaya", "nikal gaye",
  // Someone else took it: these words only ever describe a loss.
  "stole", "stolen", "looted", "robbed", "swindled", "duped", "ચોરી", "ચોરાઈ", "ચોરાયા", "લૂંટ", "ઠગ",
  "कट गए", "कट गया", "कटे", "चले गए", "चला गया", "निकल गए", "चोरी", "चुरा", "लूट", "ठग",
  "chura liye", "chura liya", "loot liye", "loot liya", "thag liya", "thag liye",
);
/** "He took ₹18,000", "they withdrew 5000": a taking verb counts as a loss when the taker is not the person ("I took 500 from the ATM" is normal). */
const TAKEN_BY_OTHER = w(
  "took", "taken away", "withdrew", "has withdrawn", "took out", "le liye", "le liya", "le gaya", "le gaye", "nikal liye", "nikal liya", "uda liye", "uda liya",
  "લઈ લીધા", "લઈ લીધ", "લઈ ગયો", "લઈ ગયા", "ઉપાડી લીધ", "કાઢી લીધ", "laee lidha", "lai lidha", "lai gayo", "upadi lidha",
  "ले लिए", "ले लिया", "ले गया", "ले गए", "निकाल लिए", "निकाल लिया", "उड़ा लिए", "उड़ा लिया",
);
const SELF = new Set(["i", "we", "મેં", "અમે", "મેઁ", "मैंने", "हमने", "maine", "mene", "hamne"]);
const MONEY_WORD = w(
  "money", "rupees", "rupee", "rs", "inr", "₹", "amount", "balance", "paisa", "paise", "paisaa", "lakh", "lakhs", "thousand",
  "પૈસા", "રૂપિયા", "રૂ", "રકમ", "पैसे", "पैसा", "रुपये",
);
/** "from my account" is enough to know it is money ("5000 debited from my account"). */
const FROM_ACCOUNT = w("from my account", "from my bank account", "from the account", "ખાતામાંથી", "khata mathi", "khate mathi", "account se", "account mathi");
/** The person handed money over (needs a sign of fraud: "paid the shop" is normal). */
const HANDOVER_MONEY = w(
  "sent", "paid", "transferred", "i sent", "i paid", "i transferred", "મોકલી દીધ", "ભરી દીધ", "ચૂકવી દીધ", "mokli didha", "mokli didhaa", "bhari didha",
  "bhej diya", "bhej diye", "de diye", "transfer kar diya", "transfer kari didha",
);
/** The person handed a secret over. */
const HANDOVER_SECRET = w(
  "filled", "submitted", "nakhi didho", "nakhi didhu", "daal diya", "dal diya", "નાખી દીધ", "ભરી દીધ",
  "shared", "gave", "given", "told", "read out", "i said", "typed", "entered", "disclosed",
  "આપી દીધ", "કહી દીધ", "બતાવી દીધ", "બોલી દીધ", "લખી દીધ", "શેર કરી દીધ", "શેર કર્ય", "આપ્યો", "આપ્યું", "કહ્યો",
  "aapi didho", "aapi didhu", "aapi didha", "api didho", "api didhu", "aapi dido", "kahi didho", "kahi didhu", "bataavi didho", "batavi didho",
  "share kari didho", "share kar diya", "bata diya", "bata di", "de diya", "de di", "bol diya",
);
/** Typing or entering a PIN is normal when you pay; it is an incident only with a sign of fraud. */
const HANDOVER_SOFT = new Set(["typed", "entered", "i said", "filled", "submitted", "nakhi didho", "nakhi didhu", "daal diya", "dal diya", "નાખી દીધ", "ભરી દીધ"]);
/** Same spelling as the request form ("asked me to read out"): counts only with "I" just before. */
const NEEDS_I = new Set(["read out"]);
/** "sent me", "told me to", "gave me": someone else acted, the person did not hand anything over. */
const TO_ME = new Set(["me", "us"]);
const NEG_BEFORE = new Set(["not", "never", "didn't", "didn", "haven't", "haven", "hasn't", "won't", "don't", "don", "no", "nahi", "nathi", "નથી", "નહીં", "ન"]);
const SECRET_WORD: Rule = [
  ...OTP, ...PIN,
  // "code" on its own is ambiguous ("a QR code"), so only "the / my / that code".
  ...w("cvv", "સીવીવી", "password", "પાસવર્ડ", "passcode", "card number", "card details", "કાર્ડ નંબર", "the code", "my code", "that code", "otp code"),
];
/** Signs that a payment the person made was part of a fraud. */
const FRAUD_CONTEXT = w(
  "fraud", "scam", "scammer", "cheated", "fake", "stranger", "unknown", "caller", "after a call", "after the call", "by mistake", "mistake", "wrong",
  "without my", "i did not", "i didn't", "didn't do", "not me", "છેતરપિંડી", "ફ્રોડ", "ભૂલથી", "છેતર", "galti se", "bhulthi", "bhool thi", "dhoka",
  "મેં કંઈ કર્યું નથી",
);
/** Planned debits ("My EMI was deducted on time"): not an incident unless there is a sign of fraud. */
const PLANNED_DEBIT = w(
  "emi", "installment", "instalment", "hapto", "હપ્તો", "હપ્તા", "premium", "sip", "subscription", "on time", "auto debit", "autopay", "auto-pay",
  "locker rent", "as usual", "bill", "bills", "tax", "charges", "standing instruction", "સમયસર",
);

export type PostIncident = "money_lost" | "secret_shared" | null;

function handedOver(t: string[], verbs: Rule, softOk: boolean): boolean {
  for (const [entry] of verbs) {
    let i = findEntry(t, entry);
    while (i >= 0) {
      const after = t[i + entryLen(entry)];
      const before = t.slice(Math.max(0, i - 3), i);
      const negated = before.some((x) => NEG_BEFORE.has(x));
      const toMe = after !== undefined && TO_ME.has(after);
      const soft = HANDOVER_SOFT.has(entry);
      const subjectOk = !NEEDS_I.has(entry) || before.includes("i");
      if (!negated && !toMe && subjectOk && (!soft || softOk)) return true;
      i = findEntry(t, entry, i + 1);
    }
  }
  return false;
}
/** "Google Pay" is an app name, not "pay money" (jury review): join it into one token before the rules run. */
function joinAppNames(t: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < t.length; i++) {
    if (t[i] === "google" && t[i + 1] === "pay") {
      out.push("gpay");
      i++;
    } else out.push(t[i]);
  }
  return out;
}

const entryLen = (entry: string) => tokenize(entry).length || 1;

/** Money already gone, or a secret already handed over. Deterministic; see the lexicons above. */
/** A taking verb whose taker is someone else (no "I" or "we" just before it). */
function takenByOther(t: string[]): boolean {
  for (const [entry] of TAKEN_BY_OTHER) {
    let i = findEntry(t, entry);
    while (i >= 0) {
      const before = t.slice(Math.max(0, i - 4), i);
      if (!before.some((x) => SELF.has(x) || NEG_BEFORE.has(x))) return true;
      i = findEntry(t, entry, i + 1);
    }
  }
  return false;
}

export function detectPostIncident(t: string[], otherRedFlag: boolean, otpDescribed: boolean): PostIncident {
  const fraud = has(t, FRAUD_CONTEXT) || otherRedFlag;
  const money = has(t, MONEY_WORD) || has(t, FROM_ACCOUNT);
  const planned = has(t, PLANNED_DEBIT) && !fraud;
  if (has(t, LOSS_VERB) && money && !planned) return "money_lost";
  if (money && takenByOther(t) && !planned) return "money_lost";
  if (money && fraud && handedOver(t, HANDOVER_MONEY, true)) return "money_lost";
  const secret = has(t, SECRET_WORD) || otpDescribed;
  if (secret && handedOver(t, HANDOVER_SECRET, fraud)) return "secret_shared";
  return null;
}

// ---------- Engine ----------

const SECRET_SIGNALS: SignalId[] = ["share_otp", "share_pin", "share_cvv_card", "share_password"];

export function analyseSituation(input: string, lang: SafetyLang): SafetyAssessment {
  const s = SAFETY_STRINGS[lang];
  const { text: redactedText, redacted } = redactSecrets(input);
  const t = joinAppNames(tokenize(redactedText));

  const detected = new Set<SignalId>();
  const receiving = has(t, RECEIVING);
  const asking = has(t, ASKING);
  const mentionsPin = has(t, PIN);
  const otpDescribed = has(t, CODE_NOUN) && has(t, CODE_ARRIVED) && has(t, CODE_ASK);

  if (has(t, OTP) || otpDescribed) detected.add("share_otp");
  if (has(t, CVV_CARD)) detected.add("share_cvv_card");
  if (has(t, PASSWORD)) detected.add("share_password");
  const qrReceive = has(t, QR) && (receiving || has(t, PRIZE));
  if (qrReceive) detected.add("qr_receive");
  const approve = has(t, APPROVE) || (has(t, APPROVE_WORD) && asking && !has(t, LOAN));
  if (approve || (mentionsPin && receiving && asking && !qrReceive)) detected.add("approve_collect_request");
  else if (mentionsPin && !(receiving && !asking)) detected.add("share_pin");
  if (has(t, LINK)) detected.add("click_link");
  // Family installing the official bank app from the Play Store is not a remote-access trick.
  if (has(t, INSTALL) && (has(t, REMOTE_APP) || !has(t, OFFICIAL_APP))) detected.add("install_app");
  if (has(t, KYC)) detected.add("kyc_update");
  if (has(t, BLOCK)) detected.add("account_block_threat");
  const selfVisit = has(t, SELF_VISIT) && !asking && !has(t, CHANNEL);
  if ((has(t, IMPERSONATION) && !selfVisit) || has(t, TELECOM)) detected.add("impersonation");
  if (has(t, TELECOM)) detected.add("account_block_threat");
  if (has(t, ID_DOC) && (asking || has(t, CHANNEL))) detected.add("id_document");
  if (has(t, PRIZE)) detected.add("prize_refund");
  if (has(t, SEND_MONEY)) detected.add("send_money");
  const loanStrong = has(t, LOAN_APP) || has(t, LOAN_DATA) || (has(t, LOAN_FEE) && (asking || has(t, CHANNEL)) && !has(t, BENIGN_PLACE));
  if (has(t, LOAN) && loanStrong) detected.add("loan_app");
  if (has(t, SIM_SWAP)) detected.add("sim_swap");
  if (has(t, SEARCHED) && has(t, HELPLINE)) detected.add("searched_number");
  if (has(t, DIGITAL_ARREST)) detected.add("digital_arrest");
  if (has(t, KYC) && has(t, LINK)) detected.add("kyc_link");
  if (has(t, SECRECY)) detected.add("secrecy");
  if (has(t, MONEY_OFFER)) detected.add("money_offer");
  if (has(t, CLAIMED_FAMILY) && has(t, NEEDS_MONEY)) {
    detected.add("send_money");
    detected.add("impersonation");
  }
  if (has(t, VIDEO_AUTHORITY)) detected.add("digital_arrest");
  // Any code or PIN that someone asks for counts, even with words Samjho has not seen.
  if (has(t, AUTH_CODE) && has(t, ASKED_ACTION) && !receivingOnlyPin(t)) {
    if (!detected.has("share_pin") && !detected.has("share_otp") && !detected.has("approve_collect_request")) detected.add("share_otp");
  }
  // Urgency: strong words always count; "today" / "right now" only next to another warning sign.
  if (has(t, URGENCY_STRONG) || (has(t, URGENCY_WEAK) && (detected.size > 0 || (has(t, CHANNEL) && has(t, INSTRUCTION))))) detected.add("urgency_pressure");

  const d = (id: SignalId) => detected.has(id);
  /** Universal red flags: any ONE means at least "suspicious", never "safe". */
  const RED_FLAGS: SignalId[] = [
    "send_money", "money_offer", "urgency_pressure", "account_block_threat", "secrecy", "install_app", "click_link",
    "digital_arrest", "prize_refund", "kyc_link", "share_otp", "share_pin", "share_cvv_card", "share_password",
    "approve_collect_request", "qr_receive", "impersonation", "loan_app", "sim_swap", "searched_number", "id_document",
  ];
  const benignShopPay =
    has(t, SHOP_PAY) && has(t, SELF_PAID) && !asking &&
    !(["send_money", "money_offer", "urgency_pressure", "secrecy", "install_app", "click_link", "prize_refund", "impersonation", "digital_arrest", "share_otp", "share_cvv_card", "share_password", "approve_collect_request", "qr_receive"] as SignalId[]).some(d);
  if (benignShopPay) detected.delete("share_pin");
  // "What is a UPI PIN?" asks about a word; nobody is asking for the secret.
  const learningQuestion = has(t, LEARN_QUESTION) && !asking && !has(t, CHANNEL) && [...detected].every((x) => SECRET_SIGNALS.includes(x) || x === "kyc_update");
  if (learningQuestion) SECRET_SIGNALS.forEach((x) => detected.delete(x));

  // ---------- Post-incident route (before every other rule) ----------
  const otherRedFlag = RED_FLAGS.some((x) => d(x) && x !== "share_otp" && x !== "share_pin" && x !== "share_cvv_card" && x !== "share_password") || asking;
  const incident = detectPostIncident(t, otherRedFlag, otpDescribed);
  if (incident) {
    // "I shared my OTP by mistake" is about the OTP, not money "sent by mistake".
    if (incident === "secret_shared") detected.delete("money_offer");
    if (incident === "money_lost") detected.add("money_lost");
    const steps: StepId[] = ["lost_1930", "lost_block", "lost_portal", "keep_evidence"];
    if (incident === "secret_shared" || SECRET_SIGNALS.some(d)) steps.push("change_secret");
    const shown = [...detected];
    return {
      level: "high_risk",
      postIncident: incident,
      detected: shown,
      warningSigns: shown.map((id) => s.signals[id]),
      whyItMatters: s.why.lost,
      safeSteps: steps.map((id) => s.steps[id]),
      stepIds: steps,
      clarifyingQuestions: [],
      showReporting: true,
      goldenRules: [...s.golden],
      uncertaintyNote: s.uncertainty,
      redactedText,
      redacted,
    };
  }

  const redFlag = RED_FLAGS.some(d);
  const loanHighRisk = d("loan_app") && (has(t, LOAN_FEE) || has(t, LOAN_DATA));
  const benignReceive = mentionsPin && receiving && !asking && !d("approve_collect_request");
  const kycViaChannel = d("kyc_update") && has(t, CHANNEL);
  const benignKyc =
    d("kyc_update") && has(t, BENIGN_PLACE) && !kycViaChannel && !redFlag &&
    ![...SECRET_SIGNALS, "click_link", "install_app", "account_block_threat", "urgency_pressure", "send_money"].some((x) =>
      detected.has(x as SignalId),
    );
  /** The person's own, ordinary banking, with no warning sign and nobody contacting them. */
  const familyReceived = has(t, KIN) && receiving && has(t, ROUTINE_SELF);
  const benignRoutine =
    !redFlag && !d("kyc_update") && !asking && !has(t, CHANNEL) &&
    (has(t, BENIGN_PLACE) || (has(t, ROUTINE) && has(t, ROUTINE_SELF)) || familyReceived);

  let level: SafetyLevel;
  if (
    SECRET_SIGNALS.some(d) ||
    d("approve_collect_request") ||
    d("install_app") ||
    d("qr_receive") ||
    d("sim_swap") ||
    d("digital_arrest") ||
    loanHighRisk ||
    (d("secrecy") && (d("send_money") || d("impersonation") || d("money_offer"))) ||
    (d("money_offer") && (d("send_money") || d("urgency_pressure"))) ||
    (d("send_money") && (d("impersonation") || d("urgency_pressure") || d("prize_refund")))
  ) {
    level = "high_risk";
  } else if (benignShopPay) {
    level = "likely_safe";
  } else if ((benignReceive || benignKyc) && !RED_FLAGS.filter((x) => x !== "share_pin" && x !== "approve_collect_request").some(d)) {
    level = "likely_safe";
  } else if (redFlag || kycViaChannel) {
    level = "suspicious";
  } else if (benignRoutine) {
    level = "likely_safe";
  } else {
    level = "unclear";
  }

  // ---------- Steps ----------
  const steps: StepId[] = [];
  const add = (...ids: StepId[]) => ids.forEach((id) => !steps.includes(id) && steps.push(id));

  if (d("sim_swap")) add("call_operator");
  if (d("digital_arrest")) add("no_agency_money");
  if (level === "high_risk") {
    add("no_secrets");
    if (d("approve_collect_request") || d("send_money") || d("qr_receive")) add("no_approve");
    if (d("loan_app")) add("loan_registered");
    add("hang_up");
    if (d("click_link") || d("install_app")) add("no_links_apps");
    if (d("searched_number")) add("official_number");
    add("call_bank", "report", "keep_evidence");
  } else if (level === "suspicious") {
    add("hang_up", "no_secrets");
    if (d("secrecy")) add("call_bank");
    if (d("send_money") || d("money_offer")) add("no_approve");
    if (d("searched_number")) add("official_number");
    if (d("loan_app")) add("loan_registered");
    if (d("click_link") || d("install_app") || d("kyc_update") || d("kyc_link")) add("no_links_apps");
    if (d("send_money")) add("no_approve");
    add("call_bank");
  } else if (level === "likely_safe") {
    if (benignReceive) add("receive_no_pin");
    add("no_secrets", "verify_official");
  } else {
    add("no_secrets", "call_bank");
  }

  const clarifying: string[] = [];
  if (level === "unclear") clarifying.push(s.clarify.who, s.clarify.what, s.clarify.money);
  else if (level === "suspicious") clarifying.push(s.clarify.money);

  const shownSignals = level === "likely_safe" && benignReceive ? [] : [...detected];

  return {
    level,
    postIncident: null,
    detected: shownSignals,
    warningSigns: shownSignals.map((id) => s.signals[id]),
    whyItMatters:
      level === "high_risk" ? s.why.high : level === "suspicious" ? s.why.suspicious : level === "likely_safe" ? s.why.safe : s.why.unclear,
    safeSteps: steps.map((id) => s.steps[id]),
    stepIds: [...steps],
    clarifyingQuestions: clarifying,
    // 1930 and cybercrime.gov.in are always shown; this flag only makes them prominent.
    showReporting: level === "high_risk",
    goldenRules: [...s.golden],
    uncertaintyNote: s.uncertainty,
    redactedText,
    redacted,
  };
}

/** "My son sent money, do I need a PIN?" — receiving, nobody asking for anything. */
function receivingOnlyPin(t: string[]): boolean {
  return has(t, RECEIVING) && !has(t, ASKING) && has(t, PIN);
}

export type { SafetyLevel as Level };
const RANK: Record<SafetyLevel, number> = { likely_safe: 0, unclear: 1, suspicious: 2, high_risk: 3 };

/**
 * An optional model hint can only RAISE the level (add signals it heard), never lower it.
 * Returns the stricter of the rule-based assessment and the assessment with the hinted signals.
 */
export function raiseWithSignals(a: SafetyAssessment, hinted: SignalId[], lang: SafetyLang): SafetyAssessment {
  const extra = hinted.filter((x) => !a.detected.includes(x));
  if (!extra.length) return a;
  const phrase = SAFETY_STRINGS[lang].signalReadback;
  const words = extra.map((x) => phrase[x] ?? "").join(". ");
  const raised = analyseSituation(`${a.redactedText}. ${words}`, lang);
  return RANK[raised.level] > RANK[a.level] ? raised : a;
}

export { SAFETY_EXAMPLES } from "@/i18n/safety";
