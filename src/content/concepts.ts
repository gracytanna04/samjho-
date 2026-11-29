// Banking and scam-safety concepts (5 core + 8 common scams).
// `voiceAnswer` is the short, safe answer Samjho speaks when asked about a topic.
// The full lesson (definition, analogy, story, teach-back, rubric) comes in the
// next phase.
//
// NOTE: Gujarati text is a first draft. It must be reviewed by a fluent native
// speaker and, ideally, a banking subject-matter reviewer before launch.

import type { LanguageCode } from "@/i18n/languages";
import { itemTextTable } from "@/i18n/extra/registry";
import { UPI_COLLECT_VOICE } from "./packs/upi-collect";
import { QR_SCAM_VOICE } from "./packs/qr-scam";
import { SCREEN_SHARE_VOICE } from "./packs/screen-share";
import { FAKE_LOAN_APP_VOICE } from "./packs/fake-loan-app";
import { SIM_SWAP_VOICE } from "./packs/sim-swap";
import { FAKE_CUSTOMER_CARE_VOICE } from "./packs/fake-customer-care";
import { DIGITAL_ARREST_VOICE } from "./packs/digital-arrest";
import { FAKE_KYC_LINK_VOICE } from "./packs/fake-kyc-link";

export type ConceptId =
  | "otp"
  | "upi-pin"
  | "kyc"
  | "cvv"
  | "account-blocked"
  | "upi-collect"
  | "qr-scam"
  | "screen-share"
  | "fake-loan-app"
  | "sim-swap"
  | "fake-customer-care"
  | "digital-arrest"
  | "fake-kyc-link";

export type ConceptText = {
  title: string;
  summary: string;
  voiceAnswer: string;
};

export type Concept = {
  id: ConceptId;
  /** text.gu / text.en are written here; text.ta (etc.) comes from that language's bundle, else English. */
  text: Record<LanguageCode, ConceptText>;
};

type ConceptSource = { id: ConceptId; text: { gu: ConceptText; en: ConceptText } };

const CONCEPT_SOURCES: ConceptSource[] = [
  {
    id: "otp",
    text: {
      gu: {
        title: "OTP",
        summary: "એક વખત વાપરવાનો કોડ, જે તમે કરેલા કામની ખાતરી કરે છે.",
        voiceAnswer:
          "OTP એટલે એક વખત વાપરવાનો કોડ. તમે પોતે જે કામ કરો છો, જેમ કે પેમેન્ટ કે લૉગિન, તેની ખાતરી માટે બેંક તે મોકલે છે. આ કોડ ક્યારેય કોઈને ન આપો, ભલે તે પોતાને બેંકનો માણસ કહે.",
      },
      en: {
        title: "OTP",
        summary: "A one-time code that confirms an action you are doing.",
        voiceAnswer:
          "An OTP is a one-time code. Your bank sends it to confirm an action you are doing yourself, like a payment or a login. Never share it with anyone, even if they say they are from the bank.",
      },
    },
  },
  {
    id: "upi-pin",
    text: {
      gu: {
        title: "UPI PIN",
        summary: "તમારા ખાતામાંથી પૈસા મોકલવાની મંજૂરી આપતો ગુપ્ત નંબર.",
        voiceAnswer:
          "UPI PIN તમારા ખાતામાંથી પૈસા મોકલવાની મંજૂરી આપે છે. પૈસા મેળવવા માટે PIN ક્યારેય જરૂરી નથી. તમારો PIN ગુપ્ત રાખો, અને કોઈના કહેવાથી ક્યારેય દાખલ ન કરો.",
      },
      en: {
        title: "UPI PIN",
        summary: "The secret number that approves money leaving your account.",
        voiceAnswer:
          "Your UPI PIN approves money leaving your account. You never need it to receive money. Keep it secret, and never enter it just because someone asked you to.",
      },
    },
  },
  {
    id: "kyc",
    text: {
      gu: {
        title: "KYC",
        summary: "બેંક તમારી ઓળખ ચકાસે તે સાચી પ્રક્રિયા.",
        voiceAnswer:
          "KYC એટલે તમારા ગ્રાહકને ઓળખો. બેંક તમારી ઓળખની ખાતરી કરવા માટે આ સાચી પ્રક્રિયા કરે છે. તે ફક્ત બેંકની શાખા, સત્તાવાર ઍપ કે વેબસાઇટ દ્વારા જ કરો, કોઈએ મોકલેલી લિંકથી નહીં.",
      },
      en: {
        title: "KYC",
        summary: "A genuine process your bank uses to confirm who you are.",
        voiceAnswer:
          "KYC means Know Your Customer. It is a genuine process banks use to confirm your identity. Do it only through your bank's branch, official app or website, not through a link someone sends you.",
      },
    },
  },
  {
    id: "cvv",
    text: {
      gu: {
        title: "CVV",
        summary: "કાર્ડની પાછળનો ગુપ્ત ત્રણ અંકનો નંબર.",
        voiceAnswer:
          "CVV એ તમારા કાર્ડની પાછળ લખેલો ત્રણ અંકનો નંબર છે. આ ગુપ્ત માહિતી છે. ફોન કે મેસેજ પર તે ક્યારેય કોઈને ન કહો.",
      },
      en: {
        title: "CVV",
        summary: "The secret three-digit number on the back of your card.",
        voiceAnswer:
          "The CVV is the three-digit number on the back of your card. It is secret card information. Never tell it to anyone on a call or in a message.",
      },
    },
  },
  {
    id: "account-blocked",
    text: {
      gu: {
        title: "ખાતું બ્લૉક",
        summary: "ખાતું કેમ બ્લૉક થાય અને સલામત રીતે શું કરવું.",
        voiceAnswer:
          "ખાતું જુદાં જુદાં કારણોસર બ્લૉક થઈ શકે છે, જેમ કે KYC બાકી હોય કે અજાણી પ્રવૃત્તિ થઈ હોય. કોઈ ફોન કરીને કહે કે તમારું ખાતું બ્લૉક થશે, તો ગભરાશો નહીં. પાસબુક કે કાર્ડ પરના નંબર પર તમે પોતે બેંકને ફોન કરો.",
      },
      en: {
        title: "Account blocked",
        summary: "Why accounts get blocked, and what to do safely.",
        voiceAnswer:
          "An account can be blocked for different reasons, such as pending KYC or unusual activity. If someone calls saying your account will be blocked, don't panic. Call your bank yourself, using the number on your passbook or card.",
      },
    },
  },
];


