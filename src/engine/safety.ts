// Deterministic scam-safety engine.
// It reads the user's description, spots what is being asked of them, and
// applies fixed, conservative rules. No AI model decides risk here, and it
// never produces a "fraud score": only plain-language levels and steps.

import { redactSecrets } from "@/lib/redact";
import { normaliseText } from "./evaluate";
import {
  SAFETY_STRINGS,
  type SafetyLang,
  type SignalId,
  type StepId,
} from "@/i18n/safety";

export type SafetyLevel = "high_risk" | "suspicious" | "unclear" | "likely_safe";

export type SafetyAssessment = {
  level: SafetyLevel;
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

/** ANY alternative matches; an alternative matches when ALL its words appear. */
type Rule = string[][];
const w = (...words: string[]): Rule => words.map((x) => [x]);

function has(text: string, rule: Rule): boolean {
  return rule.some((alt) => alt.every((word) => text.includes(normaliseText(word))));
}

// ---------- Keyword rules (English, Gujarati, romanised Gujarati/Hindi) ----------

const OTP = w("otp", "ઓટીપી", "ઓ.ટી.પી", "one time password", "one-time password", "verification code", "વેરિફિકેશન કોડ", "કોડ");
const PIN = w("pin", "પિન", "પીન");
const CVV_CARD: Rule = [
  ...w("cvv", "સીવીવી", "card number", "card no", "કાર્ડ નંબર", "expiry", "એક્સપાયરી", "card details", "કાર્ડની વિગત", "card ni vigat"),
  ["card", "back"],
  ["કાર્ડ", "પાછળ"],
];
const PASSWORD = w("password", "પાસવર્ડ", "passcode", "login details", "લૉગિન", "net banking id", "user id");
const APPROVE: Rule = [
  ...w("collect request", "payment request", "approve", "accept request", "મંજૂર", "manjur", "એપ્રૂવ", "approve karo", "કલેક્ટ રિક્વેસ્ટ", "પેમેન્ટ રિક્વેસ્ટ"),
];
const QR = w("qr", "ક્યુઆર", "ક્યૂઆર", "કયુઆર", "scanner", "સ્કેનર");
const RECEIVING = w("receive", "receiving", "sent me", "send me money", "get money", "મેળવ", "મોકલ્યા", "આવ્યા", "malse", "maḷse", "મળશે", "મળે", "credited to me", "jama");
const ASKING = w(
  "asked", "asking", "ask me", "told me", "tells me", "wants", "said", "saying", "call", "sms", "message", "whatsapp",
  "કહે", "કહ્યું", "માંગ", "માગ", "ફોન", "મેસેજ", "પૂછ", "kahe", "kahyu", "mange", "mangyo", "puchhe",
);
const LINK = w("link", "લિંક", "click", "ક્લિક", "url", "http", "www.");
const INSTALL = w(
  "anydesk", "any desk", "teamviewer", "team viewer", "quicksupport", "quick support", "screen share", "screen sharing",
  "share my screen", "share screen", "સ્ક્રીન શેર", "apk", "install", "ઇન્સ્ટૉલ", "ઇન્સ્ટોલ", "download app", "download the app",
  "ડાઉનલોડ", "remote app",
);
const KYC = w("kyc", "કેવાયસી", "કે.વાય.સી", "know your customer");
const BLOCK: Rule = [
  ...w("block", "બ્લોક", "freeze", "frozen", "suspend", "deactivat", "account close", "account will be closed", "band thai", "બંધ થઈ જશે", "બંધ થશે", "બંધ કરી"),
];
const URGENCY = w(
  "immediately", "urgent", "right now", "within 24", "24 hours", "24 કલાક", "today", "આજે", "તરત", "તાત્કાલિક", "જલદી", "jaldi",
  "turant", "aaje", "arrest", "ધરપકડ", "penalty", "દંડ", "fine of", "last chance", "warrant",
);
const IMPERSONATION = w(
  "from bank", "from my bank", "from the bank", "bank manager", "bank officer", "bank employee", "rbi", "આરબીઆઈ", "police", "પોલીસ",
  "customer care", "customer service", "કસ્ટમર કેર", "government", "સરકાર", "બેંકમાંથી", "બેંક માંથી", "bank mathi", "bank thi bolu",
  "income tax", "cyber cell", "sbi officer", "courier", "customs",
);
const PRIZE = w("lottery", "લોટરી", "prize", "ઇનામ", "inam", "cashback", "કેશબેક", "કૅશબૅક", "refund", "રિફંડ", "you won", "i won", "જીત્યા", "gift", "reward");
const SEND_MONEY = w(
  "send money", "transfer money", "transfer the money", "pay a fee", "pay fee", "pay the fee", "processing fee", "pay ", "deposit",
  "ફી", "પૈસા ભર", "ભરવા", "ભરો", "પૈસા મોકલો", "મોકલવા", "paisa mokalo", "paisa bharo", "fee bharo",
);
const MONEY_LOST: Rule = [
  ...w(
    "deducted", "debited", "lost money", "money is gone", "money gone", "money was taken", "taken from my account", "i paid", "i already paid",
    "i sent the money", "i transferred", "કપાઈ", "કપાયા", "કપાઇ", "ઉપડી ગયા", "પૈસા ગયા", "kapai gaya", "paisa gaya", "મેં પૈસા મોકલી દીધા",
    "મોકલી દીધા", "ભરી દીધા",
  ),
];
// ---------- Common scam patterns ----------
const LOAN = w("loan", "લોન", "lon app");
const LOAN_APP = w("app", "ઍપ", "એપ", "instant", "તરત લોન", "5 minute", "5 મિનિટ");
const LOAN_FEE = w("fee", "ફી", "advance", "એડવાન્સ", "insurance", "deposit", "ભરો", "ભરવા", "pay ");
const LOAN_DATA = w("contacts", "contact list", "કોન્ટેક્ટ", "gallery", "ગેલેરી", "photos", "ફોટા", "permission", "પરમિશન", "પરવાનગી", "harass", "threat", "morph", "બદનામ", "ધમકી", "dhamki");
const SIM_SWAP: Rule = [
  ...w(
    "sim swap", "esim", "e-sim", "sim upgrade", "5g upgrade", "4g to 5g", "new sim", "sim replace", "sim block", "sim band", "sim card band",
    "sim stopped", "sim not working", "no network", "network gone", "lost network", "no signal", "network chalu nathi", "network nathi",
    "નવું સિમ", "સિમ અપગ્રેડ", "સિમ બંધ", "સિમ બ્લોક", "નેટવર્ક જતું", "નેટવર્ક નથી", "નેટવર્ક ગયું", "નેટવર્ક બંધ",
  ),
];
const SEARCHED = w("google", "ગૂગલ", "searched", "search kar", "internet par", "ઇન્ટરનેટ", "facebook", "ફેસબુક", "instagram", "social media", "youtube", "સોશિયલ મીડિયા");
const HELPLINE = w("number", "નંબર", "customer care", "કસ્ટમર કેર", "helpline", "હેલ્પલાઇન", "toll free");
const DIGITAL_ARREST: Rule = [
  ...w("digital arrest", "ડિજિટલ અરેસ્ટ", "ડિજિટલ ધરપકડ", "cbi", "સીબીઆઈ", "narcotics", "ncb", "money laundering", "enforcement directorate", "ed officer", "drugs", "ડ્રગ્સ"),
  ["parcel", "police"], ["parcel", "customs"], ["courier", "police"], ["courier", "customs"], ["પાર્સલ", "પોલીસ"], ["પાર્સલ", "કસ્ટમ"],
  ["video", "police"], ["video", "arrest"], ["વીડિયો", "પોલીસ"], ["વિડિયો", "પોલીસ"], ["video call", "warrant"],
  ["stay on", "call"], ["don't disconnect"], ["do not disconnect"], ["ફોન ન કાપ"], ["કૉલ ન કાપ"], ["કોલ ન કાપ"],
];
const BENIGN_KYC_PLACE = w("branch", "શાખા", "બ્રાન્ચ", "official app", "bank's app", "bank app", "સત્તાવાર ઍપ", "સત્તાવાર એપ", "bank ni app", "went to the bank", "બેંકમાં ગ", "બેંકમાં જઈ");
// ---------- Universal red flags (work on scripts Samjho has never seen) ----------
const SECRECY = w(
  "don't tell anyone", "do not tell anyone", "don't tell your family", "keep it secret", "keep this secret", "keep it confidential",
  "don't inform", "tell no one", "between us", "don't tell the bank", "do not tell the bank",
  "કોઈને કહેતા નહીં", "કોઈને ન કહેતા", "કોઈને કહેશો નહીં", "કોઈને ન કહો", "ઘરનાને ન કહ", "ખાનગી રાખ", "ગુપ્ત રાખ",
  "kisi ko mat batana", "kisi ko mat bolna", "koine kehta nahi", "koi ne na kaheta", "secret rakho", "kisi ko nahi batana",
);
const MONEY_OFFER = w(
  "sent by mistake", "by mistake", "send it back", "send back", "return the money", "refund the extra", "excess amount",
  "ભૂલથી", "પાછા મોકલ", "પાછા આપ", "wapas bhej", "galti se", "bhool thi", "bhulthi", "pacha mokal",
  "will give you money", "earn money", "work from home", "part time job", "like videos", "task", "investment", "double your money",
  "guaranteed return", "ઘરે બેઠા કમાણી", "પૈસા ડબલ", "રોકાણ", "paisa double", "ghar baithe",
);
const VIDEO_AUTHORITY: Rule = [
  ["video", "court"], ["video", "judge"], ["video", "cbi"], ["video", "officer"], ["video", "customs"],
  ["વીડિયો", "કોર્ટ"], ["વિડિયો", "કોર્ટ"], ["court", "case"], ["કોર્ટ", "કેસ"], ["arrest warrant"], ["fir"],
];
const AUTH_CODE = w("code", "કોડ", "कोड", "otp", "pin");
const ASKED_ACTION = w("asked", "asking", "ask", "wants", "told", "send", "share", "give", "tell", "માંગ", "માગ", "કહ્યું", "કહે", "આપો", "મોકલો", "mange", "mangyo", "maang", "batao", "bhejo");

/** Paying a shop yourself ("I scanned the vegetable seller's QR and entered my PIN"). */
const SHOP_PAY = w("shop", "seller", "shopkeeper", "vendor", "store", "દુકાન", "દુકાનદાર", "શાકવાળા", "dukan", "dukandar", "kirana", "petrol pump", "restaurant");
const SELF_PAID = w("i paid", "i scanned", "paid the", "મેં ચૂકવ", "ચૂકવ્યા", "મેં સ્કેન", "maine pay", "mein pay");

const CHANNEL = w("call", "phone", "sms", "message", "whatsapp", "link", "ફોન", "મેસેજ", "લિંક", "કૉલ", "કોલ", "email", "ઈમેલ");

// ---------- Engine ----------

const SECRET_SIGNALS: SignalId[] = ["share_otp", "share_pin", "share_cvv_card", "share_password"];

export function analyseSituation(input: string, lang: SafetyLang): SafetyAssessment {
  const s = SAFETY_STRINGS[lang];
  const { text: redactedText, redacted } = redactSecrets(input);
  const t = normaliseText(redactedText);

  const detected = new Set<SignalId>();
  const receiving = has(t, RECEIVING);
  const asking = has(t, ASKING);
  const mentionsPin = has(t, PIN);

  if (has(t, OTP)) detected.add("share_otp");
  if (has(t, CVV_CARD)) detected.add("share_cvv_card");
  if (has(t, PASSWORD)) detected.add("share_password");
  const qrReceive = has(t, QR) && (receiving || has(t, PRIZE));
  if (qrReceive) detected.add("qr_receive");
  if (has(t, APPROVE) || (mentionsPin && receiving && asking && !qrReceive)) detected.add("approve_collect_request");
  else if (mentionsPin && !(receiving && !asking)) detected.add("share_pin");
  if (has(t, LINK)) detected.add("click_link");
  if (has(t, INSTALL)) detected.add("install_app");
  if (has(t, KYC)) detected.add("kyc_update");
  if (has(t, BLOCK)) detected.add("account_block_threat");
  if (has(t, URGENCY)) detected.add("urgency_pressure");
  if (has(t, IMPERSONATION)) detected.add("impersonation");
  if (has(t, PRIZE)) detected.add("prize_refund");
  if (has(t, SEND_MONEY)) detected.add("send_money");
  if (has(t, MONEY_LOST)) detected.add("money_lost");
  if (has(t, LOAN) && (has(t, LOAN_APP) || has(t, LOAN_FEE) || has(t, LOAN_DATA))) detected.add("loan_app");
  if (has(t, SIM_SWAP)) detected.add("sim_swap");
  if (has(t, SEARCHED) && has(t, HELPLINE)) detected.add("searched_number");
  if (has(t, DIGITAL_ARREST)) detected.add("digital_arrest");
  if (has(t, KYC) && has(t, LINK)) detected.add("kyc_link");
  if (has(t, SECRECY)) detected.add("secrecy");
  if (has(t, MONEY_OFFER)) detected.add("money_offer");
  if (has(t, VIDEO_AUTHORITY)) detected.add("digital_arrest");
  // Any code or PIN that someone asks for counts, even with words Samjho has not seen.
  if (has(t, AUTH_CODE) && has(t, ASKED_ACTION) && !receivingOnlyPin(t)) {
    if (!detected.has("share_pin") && !detected.has("share_otp") && !detected.has("approve_collect_request")) detected.add("share_otp");
  }

  const d = (id: SignalId) => detected.has(id);
  /** Universal red flags: any ONE means at least "suspicious", never "safe". */
  const RED_FLAGS: SignalId[] = [
    "send_money", "money_offer", "urgency_pressure", "account_block_threat", "secrecy", "install_app", "click_link",
    "digital_arrest", "prize_refund", "kyc_link", "share_otp", "share_pin", "share_cvv_card", "share_password",
    "approve_collect_request", "qr_receive", "impersonation", "loan_app", "sim_swap", "searched_number",
  ];
  const redFlag = RED_FLAGS.some(d);
  const loanHighRisk = d("loan_app") && (has(t, LOAN_FEE) || has(t, LOAN_DATA));
  const benignReceive = mentionsPin && receiving && !asking && !d("approve_collect_request") && !d("money_lost");
  const kycViaChannel = d("kyc_update") && has(t, CHANNEL);
  const benignShopPay =
    has(t, SHOP_PAY) && has(t, SELF_PAID) && !asking && !has(t, MONEY_LOST.filter((alt) => !["i paid", "i already paid"].includes(alt[0]))) &&
    !(["send_money", "money_offer", "urgency_pressure", "secrecy", "install_app", "click_link", "prize_refund", "impersonation", "digital_arrest", "share_otp", "share_cvv_card", "share_password"] as SignalId[]).some(d);
  if (benignShopPay) {
    detected.delete("share_pin");
    detected.delete("money_lost");
  }
  const benignKyc =
    d("kyc_update") && has(t, BENIGN_KYC_PLACE) && !kycViaChannel && !redFlag &&
    ![...SECRET_SIGNALS, "click_link", "install_app", "account_block_threat", "urgency_pressure", "send_money"].some((x) =>
      detected.has(x as SignalId),
    );

  let level: SafetyLevel;
  if (
    SECRET_SIGNALS.some(d) ||
    d("approve_collect_request") ||
    d("install_app") ||
    d("money_lost") ||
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
  } else {
    level = "unclear";
  }

  // ---------- Steps ----------
  const steps: StepId[] = [];
  const add = (...ids: StepId[]) => ids.forEach((id) => !steps.includes(id) && steps.push(id));

  if (d("money_lost")) add("lost_1930", "lost_block", "lost_portal");
  if (d("sim_swap")) add("call_operator");
  if (d("digital_arrest")) add("no_agency_money");
  if (level === "high_risk") {
    add("no_secrets");
    if (d("approve_collect_request") || d("send_money") || d("qr_receive")) add("no_approve");
    if (d("loan_app")) add("loan_registered");
    add("hang_up");
    if (d("click_link") || d("install_app")) add("no_links_apps");
    if (d("searched_number")) add("official_number");
    add("call_bank", "report");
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
  else if (level === "suspicious" && !d("money_lost")) clarifying.push(s.clarify.money);

  const shownSignals = level === "likely_safe" && benignReceive ? [] : [...detected];

  return {
    level,
    detected: shownSignals,
    warningSigns: shownSignals.map((id) => s.signals[id]),
    whyItMatters:
      level === "high_risk" ? s.why.high : level === "suspicious" ? s.why.suspicious : level === "likely_safe" ? s.why.safe : s.why.unclear,
    safeSteps: steps.map((id) => s.steps[id]),
    stepIds: [...steps],
    clarifyingQuestions: clarifying,
    // 1930 and cybercrime.gov.in are always shown; this flag only makes them prominent.
    showReporting: level === "high_risk" || d("money_lost"),
    goldenRules: [...s.golden],
    uncertaintyNote: s.uncertainty,
    redactedText,
    redacted,
  };
}

/** "My son sent money, do I need a PIN?" — receiving, nobody asking for anything. */
function receivingOnlyPin(t: string): boolean {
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
