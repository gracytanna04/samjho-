// Screen-sharing / remote-access app pack. Draft: needs native Gujarati and banking review.
import type { ConceptPack } from "../schema";

export const SCREEN_SHARE_VOICE = {
  gu: "સ્ક્રીન શેર કે રિમોટ ઍપથી સામેવાળો તમારો આખો ફોન જોઈ શકે છે, તમારા OTP અને મેસેજ પણ. કોઈ ફોન પર કહે કે મદદ માટે આ ઍપ ઇન્સ્ટોલ કરો, તો ક્યારેય ઇન્સ્ટોલ ન કરો. ફોન મૂકીને બેંકને પોતે ફોન કરો.",
  en: "A screen-sharing or remote app lets the other person see your whole phone, including your OTPs and messages. If a caller asks you to install such an app for help, never install it. Hang up and call your bank yourself.",
};

export const screenSharePack: Record<"gu" | "en", ConceptPack> = {
  gu: {
    id: "screen-share",
    title: "સ્ક્રીન શેર ઍપ",
    tagline: "તમારો ફોન બીજાના હાથમાં",
    definition: "સ્ક્રીન શેર કે રિમોટ ઍપ એવી ઍપ છે જેનાથી દૂર બેઠેલી વ્યક્તિ તમારો ફોન જોઈ અને ક્યારેક ચલાવી શકે છે.",
    simple:
      "કેટલીક ઍપ દૂર બેઠેલી વ્યક્તિને તમારો ફોન બતાવે છે. તે તમારા OTP, મેસેજ અને બેંકની ઍપ પણ જોઈ શકે છે. કોઈ ફોન કરીને કહે કે 'આ ઍપ ડાઉનલોડ કરો, હું મદદ કરું', તો ક્યારેય ઇન્સ્ટોલ ન કરો.",
    analogy:
      "સ્ક્રીન શેર એટલે અજાણ્યાને તમારા ઘરની બારી પાસે બેસાડવો. તમે જે લખો, જે વાંચો, તે બધું તે જુએ છે. તમારી તિજોરી ખોલો ત્યારે પણ.",
    story:
      "હસમુખભાઈએ ગૂગલ પરથી 'કસ્ટમર કેર' નંબર શોધ્યો. સામેવાળાએ કહ્યું: 'રિફંડ માટે આ ઍપ ઇન્સ્ટોલ કરો.' હસમુખભાઈને દીકરાની વાત યાદ આવી: ફોન પર કોઈ કહે તો ઍપ નહીં. તેમણે ફોન મૂક્યો અને કાર્ડ પાછળના નંબર પર બેંકને ફોન કર્યો.",
    alternatives: [
      "સાચી બેંક કે કસ્ટમર કેર તમને ક્યારેય સ્ક્રીન શેર કરવા કે રિમોટ ઍપ નાખવા નથી કહેતી.",
      "આવી ઍપ ચાલુ હોય ત્યારે તમારા ફોન પર આવેલો દરેક OTP સામેવાળો વાંચી શકે છે. એટલે ઍપ નાખવી એટલે OTP આપી દેવો.",
    ],
    facts: [
      "રિમોટ ઍપથી સામેવાળો તમારો ફોન જોઈ શકે છે, અને ક્યારેક ચલાવી પણ શકે છે.",
      "બેંક ક્યારેય ફોન પર સ્ક્રીન શેર કરવાનું નથી કહેતી.",
      "ભૂલથી ઍપ નાખી હોય તો ઇન્ટરનેટ બંધ કરો, ઍપ કાઢી નાખો અને બેંકને તરત જાણ કરો.",
    ],
    misunderstandings: [
      { myth: "કસ્ટમર કેર કહે તો ઍપ ઇન્સ્ટોલ કરી શકાય.", truth: "ફોન પર કોઈના કહેવાથી ક્યારેય ઍપ ઇન્સ્ટોલ ન કરો." },
      { myth: "સ્ક્રીન શેરથી ફક્ત એક જ સ્ક્રીન દેખાય.", truth: "સામેવાળો તમારા OTP અને બેંકની વિગતો પણ જોઈ શકે છે." },
    ],
    scenario: {
      situation: "કોઈ ફોન પર કહે છે: 'તમારી સમસ્યા ઉકેલવા આ ઍપ ડાઉનલોડ કરીને કોડ કહો.'",
      question: "તમે શું કરશો?",
      safeAnswer: "ઍપ ઇન્સ્ટોલ નહીં કરું અને કોડ નહીં કહું. ફોન મૂકીને બેંકના સાચા નંબર પર પોતે ફોન કરીશ.",
    },
    teachBack: {
      question: "તમારા શબ્દોમાં કહો: સ્ક્રીન શેર ઍપ કેમ જોખમી છે, અને કોઈ નાખવાનું કહે તો શું કરશો?",
      rubric: [
        {
          id: "never-install",
          label: "ફોન પર કોઈના કહેવાથી ઍપ ઇન્સ્ટોલ ન કરવી",
          required: true,
          keywords: [["ઇન્સ્ટોલ", "નહીં"], ["ઇન્સ્ટોલ", "ન કર"], ["ઇન્સ્ટોલ", "ના કર"], ["ડાઉનલોડ", "નહીં"], ["ઍપ", "નહીં"], ["એપ", "નહીં"], ["install", "નહીં"], ["install", "nahi"]],
          explainIfMissing: "સૌથી મહત્વની વાત: કોઈ ફોન પર કહે તો ક્યારેય કોઈ ઍપ ઇન્સ્ટોલ ન કરો, ભલે તે બેંક કે કસ્ટમર કેર કહે.",
        },
        {
          id: "they-see",
          label: "સામેવાળો તમારો ફોન અને OTP જોઈ શકે",
          required: true,
          keywords: [["જોઈ શકે"], ["જુએ"], ["ચલાવી શકે"], ["દેખાય"], ["વાંચી શકે"], ["કંટ્રોલ"]],
          explainIfMissing: "આવી ઍપથી સામેવાળો તમારો ફોન જોઈ શકે છે: તમારા OTP, મેસેજ અને બેંકની ઍપ પણ.",
        },
        {
          id: "call-bank",
          label: "ફોન મૂકી બેંકને પોતે ફોન કરવો",
          required: false,
          keywords: [["ફોન મૂક"], ["ફોન કાપ"], ["બેંકને ફોન"]],
          explainIfMissing: "ફોન મૂકી દો અને કાર્ડ કે પાસબુક પરના નંબર પર બેંકને પોતે ફોન કરો.",
        },
      ],
      misconceptions: [
        {
          id: "install-for-help",
          patterns: [["ઇન્સ્ટોલ કરી શકાય"], ["ઇન્સ્ટોલ કરવામાં વાંધો નથી"], ["ઇન્સ્ટોલ કરી દેવી"], ["મદદ માટે ઇન્સ્ટોલ કરવી"]],
          correction: "મદદ માટે પણ ફોન પર કોઈના કહેવાથી ઍપ ઇન્સ્ટોલ ન કરો. સાચી બેંક આવું નથી કહેતી.",
        },
      ],
      examples: {
        good: [
          "આ ઍપથી સામેવાળો મારો ફોન અને OTP જોઈ શકે. કોઈ કહે તો પણ હું ઍપ ઇન્સ્ટોલ નહીં કરું.",
          "સ્ક્રીન શેરમાં મારું બધું દેખાય. ફોન પર કહે તો ઍપ નહીં નાખું, ફોન મૂકી દઈશ.",
        ],
        partial: ["કોઈ ફોન પર કહે તો ઍપ ઇન્સ્ટોલ નહીં કરું."],
        wrong: ["કસ્ટમર કેર કહે તો ઍપ ઇન્સ્ટોલ કરી શકાય.", "મદદ માટે ઇન્સ્ટોલ કરવી પડે."],
      },
    },
    recall: [
      {
        id: "screen-share-recall-install",
        question: "કોઈ ફોન પર 'આ ઍપ ડાઉનલોડ કરો' કહે તો તમે શું કરશો?",
        rubricPointIds: ["never-install"],
        modelAnswer: "હું ઍપ ઇન્સ્ટોલ નહીં કરું અને ફોન મૂકી દઈશ.",
      },
      {
        id: "screen-share-recall-why",
        question: "સ્ક્રીન શેર ઍપ કેમ જોખમી છે?",
        rubricPointIds: ["they-see"],
        modelAnswer: "કારણ કે સામેવાળો મારો ફોન અને OTP જોઈ શકે છે.",
      },
    ],
    safetyNotes: [
      "ફોન પર કોઈના કહેવાથી ક્યારેય ઍપ ઇન્સ્ટોલ ન કરો.",
      "ભૂલથી ઍપ નાખી હોય તો ઇન્ટરનેટ બંધ કરો અને બેંકને તરત ફોન કરો.",
      "પૈસા ગયા હોય તો તરત 1930 પર ફોન કરો અથવા cybercrime.gov.in પર ફરિયાદ કરો.",
    ],
    voiceAnswer: SCREEN_SHARE_VOICE.gu,
    reviewed: false,
    reviewStatus: "draft",
  },
  en: {
    id: "screen-share",
    title: "Screen-sharing apps",
    tagline: "Your phone in someone else's hands",
    definition: "A screen-sharing or remote-access app lets someone far away see, and sometimes control, your phone.",
    simple:
      "Some apps show your phone to a person far away. They can see your OTPs, messages and even your banking app. If a caller says 'download this app and I'll help you', never install it.",
    analogy:
      "Screen sharing is like letting a stranger sit at your window. Everything you type and read, they see. Even when you open your safe.",
    story:
      "Hasmukhbhai found a 'customer care' number on Google. The man said: 'Install this app to get your refund.' Hasmukhbhai remembered his son's advice: no apps because a caller asks. He hung up and called the number on the back of his card.",
    alternatives: [
      "A real bank or customer care will never ask you to share your screen or install a remote app.",
      "While such an app is running, the other person can read every OTP that arrives. Installing it is the same as handing over your OTP.",
    ],
    facts: [
      "A remote app lets the other person see your phone, and sometimes control it.",
      "Banks never ask you to share your screen on a call.",
      "If you installed one by mistake, turn off the internet, remove the app and tell your bank at once.",
    ],
    misunderstandings: [
      { myth: "It's fine to install an app if customer care asks.", truth: "Never install an app because someone on a call asks you to." },
      { myth: "Screen sharing only shows one screen.", truth: "The other person can also see your OTPs and bank details." },
    ],
    scenario: {
      situation: "A caller says: 'Download this app and tell me the code so I can fix your problem.'",
      question: "What will you do?",
      safeAnswer: "I won't install the app or share any code. I'll hang up and call my bank's real number myself.",
    },
    teachBack: {
      question: "In your own words: why are screen-sharing apps dangerous, and what will you do if someone asks you to install one?",
      rubric: [
        {
          id: "never-install",
          label: "Never install an app because a caller asks",
          required: true,
          keywords: [["never", "install"], ["don't", "install"], ["do not", "install"], ["won't", "install"], ["not install"], ["will not", "install"]],
          explainIfMissing: "The most important part: never install any app because someone on a call asks, even if they say they are the bank or customer care.",
        },
        {
          id: "they-see",
          label: "The other person can see your phone and OTPs",
          required: true,
          keywords: [["see"], ["control"], ["watch"], ["read my"], ["view"]],
          explainIfMissing: "These apps let the other person see your phone: your OTPs, messages and banking app too.",
        },
        {
          id: "call-bank",
          label: "Hang up and call the bank yourself",
          required: false,
          keywords: [["hang up"], ["call my bank"], ["call the bank"]],
          explainIfMissing: "Hang up and call your bank yourself on the number from your card or passbook.",
        },
      ],
      misconceptions: [
        {
          id: "install-for-help",
          patterns: [["fine to install"], ["ok to install"], ["okay to install"], ["safe to install"], ["install it if customer care"], ["install it to get help"]],
          correction: "Even for help, never install an app because a caller asks. A real bank won't ask you to.",
        },
      ],
      examples: {
        good: [
          "These apps let the caller see my phone and my OTPs. I will never install one just because someone asks.",
          "With screen sharing they can control my phone. I won't install any app on a call, I'll hang up.",
        ],
        partial: ["I won't install apps when a caller asks."],
        wrong: ["It is fine to install it if customer care asks.", "It's safe to install for help."],
      },
    },
    recall: [
      {
        id: "screen-share-recall-install",
        question: "A caller says 'download this app'. What do you do?",
        rubricPointIds: ["never-install"],
        modelAnswer: "I won't install it, and I'll hang up.",
      },
      {
        id: "screen-share-recall-why",
        question: "Why are screen-sharing apps dangerous?",
        rubricPointIds: ["they-see"],
        modelAnswer: "Because the other person can see my phone and my OTPs.",
      },
    ],
    safetyNotes: [
      "Never install an app because someone on a call asks you to.",
      "If you installed one by mistake, turn off the internet and call your bank at once.",
      "If money is gone, call 1930 at once or report at cybercrime.gov.in.",
    ],
    voiceAnswer: SCREEN_SHARE_VOICE.en,
    reviewed: false,
    reviewStatus: "draft",
  },
};
