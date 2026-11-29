// The five starting banking concepts.
// `voiceAnswer` is the short, safe answer Samjho speaks when asked about a topic.
// The full lesson (definition, analogy, story, teach-back, rubric) comes in the
// next phase.
//
// NOTE: Gujarati text is a first draft. It must be reviewed by a fluent native
// speaker and, ideally, a banking subject-matter reviewer before launch.

export type ConceptId = "otp" | "upi-pin" | "kyc" | "cvv" | "account-blocked";

type ConceptText = {
  title: string;
  summary: string;
  voiceAnswer: string;
};

export type Concept = {
  id: ConceptId;
  text: { gu: ConceptText; en: ConceptText };
};

export const CONCEPTS: Concept[] = [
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

export const UNKNOWN_ANSWER = {
  gu: "માફ કરશો, મને બેંકિંગનો વિષય સમજાયો નહીં. તમે મને OTP, UPI PIN, KYC, CVV કે બ્લૉક થયેલા ખાતા વિશે પૂછી શકો છો.",
  en: "Sorry, I didn't recognise the banking topic. You can ask me about OTP, UPI PIN, KYC, CVV or a blocked account.",
};

/** Sample questions for demo mode. Clearly labelled as samples in the UI. */
export const DEMO_QUESTIONS = {
  gu: ["OTP એટલે શું?", "UPI PIN શેના માટે હોય છે?", "મારું ખાતું બ્લૉક થઈ જશે એવો ફોન આવ્યો."],
  en: ["What is an OTP?", "What is a UPI PIN for?", "Someone called saying my account will be blocked."],
};

export function getConcept(id: string): Concept | undefined {
  return CONCEPTS.find((c) => c.id === id);
}

/** Content exists only for Gujarati and English right now. */
export type ContentLanguage = "gu" | "en";
export function contentLanguage(code: string): ContentLanguage {
  return code === "en" ? "en" : "gu";
}
