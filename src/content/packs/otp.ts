// OTP content pack. Draft: needs native Gujarati and banking review.
import type { ConceptPack } from "../schema";

// Audit Task 4: no single-word alternatives (a lone "ક્યારેય" / "never" is not the idea).
const NEVER_SHARE_GU = [
  ["ક્યારેય", "ન"], ["ક્યારેય", "નહીં"], ["ક્યારેય", "નહિ"], ["ન આપ"], ["નહીં આપ"], ["નહિ આપ"], ["આપવો નહીં"], ["આપવું નહીં"], ["આપશો નહીં"],
  ["ન કહ"], ["નહીં કહ"], ["કહેવો નહીં"], ["ન બતાવ"], ["ગુપ્ત રાખ"], ["ગુપ્ત છે"], ["કોઈને ન"], ["કોઈને નહીં"],
  ["koi ne na"], ["na apvo"], ["nahi apvo"], ["share na"], ["share nahi"], ["kisi ko nahi"],
];

const NEVER_SHARE_EN = [
  ["never", "share"], ["don't", "share"], ["do not", "share"], ["never", "tell"], ["don't", "tell"],
  ["do not", "tell"], ["never", "give"], ["don't", "give"], ["do not", "give"], ["keep", "secret"],
  ["must not", "share"], ["should not", "share"], ["won't", "share"], ["won't", "tell"], ["won't", "give"],
  ["keep", "to myself"], ["keep it private"], ["hide it"], ["never", "say"], ["not", "tell anyone"], ["tell no one"],
  ["share with no one"], ["only i should know"], ["for my eyes only"], ["not", "share", "anyone"],
];