const scam = (
  id: ConceptId,
  voice: { gu: string; en: string },
  gu: [string, string],
  en: [string, string],
): ConceptSource => ({
  id,
  text: {
    gu: { title: gu[0], summary: gu[1], voiceAnswer: voice.gu },
    en: { title: en[0], summary: en[1], voiceAnswer: voice.en },
  },
});

/** Common scams, added after the five core concepts. */
const SCAM_CONCEPTS: ConceptSource[] = [
  scam("upi-collect", UPI_COLLECT_VOICE, ["UPI કલેક્ટ રિક્વેસ્ટ", "મંજૂર કરો એટલે પૈસા જાય, આવે નહીં."], ["UPI collect request", "Approving sends money out, never in."]),
  scam("qr-scam", QR_SCAM_VOICE, ["QR કોડની છેતરપિંડી", "QR સ્કેન કરવો એ ચૂકવણી છે, પૈસા મેળવવાનું નહીં."], ["QR code scams", "Scanning a QR is paying, never receiving."]),
  scam("screen-share", SCREEN_SHARE_VOICE, ["સ્ક્રીન શેર ઍપ", "કોઈના કહેવાથી રિમોટ ઍપ ક્યારેય ન નાખો."], ["Screen-sharing apps", "Never install a remote app because someone asks."]),
  scam("fake-loan-app", FAKE_LOAN_APP_VOICE, ["ખોટી લોન ઍપ", "લોન પહેલાં ફી નહીં, ફક્ત નોંધાયેલી સંસ્થા."], ["Fake loan apps", "No fee before a loan; registered lenders only."]),
  scam("sim-swap", SIM_SWAP_VOICE, ["SIM સ્વેપ", "અચાનક નેટવર્ક જાય તો તરત ઓપરેટર અને બેંકને ફોન."], ["SIM swap", "Sudden loss of network? Call your operator and bank."]),
  scam("fake-customer-care", FAKE_CUSTOMER_CARE_VOICE, ["ખોટો કસ્ટમર કેર નંબર", "નંબર ફક્ત કાર્ડ, પાસબુક કે સત્તાવાર ઍપમાંથી."], ["Fake customer care numbers", "Take numbers only from your card, passbook or official app."]),
  scam("digital-arrest", DIGITAL_ARREST_VOICE, ["ડિજિટલ અરેસ્ટ", "ફોન પર ધરપકડ અને પૈસાની માંગ એ છેતરપિંડી છે."], ["Digital arrest calls", "Arrest threats and money demands on a call are a scam."]),
  scam("fake-kyc-link", FAKE_KYC_LINK_VOICE, ["ખોટી KYC લિંક", "KYC ની લિંક ન ખોલો, શાખા કે સત્તાવાર ઍપ વાપરો."], ["Fake KYC links", "Don't open KYC links; use the branch or official app."]),
];

CONCEPT_SOURCES.push(...SCAM_CONCEPTS);

export const CONCEPTS: Concept[] = CONCEPT_SOURCES.map((c) => ({ id: c.id, text: itemTextTable(c.text, (b) => b.concepts?.[c.id]) }));

export const UNKNOWN_ANSWER = {
  gu: "માફ કરશો, મને બેંકિંગનો વિષય સમજાયો નહીં. તમે મને OTP, UPI PIN, KYC, CVV, બ્લૉક થયેલું ખાતું, QR કોડ, લોન ઍપ કે શંકાસ્પદ ફોન વિશે પૂછી શકો છો.",
  en: "Sorry, I didn't recognise the banking topic. You can ask me about OTP, UPI PIN, KYC, CVV, a blocked account, QR codes, loan apps or a suspicious call.",
};

/** Sample questions for demo mode. Clearly labelled as samples in the UI. */
export const DEMO_QUESTIONS = {
  gu: ["OTP એટલે શું?", "UPI PIN શેના માટે હોય છે?", "મારું ખાતું બ્લૉક થઈ જશે એવો ફોન આવ્યો."],
  en: ["What is an OTP?", "What is a UPI PIN for?", "Someone called saying my account will be blocked."],
};

export function getConcept(id: string): Concept | undefined {
  return CONCEPTS.find((c) => c.id === id);
}

/** Any app language. Extra languages fall back to English for anything not yet written. */
export type ContentLanguage = LanguageCode;
export function contentLanguage(code: string): ContentLanguage {
  return code as LanguageCode;
}
