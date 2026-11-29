// Deterministic topic detection: looks for known words in the transcript.
// This is predictable and testable. An AI model can be added later behind the
// LanguageUnderstandingProvider interface, but it will never be the only
// authority for safety guidance.

import type { ConceptId } from "@/content/concepts";

// Order matters: "upi-pin" is checked before the generic "pin" in "cvv".
const KEYWORDS: { id: ConceptId; words: string[] }[] = [
  { id: "upi-pin", words: ["upi", "યુપીઆઈ", "યૂપીઆઈ", "યુ.પી.આઈ", "pin", "પિન"] },
  { id: "otp", words: ["otp", "ઓટીપી", "ઓ.ટી.પી", "one time password", "વન ટાઇમ"] },
  { id: "kyc", words: ["kyc", "કેવાયસી", "કે.વાય.સી", "કેવાયસી", "know your customer"] },
  { id: "cvv", words: ["cvv", "સીવીવી", "સી.વી.વી"] },
  {
    id: "account-blocked",
    words: ["block", "બ્લોક", "બ્લૉક", "freeze", "suspend", "ખાતું બંધ", "એકાઉન્ટ બંધ"],
  },
];

export type DetectedIntent = { conceptId: ConceptId | null; confidence: number };

export function detectConcept(transcript: string): DetectedIntent {
  const text = transcript.toLowerCase().normalize("NFC");
  for (const { id, words } of KEYWORDS) {
    if (words.some((w) => text.includes(w))) {
      return { conceptId: id, confidence: 1 };
    }
  }
  return { conceptId: null, confidence: 0 };
}
