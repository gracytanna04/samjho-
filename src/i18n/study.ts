// Words the PARTICIPANT sees and hears in a guided study session (?study=1).
// Gujarati and Hindi are drafts written by the assistant: they need a native speaker's check
// before a real session (give them to the Gujarati reviewer with docs/CORE_REVIEW.csv).
// The researcher panel itself stays English-only.

export type StudyStrings = {
  consentTitle: string;
  consentLines: string[];
  consentQuotes: string;
  consentNextDay: string;
  yes: string;
  no: string;
  agree: string;
  decline: string;
  declined: string;
  surveyTitle: string;
  questions: string[];
  faces: string[];
  thanks: string;
  questionOf: (n: number, total: number) => string;
};

const gu: StudyStrings = {
  consentTitle: "શરૂ કરતાં પહેલાં",
  consentLines: [
    "આજે અમે એપની પરીક્ષા કરીએ છીએ, તમારી નહીં.",
    "કંઈ અઘરું લાગે તો એ એપની ભૂલ છે.",
    "તમારું નામ ક્યાંય નહીં લખાય.",
    "તમારો અવાજ સચવાતો નથી.",
    "સાચો OTP, PIN કે ખાતા નંબર ન બોલશો.",
    "તમે ગમે ત્યારે અટકી શકો છો.",
  ],
  consentQuotes: "તમારું કોઈ વાક્ય, નામ વગર, રિપોર્ટમાં લખી શકીએ?",
  consentNextDay: "કાલે 5 મિનિટ ફરી મળી શકીએ?",
  yes: "હા",
  no: "ના",
  agree: "હા, શરૂ કરીએ",
  decline: "ના, આજે નહીં",
  declined: "કોઈ વાંધો નહીં. આભાર.",
  surveyTitle: "તમને કેવું લાગ્યું?",
  questions: [
    "એપનો અવાજ સમજાયો?",
    "વાપરવું સહેલું લાગ્યું?",
    "એપ સાથે વાત કરતાં આરામદાયક લાગ્યું?",
    "એપની સલાહ પર ભરોસો થયો?",
    "ફરી વાપરશો?",
  ],
  faces: ["બિલકુલ નહીં", "ઓછું", "ઠીક", "સારું", "ખૂબ સારું"],
  thanks: "આભાર! તમારી મદદથી એપ સારી બનશે.",
  questionOf: (n, total) => `પ્રશ્ન ${n} / ${total}`,
};

const en: StudyStrings = {
  consentTitle: "Before we start",
  consentLines: [
    "Today we are testing the app, not you.",
    "If anything is hard, that is the app's fault.",
    "Your name is not written anywhere.",
    "Your voice is not saved.",
    "Please don't say a real OTP, PIN or account number.",
    "You can stop at any time.",
  ],
  consentQuotes: "May we quote something you say, without your name?",
  consentNextDay: "May we meet again tomorrow for 5 minutes?",
  yes: "Yes",
  no: "No",
  agree: "Yes, let's start",
  decline: "No, not today",
  declined: "That's fine. Thank you.",
  surveyTitle: "How did it feel?",
  questions: [
    "Could you understand the app's voice?",
    "Was it easy to use?",
    "Did you feel comfortable talking to it?",
    "Did you trust its advice?",
    "Would you use it again?",
  ],
  faces: ["Not at all", "A little", "Okay", "Good", "Very good"],
  thanks: "Thank you! Your help makes the app better.",
  questionOf: (n, total) => `Question ${n} of ${total}`,
};

const hi: StudyStrings = {
  consentTitle: "शुरू करने से पहले",
  consentLines: [
    "आज हम ऐप की जाँच कर रहे हैं, आपकी नहीं।",
    "कुछ मुश्किल लगे तो वह ऐप की गलती है।",
    "आपका नाम कहीं नहीं लिखा जाएगा।",
    "आपकी आवाज़ सेव नहीं होती।",
    "कोई असली OTP, PIN या खाता नंबर न बोलें।",
    "आप कभी भी रुक सकते हैं।",
  ],
  consentQuotes: "क्या हम आपकी कोई बात, बिना नाम के, रिपोर्ट में लिख सकते हैं?",
  consentNextDay: "क्या कल 5 मिनट के लिए फिर मिल सकते हैं?",
  yes: "हाँ",
  no: "नहीं",
  agree: "हाँ, शुरू करें",
  decline: "नहीं, आज नहीं",
  declined: "कोई बात नहीं। धन्यवाद।",
  surveyTitle: "आपको कैसा लगा?",
  questions: [
    "ऐप की आवाज़ समझ आई?",
    "इस्तेमाल करना आसान लगा?",
    "ऐप से बात करते हुए आराम महसूस हुआ?",
    "ऐप की सलाह पर भरोसा हुआ?",
    "क्या आप इसे फिर इस्तेमाल करेंगे?",
  ],
  faces: ["बिल्कुल नहीं", "थोड़ा", "ठीक", "अच्छा", "बहुत अच्छा"],
  thanks: "धन्यवाद! आपकी मदद से ऐप बेहतर बनेगा।",
  questionOf: (n, total) => `प्रश्न ${n} / ${total}`,
};

const TABLE: Record<string, StudyStrings> = { gu, en, hi };

/** Study words in the app language; other languages fall back to English (the facilitator reads aloud). */
export function getStudyStrings(lang: string): StudyStrings {
  return TABLE[lang] ?? en;
}
