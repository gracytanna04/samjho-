// Deterministic topic detection: looks for known words in the transcript.
// This is predictable and testable. An AI model can be added later behind the
// LanguageUnderstandingProvider interface, but it will never be the only
// authority for safety guidance.

import type { ConceptId } from "@/content/concepts";

// Order matters: specific scam topics are checked before the core concepts
// ("upi collect" before "upi", "kyc link" before "kyc"), and "upi-pin" before
// the generic "pin" in "cvv". A string[] entry matches when ALL its words appear.
type Keyword = string | string[];
const KEYWORDS: { id: ConceptId; words: Keyword[] }[] = [
  {
    id: "digital-arrest",
    words: ["digital arrest", "ડિજિટલ અરેસ્ટ", "ડિજિટલ ધરપકડ", "dijital arrest", "cbi", "સીબીઆઈ", ["parcel", "drug"], ["પાર્સલ", "ડ્રગ્સ"], ["arrest", "video"], ["ધરપકડ", "વીડિયો"]],
  },
  {
    id: "fake-kyc-link",
    words: [["kyc", "link"], ["kyc", "લિંક"], ["કેવાયસી", "લિંક"], ["kyc", "sms"], ["kyc", "whatsapp"], ["kyc", "મેસેજ"], "fake kyc", "ખોટી kyc"],
  },
  {
    id: "screen-share",
    words: ["screen share", "screen sharing", "screen-shar", "સ્ક્રીન શેર", "anydesk", "any desk", "teamviewer", "team viewer", "remote app", "રિમોટ"],
  },
  {
    id: "upi-collect",
    words: ["collect request", "collect", "કલેક્ટ", "payment request", "પેમેન્ટ રિક્વેસ્ટ", ["upi", "request"], ["upi", "રિક્વેસ્ટ"], ["યુપીઆઈ", "રિક્વેસ્ટ"]],
  },
  { id: "qr-scam", words: ["qr", "ક્યુઆર", "ક્યૂઆર", "કયુઆર", "scanner", "સ્કેનર"] },
  { id: "fake-loan-app", words: ["loan app", "loan", "લોન", "lon app"] },
  {
    id: "sim-swap",
    words: ["sim swap", "sim card", "sim block", "sim band", "sim upgrade", "esim", "e-sim", "સિમ", "નેટવર્ક જતું", "network gone", "lost network", "no network"],
  },
  {
    id: "fake-customer-care",
    words: ["customer care", "customer service", "કસ્ટમર કેર", "helpline", "હેલ્પલાઇન", "toll free", "ટોલ ફ્રી"],
  },
  { id: "upi-pin", words: ["upi", "યુપીઆઈ", "યૂપીઆઈ", "યુ.પી.આઈ", "pin", "પિન"] },
  { id: "otp", words: ["otp", "ઓટીપી", "ઓ.ટી.પી", "one time password", "વન ટાઇમ"] },
  { id: "kyc", words: ["kyc", "કેવાયસી", "કે.વાય.સી", "કેવાયસી", "know your customer"] },
  { id: "cvv", words: ["cvv", "સીવીવી", "સી.વી.વી"] },
  {
    id: "account-blocked",
    words: ["block", "બ્લોક", "બ્લૉક", "freeze", "suspend", "ખાતું બંધ", "એકાઉન્ટ બંધ"],
  },
];

/** Short Latin words must start a word: "pin" is not in "shopping". */
const hasWord = (text: string, w: string) => (/^[a-z]{2,4}$/.test(w) ? new RegExp(`(?<![a-z])${w}`).test(text) : text.includes(w));
const matches = (text: string, k: Keyword) => (Array.isArray(k) ? k.every((w) => hasWord(text, w)) : hasWord(text, k));

export type DetectedIntent = { conceptId: ConceptId | null; confidence: number };

export function detectConcept(transcript: string): DetectedIntent {
  const text = transcript.toLowerCase().normalize("NFC");
  for (const { id, words } of KEYWORDS) {
    if (words.some((k) => matches(text, k))) {
      return { conceptId: id, confidence: 1 };
    }
  }
  return { conceptId: null, confidence: 0 };
}