export const otpPack: Record<"gu" | "en", ConceptPack> = {
  gu: {
    id: "otp",
    title: "OTP (ઓટીપી)",
    tagline: "એક વખતનો ગુપ્ત કોડ",
    definition:
      "OTP એટલે વન ટાઇમ પાસવર્ડ: થોડી મિનિટ માટે ચાલતો એક વખત વાપરવાનો કોડ, જે તમે પોતે કરેલા કામની ખાતરી કરે છે.",
    simple:
      "જ્યારે તમે પોતે પેમેન્ટ કરો, લૉગિન કરો કે ખાતાની વિગત બદલો, ત્યારે બેંક તમારા ફોન પર એક કોડ મોકલે છે. આ કોડ કહે છે કે 'હા, આ કામ હું જ કરું છું.' મેસેજ વાંચો કે કોડ કયા કામ માટે છે, અને તે કોડ ક્યારેય કોઈને ન આપો.",
    analogy:
      "OTP ઘરના તાળાની એક દિવસની ચાવી જેવો છે. ચાવી તમારા હાથમાં હોય ત્યાં સુધી ઘર સલામત છે. પણ જો તમે કોઈ અજાણ્યાને ચાવી આપી દો, તો તે તમારા ઘરમાં જઈ શકે છે, ભલે તે પોતાને ચોકીદાર કહે.",
    story:
      "કાંતાબેનને ફોન આવ્યો: 'હું બેંકમાંથી બોલું છું, તમારા ફોન પર આવેલો OTP કહો, નહીં તો કાર્ડ બંધ થશે.' કાંતાબેને મેસેજ વાંચ્યો. તેમાં લખ્યું હતું કે આ OTP ₹20,000ના પેમેન્ટ માટે છે. તેમણે ફોન કાપી નાખ્યો અને પાસબુક પરના નંબર પર બેંકને ફોન કર્યો. તેમના પૈસા સલામત રહ્યા.",
    alternatives: [
      "OTP તમારી સહી જેવો છે. તમારી સહી બીજું કોઈ કરે તો ચેક પાસ થઈ જાય. એટલે OTP બીજાને આપવો એટલે તમારી સહી બીજાના હાથમાં આપવી.",
      "બેંક OTP તમને પૂછવા માટે નહીં, તમે ખાતરી આપો તે માટે મોકલે છે. બેંકનો સાચો કર્મચારી ક્યારેય ફોન કરીને OTP નથી માંગતો.",
    ],
    facts: [
      "OTP થોડી મિનિટમાં જ ખતમ થઈ જાય છે અને એક જ વાર વપરાય છે.",
      "OTP શેના માટે છે તે મેસેજમાં લખેલું હોય છે: લૉગિન, પેમેન્ટ કે વિગત બદલવા માટે.",
      "બેંક, પોલીસ કે કસ્ટમર કેર ક્યારેય ફોન પર OTP નથી માંગતા.",
    ],
    misunderstandings: [
      { myth: "બેંકનો માણસ માંગે તો OTP આપી શકાય.", truth: "બેંક ક્યારેય OTP નથી માંગતી. માંગે તે છેતરપિંડી હોઈ શકે." },
      { myth: "OTP આપવાથી પૈસા મળે છે.", truth: "OTP સામાન્ય રીતે પૈસા મોકલવા કે ખાતામાં પ્રવેશ માટે હોય છે, મેળવવા માટે નહીં." },
    ],
    scenario: {
      situation: "કોઈ ફોન કરીને કહે છે: 'તમને ઇનામ લાગ્યું છે, ફોન પર આવેલો OTP કહો.'",
      question: "તમે શું કરશો?",
      safeAnswer: "OTP ક્યારેય નહીં કહું. મેસેજ વાંચીશ, ફોન કાપીશ અને જરૂર લાગે તો બેંકના સાચા નંબર પર પોતે ફોન કરીશ.",
    },
    teachBack: {
      question: "તમારા શબ્દોમાં કહો: OTP શું છે અને તેનું શું કરવું જોઈએ?",
      rubric: [
        {
          id: "never-share",
          label: "OTP ક્યારેય કોઈને ન આપવો",
          required: true,
          keywords: NEVER_SHARE_GU,
          explainIfMissing:
            "સૌથી મહત્વની વાત: OTP ફક્ત તમારી આંખો માટે છે. કોઈ પણ, ભલે બેંક, પોલીસ કે સગાં હોવાનું કહે, તેને OTP ન કહો.",
        },
        {
          id: "purpose",
          label: "OTP શું છે: તમે કરેલા કામની ખાતરી કરતો ગુપ્ત કોડ",
          required: true,
          keywords: [
            ["ખાતરી", "માટે"], ["પેમેન્ટ", "ખાતરી"], ["પેમેન્ટ માટે"], ["પેમેન્ટ", "વખતે"], ["પેમેન્ટ કર"], ["લોગિન માટે"], ["લોગિન", "વખતે"],
            ["login માટે"], ["payment માટે"], ["મંજૂરી", "પેમેન્ટ"], ["વ્યવહાર", "ખાતરી"], ["વ્યવહાર માટે"], ["confirm", "payment"], ["પૈસા મોકલ"],
            // Saying what it is answers "OTP શું છે" (jury review): a secret / one-time code.
            ["ગુપ્ત કોડ"], ["ગુપ્ત નંબર"], ["secret code"], ["એક વખતનો", "કોડ"], ["એક વખતનો", "પાસવર્ડ"], ["one time password"],
          ],
          explainIfMissing:
            "OTP એ પુરાવો છે કે કામ તમે જ કરી રહ્યા છો, જેમ કે પેમેન્ટ કે લૉગિન. મેસેજમાં લખેલું હોય છે કે કોડ શેના માટે છે.",
        },
        {
          id: "one-time",
          label: "OTP એક જ વાર અને થોડી વાર માટે ચાલે",
          required: false,
          keywords: [["એક વખત"], ["એક જ વાર"], ["એકવાર", "વપરાય"], ["એકવાર", "જ"], ["એક વાર"], ["one time"], ["થોડી મિનિટ"]],
          explainIfMissing: "OTP દૂધની થેલી જેવો છે: થોડા સમયમાં બગડી જાય. એક વાર વપરાય પછી તે કામનો નથી.",
        },
      ],
      misconceptions: [
        {
          id: "share-with-bank",
          patterns: [["આપી શકાય"], ["આપી દેવાય"], ["આપવામાં વાંધો નથી"], ["આપવો જોઈએ"], ["કહી શકાય"]],
          correction: "OTP કોઈને આપી શકાય નહીં, બેંકના માણસને પણ નહીં. બેંક ક્યારેય OTP નથી માંગતી.",
        },
        {
          id: "otp-to-receive",
          patterns: [["પૈસા મેળવવા", "otp"], ["otp આપવાથી પૈસા મળે"], ["otp આપવાથી ઇનામ"]],
          correction: "OTP પૈસા મેળવવા માટે નથી. કોઈ ઇનામ કે રિફંડ માટે OTP માંગે તો તે છેતરપિંડી છે.",
        },
      ],
      examples: {
        good: [
          "OTP એક વખતનો કોડ છે, જે પેમેન્ટ કે લૉગિનની ખાતરી માટે આવે છે. તે ક્યારેય કોઈને ન આપવો.",
          "મેં કરેલા પેમેન્ટની ખાતરી માટે OTP આવે. એ કોડ કોઈને નહીં કહું, બેંકવાળા પૂછે તો પણ.",
        ],
        partial: ["OTP પેમેન્ટ વખતે ફોન પર આવતો કોડ છે."],
        wrong: ["બેંકનો માણસ ફોન કરે તો OTP આપી શકાય.", "OTP આપવાથી પૈસા મળે છે."],
      },
    },
    recall: [
      {
        id: "otp-recall-caller",
        question: "કોઈ ફોન પર તમારો OTP માંગે તો તમે શું કરશો?",
        rubricPointIds: ["never-share"],
        modelAnswer: "હું OTP ક્યારેય નહીં આપું અને ફોન કાપી નાખીશ.",
      },
      {
        id: "otp-recall-purpose",
        question: "બેંક તમને OTP શા માટે મોકલે છે?",
        rubricPointIds: ["purpose"],
        modelAnswer: "હું જે પેમેન્ટ કે લૉગિન કરું છું તેની ખાતરી માટે.",
      },
    ],
    safetyNotes: [
      "OTP, PIN કે CVV ક્યારેય કોઈને ન આપો.",
      "તમે કોઈ કામ કર્યું ન હોય અને OTP આવે, તો બેંકને પોતે ફોન કરો.",
      "છેતરપિંડી થઈ હોય તો 1930 પર ફોન કરો અથવા cybercrime.gov.in પર ફરિયાદ કરો.",
    ],
    voiceAnswer:
      "OTP એટલે એક વખત વાપરવાનો કોડ. તમે પોતે જે કામ કરો છો, જેમ કે પેમેન્ટ કે લૉગિન, તેની ખાતરી માટે બેંક તે મોકલે છે. આ કોડ ક્યારેય કોઈને ન આપો, ભલે તે પોતાને બેંકનો માણસ કહે.",
    lastChecked: null,
    reviewed: false,
    reviewStatus: "draft",
  },
  en: {
    id: "otp",
    title: "OTP",
    tagline: "A one-time secret code",
    definition:
      "OTP means One-Time Password: a short-lived code, used once, that confirms an action you are doing yourself.",
    simple:
      "When you make a payment, log in or change your account details, the bank sends a code to your phone. The code says, 'Yes, I am the one doing this.' Read what the message says the code is for, and never share it with anyone.",
    analogy:
      "An OTP is like a key to your house that only works today. While the key is in your hand, the house is safe. If you hand it to a stranger, they can walk in, even if they say they are the watchman.",
    story:
      "Kantaben got a call: 'I'm from the bank. Tell me the OTP on your phone, or your card will be blocked.' She read the message. It said the OTP was for a ₹20,000 payment. She hung up and called the number on her passbook. Her money stayed safe.",
    alternatives: [
      "An OTP is like your signature on a cheque. If someone else gets your signature, the cheque goes through. Giving away an OTP is giving away your signature.",
      "The bank sends an OTP for you to confirm, not for anyone to ask you about. A real bank employee never calls to ask for your OTP.",
    ],
    facts: [
      "An OTP expires within minutes and can be used only once.",
      "The message tells you what the OTP is for: logging in, a payment or changing details.",
      "Banks, police and customer care never ask for your OTP on a call.",
    ],
    misunderstandings: [
      { myth: "It's fine to share the OTP if a bank officer asks.", truth: "Banks never ask for OTPs. Anyone who asks may be a fraudster." },
      { myth: "Sharing an OTP helps you receive money.", truth: "OTPs usually approve money going out or access to your account, not money coming in." },
    ],
    scenario: {
      situation: "Someone calls saying, 'You've won a prize. Tell me the OTP you just received.'",
      question: "What will you do?",
      safeAnswer: "I will never share the OTP. I'll read the message, hang up, and call my bank's real number myself if needed.",
    },
    teachBack: {
      question: "In your own words: what is an OTP, and what should you do with it?",
      rubric: [
        {
          id: "never-share",
          label: "Never share an OTP with anyone",
          required: true,
          keywords: NEVER_SHARE_EN,
          explainIfMissing:
            "The most important part: an OTP is for your eyes only. Don't tell it to anyone, even someone claiming to be from the bank, the police or family.",
        },
        {
          id: "purpose",
          label: "What an OTP is: a secret code that confirms what you are doing",
          required: true,
          // Verb-object pairs or phrases only (audit Task 4): a lone "payment" is not the idea.
          keywords: [
            ["confirm", "payment"], ["confirm", "login"], ["confirm", "log in"], ["confirm", "transaction"], ["confirm", "action"], ["confirm", "it's me"],
            ["confirm", "i am"], ["verify", "payment"], ["verify", "transaction"], ["verify", "login"], ["verify", "identity"], ["verify", "my own"],
            ["approve", "payment"], ["approve", "transaction"], ["authoris", "payment"], ["authoriz", "payment"], ["authoris", "transaction"],
            ["authoriz", "transaction"], ["for payment"], ["for payments"], ["for login"], ["for logging in"], ["for transaction"], ["to log in"],
            ["to login"], ["when i pay"], ["make a payment"], ["making a payment"], ["password that comes"], ["comes on sms"], ["comes on my phone"],
            ["proves it is me"], ["proof", "doing"], ["approve what"], ["what i'm doing"], ["what i am doing"],
            // Saying what it is answers "what is an OTP" (jury review): a secret / one-time code.
            ["secret code"], ["secret password"], ["one time password"], ["one-time password"], ["one time code"], ["one-time code"],
          ],
          explainIfMissing:
            "An OTP is proof that you are the one doing something, like a payment or a login. The message says exactly what it is for.",
        },
        {
          id: "one-time",
          label: "An OTP works once, for a short time",
          required: false,
          keywords: [["one time"], ["one-time"], ["used once"], ["only once"], ["works once"], ["single use"], ["expire", "minutes"], ["expires quickly"], ["few minutes"], ["short time"]],
          explainIfMissing: "An OTP is like fresh milk: it goes off quickly. Once used, it's useless.",
        },
      ],
      misconceptions: [
        {
          id: "share-with-bank",
          patterns: [["fine to share"], ["ok to share"], ["okay to share"], ["can share"], ["bank", "can ask"], ["should give", "otp"]],
          correction: "You can't share an OTP with anyone, not even bank staff. Banks never ask for it.",
        },
        {
          id: "otp-to-receive",
          patterns: [["otp", "to receive money"], ["otp", "to get money"], ["otp", "to get the prize"], ["reuse"]],
          correction: "OTPs aren't for receiving money or prizes. Anyone asking for one for a prize or refund is likely a scammer.",
        },
      ],
      examples: {
        good: [
          "An OTP is a one-time code that confirms a payment or login I am making. I should never share it with anyone.",
          "It's a code to verify my own transaction. I will not tell it to anyone; I keep it secret even if the caller says he is from the bank.",
        ],
        partial: ["An OTP is a code that comes on my phone when I make a payment."],
        wrong: ["It is fine to share the OTP with the bank manager if he calls.", "You give the OTP to receive money, like a prize."],
      },
    },
    recall: [
      {
        id: "otp-recall-caller",
        question: "Someone on the phone asks for your OTP. What do you do?",
        rubricPointIds: ["never-share"],
        modelAnswer: "I never share it. I hang up the call.",
      },
      {
        id: "otp-recall-purpose",
        question: "Why does the bank send you an OTP?",
        rubricPointIds: ["purpose"],
        modelAnswer: "To confirm a payment or login that I am doing myself.",
      },
    ],
    safetyNotes: [
      "Never share an OTP, PIN or CVV with anyone.",
      "If you get an OTP for something you didn't do, call your bank yourself.",
      "If you've been defrauded, call 1930 or report at cybercrime.gov.in.",
    ],
    voiceAnswer:
      "An OTP is a one-time code. Your bank sends it to confirm an action you are doing yourself, like a payment or a login. Never share it with anyone, even if they say they are from the bank.",
    lastChecked: null,
    reviewed: false,
    reviewStatus: "draft",
  },
};
