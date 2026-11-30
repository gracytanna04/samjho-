// KYC content pack. Draft: needs native Gujarati and banking review.
// Important: KYC itself is legitimate. Only the channel decides if it's safe.
import type { ConceptPack } from "../schema";

export const kycPack: Record<"gu" | "en", ConceptPack> = {
  gu: {
    id: "kyc",
    title: "KYC",
    tagline: "બેંક તમારી ઓળખ ચકાસે",
    definition:
      "KYC એટલે 'Know Your Customer', એટલે કે 'તમારા ગ્રાહકને ઓળખો'. બેંક કાયદા મુજબ તમારી ઓળખ અને સરનામું ચકાસે તે સાચી પ્રક્રિયા છે.",
    simple:
      "બેંકને ખાતરી કરવી પડે છે કે ખાતું ખરેખર તમારું છે. એટલે તે આધાર, PAN જેવા દસ્તાવેજ માંગે છે. આ સાચી પ્રક્રિયા છે, પણ તે ફક્ત બેંકની શાખા, બેંકની સત્તાવાર ઍપ કે વેબસાઇટ દ્વારા કરો.",
    analogy:
      "KYC રેશન કાર્ડ બનાવતી વખતે ઓળખ બતાવવા જેવું છે. તમે સરકારી ઑફિસમાં જઈને દસ્તાવેજ આપો છો. રસ્તે કોઈ અજાણ્યો માણસ 'હું રેશન કાર્ડ બનાવી આપું' કહે, તો તમે તેને દસ્તાવેજ નથી આપતા.",
    story:
      "હંસાબેનને મેસેજ આવ્યો: 'તમારું KYC બાકી છે, આ લિંક પર ક્લિક કરો નહીં તો ખાતું બંધ થશે.' તેમના પૌત્રએ કહ્યું, 'બા, KYC સાચું હોઈ શકે, પણ લિંક ખોટી હોઈ શકે.' તેઓ બંને બેંકની શાખામાં ગયા. ત્યાં ખબર પડી કે KYC ખરેખર બાકી હતું, અને તે શાખામાં જ સલામત રીતે પૂરું થયું.",
    alternatives: [
      "KYC સાચું છે, લિંક શંકાસ્પદ છે. વિચારો: 'હું બેંક પાસે જાઉં છું, કે કોઈ મારી પાસે આવે છે?' તમે પોતે બેંક પાસે જાઓ તો સલામત.",
      "બેંક KYC માટે દસ્તાવેજ માંગે, પણ ક્યારેય OTP, PIN કે પાસવર્ડ નથી માંગતી. KYCના નામે OTP માંગે તો તે છેતરપિંડી છે.",
    ],
    facts: [
      "KYC કાયદાથી જરૂરી છે અને સમયાંતરે ફરી કરવું પડી શકે છે.",
      "KYC શાખામાં, બેંકની સત્તાવાર ઍપમાં કે વેબસાઇટ પર થાય છે.",
      "KYC માટે ક્યારેય OTP, UPI PIN કે પાસવર્ડ આપવાની જરૂર નથી.",
    ],
    misunderstandings: [
      { myth: "KYC માટેની દરેક વાત છેતરપિંડી છે.", truth: "KYC સાચી પ્રક્રિયા છે. ફક્ત અજાણી લિંક કે ફોનથી તે ન કરો." },
      { myth: "મેસેજમાં આવેલી લિંકથી KYC કરી શકાય.", truth: "લિંક ખોટી વેબસાઇટ પર લઈ જઈ શકે. બેંકની ઍપ કે શાખા જ વાપરો." },
    ],
    scenario: {
      situation: "મેસેજ આવે છે: 'આજે KYC અપડેટ કરો, નહીં તો ખાતું બંધ. લિંક: bit.ly/...'",
      question: "તમે શું કરશો?",
      safeAnswer: "લિંક પર ક્લિક નહીં કરું. બેંકની શાખામાં કે સત્તાવાર ઍપમાં જઈને જોઈશ કે KYC બાકી છે કે નહીં.",
    },
    teachBack: {
      question: "તમારા શબ્દોમાં કહો: KYC શું છે અને તે સલામત રીતે કેવી રીતે કરવું?",
      rubric: [
        {
          id: "legitimate",
          label: "KYC ઓળખ ચકાસવાની સાચી પ્રક્રિયા છે",
          required: true,
          keywords: [["સાચી"], ["સાચું"], ["ઓળખ"], ["જરૂરી"], ["દસ્તાવેજ"], ["આધાર"], ["olakh"], ["pehchan"], ["identity"]],
          explainIfMissing:
            "KYC પોતે ખરાબ નથી. જેમ શાળામાં દાખલા વખતે જન્મનો દાખલો જોઈએ, તેમ બેંકને પણ તમારી ઓળખ જોઈએ.",
        },
        {
          id: "official-channel",
          label: "ફક્ત શાખા, સત્તાવાર ઍપ કે વેબસાઇટ દ્વારા",
          required: true,
          keywords: [["શાખા"], ["બ્રાન્ચ"], ["branch"], ["સત્તાવાર"], ["બેંકની ઍપ"], ["બેંકની એપ"], ["વેબસાઇટ"], ["official"], ["બેંકમાં જઈ"], ["બેંકમાં જા"]],
          explainIfMissing:
            "KYC માટે તમે પોતે બેંક પાસે જાઓ: શાખામાં, અથવા પહેલેથી ફોનમાં રહેલી બેંકની ઍપમાં. કોઈ તમારી પાસે આવે તો સાવધાન.",
        },
        {
          id: "link-warning",
          label: "મેસેજ કે ફોનમાં આવેલી લિંકથી નહીં",
          required: false,
          keywords: [["લિંક", "નહીં"], ["લિંક", "ક્યારેય"], ["લિંક", "ખોટી"], ["લિંક", "છેતર"], ["લિંક", "સાવધ"], ["લિંક", "ન કર"], ["link", "nahi"]],
          explainIfMissing: "મેસેજમાં આવેલી લિંક નકલી દુકાનના બોર્ડ જેવી હોઈ શકે. દેખાય બેંક જેવી, પણ અંદર ચોર હોય.",
        },
      ],
      misconceptions: [
        {
          id: "all-kyc-fraud",
          patterns: [["બધા kyc", "છેતર"], ["બધાં kyc", "ખોટા"], ["kyc હંમેશા", "છેતર"], ["kyc એટલે છેતરપિંડી"], ["kyc ખોટું જ"], ["kyc છેતરપિંડી છે"]],
          correction: "KYC સાચી પ્રક્રિયા છે. ફક્ત તે ક્યાંથી કરો છો તે મહત્વનું છે.",
        },
        {
          id: "link-is-fine",
          patterns: [["લિંક પર ક્લિક કરી શકાય"], ["લિંકથી kyc કરી શકાય"], ["લિંક સલામત"], ["kyc માટે otp આપ"]],
          correction: "મેસેજની લિંકથી KYC ન કરો અને KYC માટે ક્યારેય OTP ન આપો.",
        },
      ],
      examples: {
        good: [
          "KYC એ બેંક મારી ઓળખ ચકાસે તે સાચી પ્રક્રિયા છે. તે ફક્ત બેંકની શાખા કે સત્તાવાર ઍપમાં કરવી, મેસેજની લિંકથી નહીં.",
          "બેંકને મારા આધાર જેવા દસ્તાવેજ જોઈએ, એ જરૂરી છે. હું બ્રાન્ચમાં જઈને KYC કરીશ.",
        ],
        partial: ["KYC એટલે બેંક મારી ઓળખ તપાસે."],
        wrong: ["KYC એટલે છેતરપિંડી, ક્યારેય ન કરવું.", "મેસેજમાં આવેલી લિંક પર ક્લિક કરી શકાય."],
      },
    },
    recall: [
      {
        id: "kyc-recall-where",
        question: "KYC સલામત રીતે ક્યાં કરવું જોઈએ?",
        rubricPointIds: ["official-channel"],
        modelAnswer: "બેંકની શાખામાં કે બેંકની સત્તાવાર ઍપમાં.",
      },
      {
        id: "kyc-recall-what",
        question: "બેંક KYC શા માટે કરે છે?",
        rubricPointIds: ["legitimate"],
        modelAnswer: "મારી ઓળખ ચકાસવા માટે. આ જરૂરી પ્રક્રિયા છે.",
      },
    ],
    safetyNotes: [
      "KYCના નામે OTP, PIN કે પાસવર્ડ ક્યારેય ન આપો.",
      "અજાણી લિંક પર ક્લિક ન કરો અને કોઈના કહેવાથી 'સ્ક્રીન શેર' ઍપ ન નાખો.",
      "શંકા હોય તો પાસબુક કે કાર્ડ પરના નંબર પર બેંકને પોતે ફોન કરો.",
    ],
    voiceAnswer:
      "KYC એટલે તમારા ગ્રાહકને ઓળખો. બેંક તમારી ઓળખની ખાતરી કરવા માટે આ સાચી પ્રક્રિયા કરે છે. તે ફક્ત બેંકની શાખા, સત્તાવાર ઍપ કે વેબસાઇટ દ્વારા જ કરો, કોઈએ મોકલેલી લિંકથી નહીં.",
    lastChecked: null,
    reviewed: false,
    reviewStatus: "draft",
  },
  en: {
    id: "kyc",
    title: "KYC",
    tagline: "Your bank confirming who you are",
    definition:
      "KYC means Know Your Customer: a legal, genuine process where your bank checks your identity and address.",
    simple:
      "Your bank must be sure the account really belongs to you, so it asks for documents like Aadhaar or PAN. This is genuine, but do it only at your bank's branch, its official app or its website.",
    analogy:
      "KYC is like showing ID to get a ration card. You go to the government office and hand over documents. If a stranger on the road says, 'I'll make your ration card,' you don't give him your papers.",
    story:
      "Hansaben got a message: 'Your KYC is pending. Click this link or your account will be closed.' Her grandson said, 'Ba, KYC can be real, but the link may be fake.' They went to the branch together. Her KYC really was due, and it was completed safely right there.",
    alternatives: [
      "KYC is real; the link is the problem. Ask yourself: 'Am I going to the bank, or is someone coming to me?' Going to the bank yourself is safe.",
      "Banks ask for documents for KYC, but never for an OTP, PIN or password. Anyone asking for an OTP 'for KYC' is a fraudster.",
    ],
    facts: [
      "KYC is required by law and may need to be redone from time to time.",
      "KYC is done at the branch, in the bank's official app or on its website.",
      "KYC never requires your OTP, UPI PIN or password.",
    ],
    misunderstandings: [
      { myth: "Every KYC request is a scam.", truth: "KYC is a genuine process. Just don't do it through unknown links or calls." },
      { myth: "It's safe to update KYC through a link in a message.", truth: "Links can lead to fake sites. Use the bank's app or branch." },
    ],
    scenario: {
      situation: "A message says: 'Update KYC today or your account will be closed. Link: bit.ly/...'",
      question: "What will you do?",
      safeAnswer: "I won't click the link. I'll check in my bank's official app or at the branch whether my KYC is due.",
    },
    teachBack: {
      question: "In your own words: what is KYC, and how do you do it safely?",
      rubric: [
        {
          id: "legitimate",
          label: "KYC is a genuine identity check",
          required: true,
          keywords: [["real"], ["genuine"], ["legitimate"], ["identity"], ["know your customer"], ["required"], ["documents"], ["aadhaar"]],
          explainIfMissing:
            "KYC itself isn't bad. Just as a school needs a birth certificate for admission, a bank needs proof of who you are.",
        },
        {
          id: "official-channel",
          label: "Only through the branch, official app or website",
          required: true,
          keywords: [["branch"], ["official app"], ["official website"], ["bank's app"], ["bank app"], ["bank's website"], ["official"]],
          explainIfMissing:
            "For KYC, you go to the bank: the branch, or the bank app already on your phone. If someone comes to you, be careful.",
        },
        {
          id: "link-warning",
          label: "Not through links in messages or calls",
          required: false,
          keywords: [["link", "not"], ["link", "never"], ["link", "don't"], ["link", "fake"], ["link", "scam"], ["link", "careful"], ["link", "avoid"]],
          explainIfMissing: "A link in a message can be like a fake shop sign: it looks like the bank, but a thief is inside.",
        },
      ],
      misconceptions: [
        {
          id: "all-kyc-fraud",
          patterns: [["all kyc", "fraud"], ["every kyc", "fraud"], ["kyc is always", "fraud"], ["kyc is a scam"], ["kyc is fake"], ["kyc is fraud"]],
          correction: "KYC is a genuine process. What matters is where you do it.",
        },
        {
          id: "link-is-fine",
          patterns: [["safe to click"], ["can click the link"], ["ok to click"], ["okay to click"], ["fine to click"], ["give otp for kyc"]],
          correction: "Don't do KYC through links in messages, and never give an OTP for KYC.",
        },
      ],
      examples: {
        good: [
          "KYC is a genuine process where the bank checks my identity. I should do it only at the branch or in the official app, not through a link in a message.",
          "The bank needs my documents, that is required. I will go to my branch for KYC.",
        ],
        partial: ["KYC is when the bank checks my identity."],
        wrong: ["KYC is a scam, never do it.", "It is safe to click the KYC link in the message."],
      },
    },
    recall: [
      {
        id: "kyc-recall-where",
        question: "Where should you do your KYC safely?",
        rubricPointIds: ["official-channel"],
        modelAnswer: "At my bank's branch or in the bank's official app.",
      },
      {
        id: "kyc-recall-what",
        question: "Why does a bank do KYC?",
        rubricPointIds: ["legitimate"],
        modelAnswer: "To confirm my identity. It is a required, genuine process.",
      },
    ],
    safetyNotes: [
      "Never give an OTP, PIN or password for KYC.",
      "Don't click unknown links, and don't install screen-sharing apps because someone asked.",
      "If unsure, call your bank yourself using the number on your passbook or card.",
    ],
    voiceAnswer:
      "KYC means Know Your Customer. It is a genuine process banks use to confirm your identity. Do it only through your bank's branch, official app or website, not through a link someone sends you.",
    lastChecked: null,
    reviewed: false,
    reviewStatus: "draft",
  },
};
