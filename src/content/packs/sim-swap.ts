// SIM swap pack. Draft: needs native Gujarati and banking review.
import type { ConceptPack } from "../schema";

export const SIM_SWAP_VOICE = {
  gu: "SIM સ્વેપ એટલે કોઈ છેતરીને તમારા નંબરનું નવું સિમ લઈ લે. પછી તમારા OTP તેને મળે. ફોનમાં અચાનક નેટવર્ક જતું રહે અને લાંબો સમય પાછું ન આવે, તો તરત મોબાઇલ કંપની અને બેંકને ફોન કરો. સિમ કે eSIM નો કોડ ક્યારેય કોઈને ન આપો.",
  en: "A SIM swap is when someone tricks the phone company into giving them a new SIM for your number. Then your OTPs go to them. If your phone suddenly loses network and it doesn't come back, call your mobile operator and your bank right away. Never share a SIM or eSIM code with anyone.",
};

export const simSwapPack: Record<"gu" | "en", ConceptPack> = {
  gu: {
    id: "sim-swap",
    title: "SIM સ્વેપ",
    tagline: "તમારો નંબર, બીજાના ફોનમાં",
    definition: "SIM સ્વેપ એ છેતરપિંડી છે જેમાં કોઈ તમારા મોબાઇલ નંબરનું નવું સિમ મેળવી લે છે, જેથી તમારા OTP અને કૉલ તેને મળે.",
    simple:
      "બેંક OTP તમારા મોબાઇલ નંબર પર મોકલે છે. કોઈ છેતરીને તમારા નંબરનું નવું સિમ લઈ લે, તો OTP તેને મળે. ફોનમાં અચાનક નેટવર્ક જતું રહે અને પાછું ન આવે, તો તરત મોબાઇલ કંપની અને બેંકને ફોન કરો.",
    analogy:
      "SIM સ્વેપ એટલે કોઈ તમારા ઘરના સરનામે આવતી ટપાલ પોતાના ઘરે મંગાવી લે. બેંકના બધા પત્રો, એટલે કે OTP, હવે તેને મળે છે.",
    story:
      "પ્રવીણભાઈને ફોન આવ્યો: '5G સિમ અપગ્રેડ માટે SMS માં આવેલો કોડ કહો.' તેમણે કોડ ન આપ્યો. બીજા દિવસે મિત્રના ફોનમાં નેટવર્ક જતું રહ્યું. પ્રવીણભાઈએ મિત્રને તરત મોબાઇલ કંપની અને બેંકને ફોન કરાવ્યો. સમયસર પગલું લેવાથી ખાતું સલામત રહ્યું.",
    alternatives: [
      "સિમ બદલવા માટે મોબાઇલ કંપનીનો સ્ટોર કે સત્તાવાર ઍપ જ વાપરો. ફોન પર કોઈ 'અપગ્રેડ' માટે કોડ માંગે તો ન આપો.",
      "નેટવર્ક અચાનક જાય અને OTP આવતા બંધ થાય, તો રાહ ન જુઓ. બીજા ફોનથી તરત ઓપરેટર અને બેંકને જાણ કરો.",
    ],
    facts: [
      "SIM સ્વેપ પછી તમારા OTP છેતરનારને મળી શકે છે.",
      "સાચી મોબાઇલ કંપની ફોન પર સિમ કે eSIM નો કોડ નથી માંગતી.",
      "અચાનક લાંબો સમય નેટવર્ક ન આવે, તો તે ચેતવણીની નિશાની હોઈ શકે.",
    ],
    misunderstandings: [
      { myth: "નેટવર્ક જાય તો રાહ જોવી, પોતાની મેળે ચાલુ થશે.", truth: "નેટવર્ક અચાનક લાંબો સમય ન આવે તો તરત ઓપરેટર અને બેંકને ફોન કરો." },
      { myth: "સિમ અપગ્રેડ માટે કોડ આપી શકાય.", truth: "સિમ કે eSIM નો કોડ ક્યારેય કોઈને ફોન પર ન આપો." },
    ],
    scenario: {
      situation: "ફોન પર કોઈ કહે છે: 'તમારું સિમ બંધ થશે, નવા સિમ માટે મેસેજમાં આવેલો કોડ કહો.'",
      question: "તમે શું કરશો?",
      safeAnswer: "કોડ નહીં કહું. ફોન મૂકીને મોબાઇલ કંપનીના સાચા નંબર પર પોતે ફોન કરીશ.",
    },
    teachBack: {
      question: "તમારા શબ્દોમાં કહો: SIM સ્વેપની નિશાની શું છે, અને ત્યારે શું કરશો?",
      rubric: [
        {
          id: "warning-sign",
          label: "અચાનક નેટવર્ક જવું કે OTP બંધ થવા એ ચેતવણી છે",
          required: true,
          keywords: [["નેટવર્ક"], ["સિગ્નલ"], ["otp આવતા બંધ"], ["otp ન આવે"], ["સિમ બંધ"], ["network"]],
          explainIfMissing: "ફોનમાં અચાનક નેટવર્ક જાય અને પાછું ન આવે, કે OTP આવતા બંધ થાય, તો તે SIM સ્વેપની નિશાની હોઈ શકે.",
        },
        {
          id: "call-operator-bank",
          label: "તરત મોબાઇલ કંપની અને બેંકને ફોન કરવો",
          required: true,
          keywords: [["ઓપરેટર"], ["મોબાઇલ કંપની"], ["બેંકને ફોન"], ["બેંકને જાણ"], ["બેંકનો સંપર્ક"], ["operator"]],
          explainIfMissing: "આવું થાય તો રાહ ન જુઓ. બીજા ફોનથી તરત મોબાઇલ કંપની અને બેંકને ફોન કરો.",
        },
        {
          id: "no-sim-codes",
          label: "સિમ કે eSIM નો કોડ ન આપવો",
          required: false,
          keywords: [["કોડ", "નહીં"], ["કોડ", "ન આપ"], ["esim"]],
          explainIfMissing: "સિમ કે eSIM નો કોડ ક્યારેય ફોન પર કોઈને ન આપો.",
        },
      ],
      misconceptions: [
        {
          id: "wait-it-out",
          patterns: [["રાહ જોવી"], ["રાહ જોઈશ"], ["પોતાની મેળે ચાલુ થશે"], ["કંઈ કરવાની જરૂર નથી"]],
          correction: "રાહ ન જુઓ. નેટવર્ક અચાનક જાય તો તરત ઓપરેટર અને બેંકને ફોન કરો, કારણ કે OTP બીજાને મળી શકે છે.",
        },
        {
          id: "share-sim-code",
          patterns: [["કોડ આપી શકાય"], ["કોડ આપી દેવો"], ["કોડ કહી દેવો"]],
          correction: "સિમ કે eSIM નો કોડ ક્યારેય ન આપો. તેનાથી કોઈ તમારો નંબર લઈ શકે છે.",
        },
      ],
      examples: {
        good: [
          "અચાનક નેટવર્ક જતું રહે અને પાછું ન આવે તો તરત મોબાઇલ કંપની અને બેંકને ફોન કરીશ.",
          "OTP આવતા બંધ થાય તો એ ચેતવણી છે. હું તરત ઓપરેટરને અને બેંકને ફોન કરીશ.",
        ],
        partial: ["અચાનક નેટવર્ક જાય તો ધ્યાન રાખવું."],
        wrong: ["નેટવર્ક ગયું હોય તો રાહ જોવી, પોતાની મેળે ચાલુ થશે.", "સિમ અપગ્રેડ માટે કોડ આપી શકાય."],
      },
    },
    recall: [
      {
        id: "sim-recall-sign",
        question: "SIM સ્વેપની એક નિશાની કઈ છે?",
        rubricPointIds: ["warning-sign"],
        modelAnswer: "ફોનમાં અચાનક નેટવર્ક જતું રહે.",
      },
      {
        id: "sim-recall-action",
        question: "ફોનમાં અચાનક નેટવર્ક જાય અને પાછું ન આવે તો તમે શું કરશો?",
        rubricPointIds: ["call-operator-bank"],
        modelAnswer: "તરત મોબાઇલ કંપની અને બેંકને ફોન કરીશ.",
      },
    ],
    safetyNotes: [
      "સિમ કે eSIM નો કોડ ક્યારેય કોઈને ન આપો.",
      "નેટવર્ક અચાનક લાંબો સમય ન આવે તો તરત ઓપરેટર અને બેંકને ફોન કરો.",
      "પૈસા ગયા હોય તો તરત 1930 પર ફોન કરો અથવા cybercrime.gov.in પર ફરિયાદ કરો.",
    ],
    voiceAnswer: SIM_SWAP_VOICE.gu,
    reviewed: false,
    reviewStatus: "draft",
  },
  en: {
    id: "sim-swap",
    title: "SIM swap",
    tagline: "Your number, in someone else's phone",
    definition: "A SIM swap is a fraud where someone gets a new SIM for your mobile number, so your OTPs and calls go to them.",
    simple:
      "Banks send OTPs to your mobile number. If someone tricks the phone company into giving them a new SIM for your number, the OTPs go to them. If your phone suddenly loses network and it doesn't come back, call your mobile operator and your bank right away.",
    analogy:
      "A SIM swap is like someone redirecting the post for your address to their own house. All your bank letters, your OTPs, now go to them.",
    story:
      "Pravinbhai got a call: 'Tell me the code in the SMS for your 5G SIM upgrade.' He didn't share it. The next day his friend's phone lost network. Pravinbhai made his friend call the mobile operator and the bank at once. Acting in time kept the account safe.",
    alternatives: [
      "To change a SIM, use only your operator's store or official app. If a caller asks for a code for an 'upgrade', don't share it.",
      "If the network suddenly goes and OTPs stop coming, don't wait. Use another phone to tell your operator and your bank immediately.",
    ],
    facts: [
      "After a SIM swap, your OTPs can reach the fraudster.",
      "A genuine operator won't ask for a SIM or eSIM code on a call.",
      "Losing network suddenly for a long time can be a warning sign.",
    ],
    misunderstandings: [
      { myth: "If the network goes, just wait; it will fix itself.", truth: "If the network suddenly stays off, call your operator and bank right away." },
      { myth: "It's fine to share the code for a SIM upgrade.", truth: "Never share a SIM or eSIM code with anyone on a call." },
    ],
    scenario: {
      situation: "A caller says: 'Your SIM will be blocked. Tell me the code in the message to get a new SIM.'",
      question: "What will you do?",
      safeAnswer: "I won't share the code. I'll hang up and call my operator's real number myself.",
    },
    teachBack: {
      question: "In your own words: what is a warning sign of a SIM swap, and what will you do?",
      rubric: [
        {
          id: "warning-sign",
          label: "Sudden loss of network or OTPs stopping is a warning",
          required: true,
          keywords: [["network"], ["signal"], ["otps stop"], ["otp stop"], ["no service"], ["sim stops"], ["sim stopped"]],
          explainIfMissing: "If your phone suddenly loses network and it doesn't come back, or OTPs stop arriving, it can be a sign of a SIM swap.",
        },
        {
          id: "call-operator-bank",
          label: "Call the mobile operator and the bank at once",
          required: true,
          keywords: [["operator"], ["mobile company"], ["phone company"], ["call the bank"], ["call my bank"], ["inform the bank"], ["contact the bank"]],
          explainIfMissing: "Don't wait. Use another phone to call your mobile operator and your bank right away.",
        },
        {
          id: "no-sim-codes",
          label: "Never share a SIM or eSIM code",
          required: false,
          keywords: [["code", "never"], ["code", "don't"], ["esim"]],
          explainIfMissing: "Never share a SIM or eSIM code with anyone on a call.",
        },
      ],
      misconceptions: [
        {
          id: "wait-it-out",
          patterns: [["just wait"], ["fix itself"], ["come back on its own"], ["no need to do anything"]],
          correction: "Don't wait. If the network suddenly goes, call your operator and bank right away, because your OTPs may reach someone else.",
        },
        {
          id: "share-sim-code",
          patterns: [["fine to share the code"], ["ok to share the code"], ["give them the code"], ["share the code for"]],
          correction: "Never share a SIM or eSIM code. It can let someone take over your number.",
        },
      ],
      examples: {
        good: [
          "If my network suddenly disappears and doesn't come back, I will call my mobile operator and my bank right away.",
          "OTPs stopping is a warning sign. I'll call the operator and call my bank immediately.",
        ],
        partial: ["If the network suddenly goes, I should be careful."],
        wrong: ["If the network goes, just wait, it will fix itself.", "It's fine to share the code for a SIM upgrade."],
      },
    },
    recall: [
      {
        id: "sim-recall-sign",
        question: "What is one warning sign of a SIM swap?",
        rubricPointIds: ["warning-sign"],
        modelAnswer: "My phone suddenly loses network.",
      },
      {
        id: "sim-recall-action",
        question: "Your phone suddenly loses network and it doesn't come back. What do you do?",
        rubricPointIds: ["call-operator-bank"],
        modelAnswer: "I call my mobile operator and my bank right away.",
      },
    ],
    safetyNotes: [
      "Never share a SIM or eSIM code with anyone.",
      "If the network suddenly stays off for long, call your operator and bank at once.",
      "If money is gone, call 1930 at once or report at cybercrime.gov.in.",
    ],
    voiceAnswer: SIM_SWAP_VOICE.en,
    reviewed: false,
    reviewStatus: "draft",
  },
};
