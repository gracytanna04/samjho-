import { localise } from "@/content/localise";
import { langTable, pickStrings } from "./extra/registry";
// Judge demo landing page (/demo). Gujarati is a draft and needs native-speaker review.

export type DemoStrings = {
  title: string;
  sub: string;
  scan: string;
  paths: { id: "learn" | "check" | "ruko"; title: string; goal: string; time: string; href: string }[];
  hearGujarati: string;
  hearGujaratiLine: string;
  hearDemo: string;
  langTitle: string;
  /** Honest language line: never "supports 11 languages" without the qualifier. */
  langStatus: (guReviewed: boolean, previews: number) => string;
  evidenceTitle: string;
  evidencePending: (date: string | null) => string;
  evidenceSome: (n: number) => string;
  taskSuccess: string;
  sus: string;
  smallSample: string;
  teachBack: string;
  recall3: string;
  small: (n: number) => string;
  honest: string;
};

const gu: DemoStrings = {
  title: "સમજો 3 મિનિટમાં અજમાવો",
  sub: "ગુજરાતીમાં બોલતો બેંકિંગ અને છેતરપિંડી-સલામતીનો સાથી, જેમને નાણાકીય બાબતોની ઓછી જાણકારી હોય તેમના માટે.",
  scan: "તમારા ફોનથી સ્કેન કરો",
  paths: [
    { id: "learn", title: "OTP સલામતી શીખો", goal: "એક મિનિટનો પાઠ સાંભળો, પછી તમારા શબ્દોમાં સમજાવો.", time: "≈ 1 મિનિટ", href: "/talk?learn=otp" },
    { id: "check", title: "શંકાસ્પદ ફોન તપાસો", goal: "શું થયું તે કહો અને શાંત, સ્પષ્ટ પગલાં મેળવો.", time: "≈ 1 મિનિટ", href: "/check" },
    { id: "ruko", title: "RUKO દબાવો", goal: "એક દબાણ બધું અટકાવે અને શું કરવું તે બતાવે.", time: "≈ 20 સેકન્ડ", href: "/ruko" },
  ],
  hearGujarati: "ગુજરાતી અવાજ સાંભળો",
  hearGujaratiLine: "નમસ્તે. હું સમજો છું. તમારો OTP ક્યારેય કોઈને ન કહો, બેંકને પણ નહીં.",
  hearDemo: "ડેમો મોડ: અવાજ બંધ છે.",
  langTitle: "ભાષા",
  langStatus: (r, n) => `${r ? "ગુજરાતી મૂળ ભાષીઓએ તપાસેલું" : "ગુજરાતી પહેલું (મૂળ ભાષીની તપાસ ચાલુ છે)"}${n ? `; બીજી ${n} ભાષાઓ પ્રિવ્યૂમાં (મશીન અનુવાદ)` : ""}.`,
  evidenceTitle: "લોકો સાથેની ચકાસણી",
  evidencePending: (date) => (date ? `હજી ઔપચારિક ચકાસણી થઈ નથી. ${date} સુધીમાં કરવાનું આયોજન છે.` : "હજી ઔપચારિક ચકાસણી થઈ નથી. 20 મિનિટની ચકાસણીની સ્ક્રિપ્ટ તૈયાર છે."),
  evidenceSome: (n) => `${n} લોકો સાથે ચકાસણી (સંમતિ સાથે)`,
  taskSuccess: "મદદ વગર કામ પૂરું કર્યું",
  sus: "આરામ સ્કોર (5 સ્માઇલી પ્રશ્નો, 100 માંથી)",
  smallSample: "નાનો નમૂનો",
  teachBack: "પોતાના શબ્દોમાં સાચું સમજાવ્યું",
  recall3: "બીજા દિવસે યાદ રહ્યું",
  small: (n) => `n = ${n}, આંકડાકીય રીતે નિર્ણાયક નથી`,
  honest: "આ સંખ્યાઓ ફક્ત સંમતિ આપેલા સત્રોમાંથી છે.",
};

const en: DemoStrings = {
  title: "Try Samjho in 3 minutes",
  sub: "A Gujarati-speaking companion for banking and scam safety, made for people with low financial literacy.",
  scan: "Scan with your phone",
  paths: [
    { id: "learn", title: "Learn OTP safety", goal: "Hear a one-minute lesson, then explain it back in your own words.", time: "≈ 1 min", href: "/talk?learn=otp" },
    { id: "check", title: "Check a suspicious call", goal: "Say what happened and get calm, clear next steps.", time: "≈ 1 min", href: "/check" },
    { id: "ruko", title: "Press RUKO", goal: "One tap stops everything and shows what to do.", time: "≈ 20 s", href: "/ruko" },
  ],
  hearGujarati: "Hear the Gujarati voice",
  hearGujaratiLine: "નમસ્તે. હું સમજો છું. તમારો OTP ક્યારેય કોઈને ન કહો, બેંકને પણ નહીં.",
  hearDemo: "Demo mode: voice is off.",
  langTitle: "Language",
  langStatus: (r, n) => `${r ? "Gujarati reviewed by native speakers" : "Gujarati first (native-speaker review in progress)"}${n ? `; ${n} more languages in preview (machine translated)` : ""}.`,
  evidenceTitle: "Testing with people",
  evidencePending: (date) => (date ? `No formal user study yet. Planned by ${date}.` : "No formal user study yet. The 20-minute study script is ready to run."),
  evidenceSome: (n) => `Tested with ${n} people (with consent)`,
  taskSuccess: "Finished tasks without help",
  sus: "Comfort score (5 smiley questions, out of 100)",
  smallSample: "small sample",
  teachBack: "Explained it correctly in their own words",
  recall3: "Remembered it the next day",
  small: (n) => `n = ${n}, not statistically significant`,
  honest: "These numbers come only from consented study sessions.",
};

/** Raw Gujarati draft, for the reviewer sheet. */
export const DEMO_GU_DRAFT = gu;
export const DEMO_STRINGS = langTable("demo", localise("demo", gu, en), en);
export const getDemoStrings = (lang: string): DemoStrings => pickStrings("demo", lang, DEMO_STRINGS.gu, en);
