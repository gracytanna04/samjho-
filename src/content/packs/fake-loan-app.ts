// Fake instant-loan app pack. Draft: needs native Gujarati and banking review.
import type { ConceptPack } from "../schema";

export const FAKE_LOAN_APP_VOICE = {
  gu: "તરત લોન આપતી ઘણી ઍપ ખોટી હોય છે. તે પહેલાં 'પ્રોસેસિંગ ફી' માંગે છે, કે તમારા કોન્ટેક્ટ અને ફોટા જોવાની પરવાનગી માંગે છે. લોન ફક્ત બેંક કે RBI માં નોંધાયેલી સંસ્થા પાસેથી લો, અને લોન પહેલાં કોઈ ફી ન ભરો.",
  en: "Many instant loan apps are fake. They ask for a 'processing fee' first, or for permission to see your contacts and photos. Borrow only from a bank or an RBI-registered lender, and never pay a fee before getting a loan.",
};

export const fakeLoanAppPack: Record<"gu" | "en", ConceptPack> = {
  gu: {
    id: "fake-loan-app",
    title: "ખોટી લોન ઍપ",
    tagline: "તરત લોન, પછી મોટી મુશ્કેલી",
    definition: "ખોટી લોન ઍપ એવી ઍપ છે જે સહેલી લોનની લાલચ આપીને ફી, તમારી માહિતી કે વધુ પૈસા પડાવે છે.",
    simple:
      "કેટલીક ઍપ કહે છે 'પાંચ મિનિટમાં લોન'. પછી તે પહેલાં ફી માંગે છે, અથવા તમારા કોન્ટેક્ટ અને ફોટા જોવાની પરવાનગી માંગે છે. લોન ફક્ત બેંક કે RBI માં નોંધાયેલી સંસ્થા પાસેથી લો. લોન મળ્યા પહેલાં કોઈ ફી ન ભરો.",
    analogy:
      "ખોટી લોન ઍપ મીઠું બોલતા વ્યાજખોર જેવી છે. પહેલાં તે સહેલાઈથી પૈસા આપવાનું કહે છે, પછી ઘરની ચાવી માંગે છે. તમારા કોન્ટેક્ટ અને ફોટા એ તમારા ઘરની ચાવી છે.",
    story:
      "જયેશને ધંધા માટે ₹20,000 જોઈતા હતા. એક ઍપે કહ્યું: 'લોન મંજૂર, પહેલાં ₹2,000 ફી ભરો.' જયેશે બેંક મેનેજરને પૂછ્યું. મેનેજરે કહ્યું કે સાચી લોનમાં ફી લોનની રકમમાંથી કપાય, પહેલાં અજાણી ઍપને મોકલવાની નહીં. જયેશે ઍપ કાઢી નાખી અને બેંકમાં લોનની અરજી કરી.",
    alternatives: [
      "સાચી લોન આપનાર તમારા ફોનના કોન્ટેક્ટ કે ફોટાની પરવાનગી નથી માંગતા. આવી પરવાનગી માંગે તો ઍપ ન વાપરો.",
      "કોઈ લોન ઍપ ધમકી આપે કે તમારા સગાંને ફોન કરે, તો ડરશો નહીં. તેને પૈસા ન મોકલો અને 1930 પર ફરિયાદ કરો.",
    ],
    facts: [
      "લોન પહેલાં 'ફી' કે 'ઇન્સ્યોરન્સ' માટે પૈસા માંગવા એ સામાન્ય છેતરપિંડી છે.",
      "સાચી લોન સંસ્થા RBI માં નોંધાયેલી હોય છે અને તેની સાથે બેંક કે NBFC નું નામ હોય છે.",
      "ખોટી ઍપ તમારા કોન્ટેક્ટ અને ફોટા લઈને પછી ધમકી આપી શકે છે.",
    ],
    misunderstandings: [
      { myth: "લોન મેળવવા પહેલાં ફી ભરવી પડે.", truth: "અજાણી ઍપને લોન પહેલાં ફી ન ભરો. તે છેતરપિંડી હોઈ શકે." },
      { myth: "Play Store પર છે એટલે ઍપ સાચી છે.", truth: "સ્ટોર પર હોવું પૂરતું નથી. બેંક કે RBI માં નોંધાયેલી સંસ્થા છે કે નહીં તે જુઓ." },
    ],
    scenario: {
      situation: "લોન ઍપ કહે છે: 'તમારી લોન મંજૂર છે, પહેલાં ₹1,500 પ્રોસેસિંગ ફી મોકલો.'",
      question: "તમે શું કરશો?",
      safeAnswer: "ફી નહીં ભરું. લોન ફક્ત બેંક કે RBI માં નોંધાયેલી સંસ્થા પાસેથી લઈશ.",
    },
    teachBack: {
      question: "તમારા શબ્દોમાં કહો: ખોટી લોન ઍપ કેવી રીતે ઓળખશો, અને લોન ક્યાંથી લેવી?",
      rubric: [
        {
          id: "no-upfront-fee",
          label: "લોન પહેલાં કોઈ ફી ન ભરવી",
          required: true,
          keywords: [["ફી", "નહીં"], ["ફી", "ન ભર"], ["ફી", "ના ભર"], ["પહેલાં પૈસા", "નહીં"], ["fee", "નહીં"], ["fee", "nahi"]],
          explainIfMissing: "સૌથી મહત્વની વાત: લોન મળ્યા પહેલાં કોઈ અજાણી ઍપને ફી ન ભરો. ફી માંગવી એ છેતરપિંડીની નિશાની છે.",
        },
        {
          id: "check-registered",
          label: "લોન બેંક કે RBI માં નોંધાયેલી સંસ્થા પાસેથી જ લેવી",
          required: true,
          keywords: [["rbi"], ["આરબીઆઈ"], ["બેંક"], ["નોંધાયેલ"], ["રજિસ્ટર"], ["nbfc"]],
          explainIfMissing: "લોન ફક્ત બેંક કે RBI માં નોંધાયેલી સંસ્થા પાસેથી લો. શંકા હોય તો તમારી બેંકની શાખામાં પૂછો.",
        },
        {
          id: "permissions",
          label: "કોન્ટેક્ટ કે ફોટાની પરવાનગી માંગે તો ચેતવું",
          required: false,
          keywords: [["કોન્ટેક્ટ"], ["ફોટા"], ["ગેલેરી"], ["પરવાનગી"], ["પરમિશન"]],
          explainIfMissing: "લોન ઍપ તમારા કોન્ટેક્ટ, ફોટા કે ગેલેરીની પરવાનગી માંગે તો તે ઍપ ન વાપરો.",
        },
      ],
      misconceptions: [
        {
          id: "pay-fee-first",
          patterns: [["ફી ભરવી પડે"], ["પહેલાં ફી ભરો"], ["ફી ભરવાથી લોન મળે"], ["ફી ભરવામાં વાંધો નથી"], ["ફી ભરી દેવી"]],
          correction: "લોન પહેલાં ફી ભરવાની હોય નહીં. અજાણી ઍપને ફી મોકલશો તો પૈસા પાછા નહીં આવે.",
        },
      ],
      examples: {
        good: [
          "લોન પહેલાં હું કોઈ ફી નહીં ભરું. લોન ફક્ત બેંક કે RBI માં નોંધાયેલી સંસ્થા પાસેથી લઈશ.",
          "જે ઍપ પહેલાં ફી માંગે કે કોન્ટેક્ટ માંગે તે ખોટી હોઈ શકે. ફી નહીં આપું, બેંકમાંથી જ લોન લઈશ.",
        ],
        partial: ["લોન માટે પહેલાં કોઈ ફી નહીં ભરું."],
        wrong: ["લોન મેળવવા ફી ભરવી પડે.", "ફી ભરવાથી લોન મળે, એમાં વાંધો નથી."],
      },
    },
    recall: [
      {
        id: "loan-recall-fee",
        question: "લોન ઍપ કહે 'પહેલાં ફી મોકલો, પછી લોન'. તમે શું કરશો?",
        rubricPointIds: ["no-upfront-fee"],
        modelAnswer: "હું ફી નહીં ભરું.",
      },
      {
        id: "loan-recall-where",
        question: "સાચી લોન ક્યાંથી લેવી જોઈએ?",
        rubricPointIds: ["check-registered"],
        modelAnswer: "બેંક કે RBI માં નોંધાયેલી સંસ્થા પાસેથી.",
      },
    ],
    safetyNotes: [
      "લોન પહેલાં કોઈ અજાણી ઍપને ફી ન ભરો.",
      "કોન્ટેક્ટ અને ફોટાની પરવાનગી માંગતી લોન ઍપ ન વાપરો.",
      "ધમકી કે હેરાનગતિ થાય તો 1930 પર ફોન કરો અથવા cybercrime.gov.in પર ફરિયાદ કરો.",
    ],
    voiceAnswer: FAKE_LOAN_APP_VOICE.gu,
    reviewed: false,
    reviewStatus: "draft",
  },
  en: {
    id: "fake-loan-app",
    title: "Fake loan apps",
    tagline: "Instant loan, lasting trouble",
    definition: "A fake loan app tempts you with an easy loan, then takes a fee, your personal data or more money.",
    simple:
      "Some apps promise 'a loan in five minutes'. Then they ask for a fee first, or for permission to see your contacts and photos. Borrow only from a bank or an RBI-registered lender. Never pay a fee before you get the loan.",
    analogy:
      "A fake loan app is like a sweet-talking moneylender. First he offers easy money, then he asks for your house keys. Your contacts and photos are your house keys.",
    story:
      "Jayesh needed ₹20,000 for his shop. An app said: 'Loan approved, pay a ₹2,000 fee first.' Jayesh asked his bank manager. The manager said real loan fees are taken from the loan amount, not sent first to an unknown app. Jayesh deleted the app and applied at his bank.",
    alternatives: [
      "Real lenders don't ask for permission to read your contacts or photos. If an app asks for that, don't use it.",
      "If a loan app threatens you or calls your relatives, don't panic. Don't send it money, and report it on 1930.",
    ],
    facts: [
      "Asking for a 'fee' or 'insurance' payment before the loan is a common scam.",
      "Genuine lenders are registered with the RBI and name the bank or NBFC behind the loan.",
      "Fake apps can take your contacts and photos and use them to threaten you.",
    ],
    misunderstandings: [
      { myth: "You must pay a fee before getting a loan.", truth: "Don't pay an unknown app any fee before the loan. It may be a scam." },
      { myth: "If it's on the Play Store, it must be genuine.", truth: "Being on a store isn't enough. Check that it's a bank or an RBI-registered lender." },
    ],
    scenario: {
      situation: "A loan app says: 'Your loan is approved. Send a ₹1,500 processing fee first.'",
      question: "What will you do?",
      safeAnswer: "I won't pay the fee. I'll borrow only from a bank or an RBI-registered lender.",
    },
    teachBack: {
      question: "In your own words: how do you spot a fake loan app, and where should you borrow from?",
      rubric: [
        {
          id: "no-upfront-fee",
          label: "Never pay a fee before the loan",
          required: true,
          keywords: [["fee", "never"], ["fee", "don't"], ["fee", "do not"], ["fee", "won't"], ["no fee"], ["not pay", "fee"], ["upfront", "never"], ["upfront", "don't"]],
          explainIfMissing: "The most important part: never pay an unknown app a fee before you get the loan. Asking for one is a warning sign.",
        },
        {
          id: "check-registered",
          label: "Borrow only from a bank or RBI-registered lender",
          required: true,
          keywords: [["rbi"], ["registered"], ["bank"], ["nbfc"]],
          explainIfMissing: "Borrow only from a bank or an RBI-registered lender. If unsure, ask at your bank branch.",
        },
        {
          id: "permissions",
          label: "Be wary of apps asking for contacts or photos",
          required: false,
          keywords: [["contacts"], ["photos"], ["gallery"], ["permission"]],
          explainIfMissing: "If a loan app asks for your contacts, photos or gallery, don't use it.",
        },
      ],
      misconceptions: [
        {
          id: "pay-fee-first",
          patterns: [["pay the fee first"], ["must pay a fee"], ["have to pay a fee"], ["have to pay a processing fee"], ["fee to get the loan"], ["fine to pay the fee"]],
          correction: "You shouldn't have to pay a fee before a loan. Money sent to an unknown app won't come back.",
        },
      ],
      examples: {
        good: [
          "I will never pay a fee before the loan. I'll borrow only from a bank or an RBI-registered lender.",
          "An app that wants a fee first or my contacts may be fake. I won't pay any fee; I'll go to my bank.",
        ],
        partial: ["I won't pay any fee before getting a loan."],
        wrong: ["You must pay a fee first, then the money comes.", "You have to pay a processing fee to get the loan."],
      },
    },
    recall: [
      {
        id: "loan-recall-fee",
        question: "A loan app says 'send the fee first, then you get the loan'. What do you do?",
        rubricPointIds: ["no-upfront-fee"],
        modelAnswer: "I won't pay the fee.",
      },
      {
        id: "loan-recall-where",
        question: "Where should you take a genuine loan from?",
        rubricPointIds: ["check-registered"],
        modelAnswer: "From a bank or an RBI-registered lender.",
      },
    ],
    safetyNotes: [
      "Never pay an unknown app a fee before the loan.",
      "Don't use loan apps that ask for your contacts and photos.",
      "If you are threatened or harassed, call 1930 or report at cybercrime.gov.in.",
    ],
    voiceAnswer: FAKE_LOAN_APP_VOICE.en,
    reviewed: false,
    reviewStatus: "draft",
  },
};
