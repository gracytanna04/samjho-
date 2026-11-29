// Fake KYC link pack. Draft: needs native Gujarati and banking review.
import type { ConceptPack } from "../schema";

export const FAKE_KYC_LINK_VOICE = {
  gu: "SMS કે WhatsApp પર 'તમારું KYC પૂરું થયું છે, લિંક પર ક્લિક કરો નહીં તો ખાતું બંધ થશે' એવો મેસેજ આવે, તો લિંક ન ખોલો. સાચું KYC બેંકની શાખામાં કે બેંકની સત્તાવાર ઍપમાં જ થાય છે. શંકા હોય તો બેંકને પોતે ફોન કરો.",
  en: "If an SMS or WhatsApp message says 'your KYC has expired, click this link or your account will be blocked', don't open the link. Real KYC is done only at your bank branch or in the bank's official app. If in doubt, call your bank yourself.",
};

export const fakeKycLinkPack: Record<"gu" | "en", ConceptPack> = {
  gu: {
    id: "fake-kyc-link",
    title: "ખોટી KYC લિંક",
    tagline: "ડરાવતો મેસેજ, ખોટી લિંક",
    definition: "ખોટી KYC લિંક એ SMS કે WhatsApp પર આવતી લિંક છે, જે KYC ના બહાને તમારી માહિતી કે પૈસા ચોરે છે.",
    simple:
      "છેતરનારા મેસેજ મોકલે છે: 'તમારું KYC પૂરું થયું છે, આજે લિંક પર અપડેટ કરો નહીં તો ખાતું બંધ થશે.' લિંક ખોલીને વિગત નાખો તો તે તેમને મળી જાય છે. આવી લિંક ન ખોલો. સાચું KYC બેંકની શાખામાં કે સત્તાવાર ઍપમાં જ થાય છે.",
    analogy:
      "ખોટી KYC લિંક ખોટા દરવાજા જેવી છે, જેના પર બેંકનું બોર્ડ લગાડ્યું હોય. અંદર જાઓ તો બેંક નહીં, ચોર બેઠા હોય છે. સાચી બેંકનો દરવાજો તમે જાણો છો: શાખા કે સત્તાવાર ઍપ.",
    story:
      "ઉષાબેનને WhatsApp આવ્યો: 'પ્રિય ગ્રાહક, તમારું KYC બાકી છે. 24 કલાકમાં આ લિંક પર અપડેટ કરો.' લિંક બેંક જેવી જ દેખાતી હતી. ઉષાબેને લિંક ન ખોલી. બીજા દિવસે બેંકની શાખામાં ગયાં. ત્યાં કહ્યું કે તેમનું KYC તો પૂરું જ છે અને એ મેસેજ ખોટો હતો.",
    alternatives: [
      "બેંક KYC માટે WhatsApp પર લિંક મોકલીને ધમકી નથી આપતી. 'આજે જ નહીં તો ખાતું બંધ' એ ડરાવવાની યુક્તિ છે.",
      "KYC ખરેખર બાકી હોય કે નહીં તે જાણવા બેંકની શાખામાં જાઓ કે બેંકની સત્તાવાર ઍપ ખોલો. મેસેજની લિંક ક્યારેય નહીં.",
    ],
    facts: [
      "સાચું KYC બેંકની શાખામાં કે સત્તાવાર ઍપ અને વેબસાઇટ પર થાય છે.",
      "ખોટી લિંક બેંકની વેબસાઇટ જેવી દેખાઈ શકે છે.",
      "લિંક પર OTP, PIN કે કાર્ડની વિગત ક્યારેય ન નાખો.",
    ],
    misunderstandings: [
      { myth: "મેસેજની લિંક પરથી KYC કરી શકાય.", truth: "મેસેજની લિંક ખોટી હોઈ શકે. KYC શાખામાં કે સત્તાવાર ઍપમાં જ કરો." },
      { myth: "લિંક બેંક જેવી દેખાય તો સાચી જ હોય.", truth: "છેતરનારા બેંક જેવી જ દેખાતી લિંક બનાવે છે." },
    ],
    scenario: {
      situation: "SMS આવે છે: 'તમારું KYC પૂરું થયું છે. આજે નીચેની લિંક પર અપડેટ નહીં કરો તો ખાતું બંધ થશે.'",
      question: "તમે શું કરશો?",
      safeAnswer: "લિંક નહીં ખોલું. બેંકની શાખામાં જઈને કે સત્તાવાર ઍપમાં KYC તપાસીશ.",
    },
    teachBack: {
      question: "તમારા શબ્દોમાં કહો: KYC ના નામે લિંક આવે તો શું કરશો, અને સાચું KYC ક્યાં થાય?",
      rubric: [
        {
          id: "no-links",
          label: "KYC ના નામે આવેલી લિંક ન ખોલવી",
          required: true,
          keywords: [["લિંક", "નહીં"], ["લિંક", "ન ખોલ"], ["લિંક", "ના ખોલ"], ["લિંક", "ન દબાવ"], ["લિંક", "ક્લિક ન"], ["link", "નહીં"], ["link", "nahi"]],
          explainIfMissing: "સૌથી મહત્વની વાત: KYC ના નામે SMS કે WhatsApp પર આવેલી લિંક ક્યારેય ન ખોલો.",
        },
        {
          id: "official-kyc",
          label: "સાચું KYC શાખામાં કે સત્તાવાર ઍપમાં થાય",
          required: true,
          keywords: [["શાખા"], ["બ્રાન્ચ"], ["સત્તાવાર"], ["બેંકમાં જઈ"], ["ઓફિશિયલ"], ["official"]],
          explainIfMissing: "સાચું KYC બેંકની શાખામાં કે બેંકની સત્તાવાર ઍપમાં જ થાય છે.",
        },
        {
          id: "urgency-trick",
          label: "'આજે જ નહીં તો ખાતું બંધ' એ ડરાવવાની યુક્તિ",
          required: false,
          keywords: [["ડરાવ"], ["ધમકી"], ["ઉતાવળ"]],
          explainIfMissing: "'આજે જ કરો નહીં તો ખાતું બંધ' એવું ડરાવીને ઉતાવળ કરાવવી એ છેતરનારની યુક્તિ છે.",
        },
      ],
      misconceptions: [
        {
          id: "click-to-update",
          patterns: [["લિંક પરથી kyc કરી શકાય"], ["લિંક ખોલીને kyc"], ["લિંક પર ક્લિક કરવી"], ["લિંકથી kyc થાય"], ["લિંક સાચી જ હોય"]],
          correction: "મેસેજની લિંક પરથી KYC ન કરો. તે ખોટી હોઈ શકે. શાખા કે સત્તાવાર ઍપ જ વાપરો.",
        },
      ],
      examples: {
        good: [
          "KYC ના નામે આવેલી લિંક ક્યારેય નહીં ખોલું. KYC ફક્ત બેંકની શાખા કે સત્તાવાર ઍપથી કરાવીશ.",
          "મેસેજની લિંક ન ખોલવી. KYC માટે હું બેંકમાં જઈને પૂછીશ, એ ડરાવવાની યુક્તિ હોઈ શકે.",
        ],
        partial: ["હું KYC ની લિંક નહીં ખોલું."],
        wrong: ["લિંક પરથી KYC કરી શકાય.", "બેંક જેવી દેખાય તો લિંક સાચી જ હોય."],
      },
    },
    recall: [
      {
        id: "kyc-link-recall-link",
        question: "WhatsApp પર 'KYC અપડેટ કરો' એવી લિંક આવે તો તમે શું કરશો?",
        rubricPointIds: ["no-links"],
        modelAnswer: "હું લિંક નહીં ખોલું.",
      },
      {
        id: "kyc-link-recall-where",
        question: "સાચું KYC ક્યાં થાય છે?",
        rubricPointIds: ["official-kyc"],
        modelAnswer: "બેંકની શાખામાં કે સત્તાવાર ઍપમાં.",
      },
    ],
    safetyNotes: [
      "KYC ના નામે આવેલી લિંક ક્યારેય ન ખોલો.",
      "KYC ફક્ત બેંકની શાખા કે સત્તાવાર ઍપથી કરો.",
      "લિંક પર વિગત નાખી દીધી હોય તો તરત બેંકને અને 1930 પર ફોન કરો.",
    ],
    voiceAnswer: FAKE_KYC_LINK_VOICE.gu,
    reviewed: false,
    reviewStatus: "draft",
  },
  en: {
    id: "fake-kyc-link",
    title: "Fake KYC links",
    tagline: "A scary message, a fake link",
    definition: "A fake KYC link is a link sent by SMS or WhatsApp that uses KYC as an excuse to steal your details or money.",
    simple:
      "Fraudsters send messages like: 'Your KYC has expired. Update it today at this link or your account will be blocked.' If you open the link and enter details, they get them. Don't open such links. Real KYC is done only at your bank branch or in the official app.",
    analogy:
      "A fake KYC link is like a fake door with a bank's signboard on it. Walk in and you find thieves, not the bank. You already know the real bank's door: the branch or the official app.",
    story:
      "Ushaben got a WhatsApp message: 'Dear customer, your KYC is pending. Update within 24 hours at this link.' The link looked just like the bank's. Ushaben didn't open it. The next day she went to her branch. They said her KYC was already complete and the message was fake.",
    alternatives: [
      "Banks don't threaten you with KYC links on WhatsApp. 'Do it today or your account closes' is a fear trick.",
      "To check whether your KYC is really pending, go to your branch or open the bank's official app. Never the link in a message.",
    ],
    facts: [
      "Real KYC happens at a bank branch or through the official app or website.",
      "Fake links can look exactly like a bank's website.",
      "Never enter an OTP, PIN or card details on a link from a message.",
    ],
    misunderstandings: [
      { myth: "You can do KYC through the link in the message.", truth: "Links in messages can be fake. Do KYC only at the branch or in the official app." },
      { myth: "If the link looks like the bank's, it must be real.", truth: "Fraudsters make links that look exactly like the bank's." },
    ],
    scenario: {
      situation: "An SMS says: 'Your KYC has expired. Update today at the link below or your account will be blocked.'",
      question: "What will you do?",
      safeAnswer: "I won't open the link. I'll check my KYC at the branch or in the official app.",
    },
    teachBack: {
      question: "In your own words: what will you do if a KYC link arrives, and where is real KYC done?",
      rubric: [
        {
          id: "no-links",
          label: "Don't open links sent in the name of KYC",
          required: true,
          keywords: [["link", "never"], ["link", "don't"], ["link", "do not"], ["link", "won't"], ["not click"], ["not open"]],
          explainIfMissing: "The most important part: never open a KYC link that comes by SMS or WhatsApp.",
        },
        {
          id: "official-kyc",
          label: "Real KYC is done at the branch or in the official app",
          required: true,
          keywords: [["branch"], ["official"], ["go to the bank"], ["visit the bank"]],
          explainIfMissing: "Real KYC is done only at your bank branch or in the bank's official app.",
        },
        {
          id: "urgency-trick",
          label: "'Today or your account closes' is a fear trick",
          required: false,
          keywords: [["fear"], ["scare"], ["threat"], ["hurry"], ["urgent"]],
          explainIfMissing: "Scaring you into hurrying, like 'do it today or your account closes', is a fraudster's trick.",
        },
      ],
      misconceptions: [
        {
          id: "click-to-update",
          patterns: [["update kyc through the link"], ["kyc through the link"], ["click the link to update"], ["the link is fine"], ["link must be real"]],
          correction: "Don't do KYC through a link in a message; it may be fake. Use the branch or the official app.",
        },
      ],
      examples: {
        good: [
          "I will never open a KYC link from a message. I'll do KYC only at my branch or in the official app.",
          "I won't click a link like that; it's a fear trick. I'll go to the bank and ask.",
        ],
        partial: ["I won't open the KYC link."],
        wrong: ["You can update KYC through the link.", "If it looks like the bank, the link must be real."],
      },
    },
    recall: [
      {
        id: "kyc-link-recall-link",
        question: "A WhatsApp message says 'update your KYC' with a link. What do you do?",
        rubricPointIds: ["no-links"],
        modelAnswer: "I won't open the link.",
      },
      {
        id: "kyc-link-recall-where",
        question: "Where is real KYC done?",
        rubricPointIds: ["official-kyc"],
        modelAnswer: "At my bank branch or in the official app.",
      },
    ],
    safetyNotes: [
      "Never open a link sent in the name of KYC.",
      "Do KYC only at your branch or in the official app.",
      "If you entered details on a link, call your bank and 1930 at once.",
    ],
    voiceAnswer: FAKE_KYC_LINK_VOICE.en,
    reviewed: false,
    reviewStatus: "draft",
  },
};
