// CVV content pack. Draft: needs native Gujarati and banking review.
import type { ConceptPack } from "../schema";

export const cvvPack: Record<"gu" | "en", ConceptPack> = {
  gu: {
    id: "cvv",
    title: "CVV",
    tagline: "કાર્ડની પાછળનો ગુપ્ત નંબર",
    definition:
      "CVV એ ડેબિટ કે ક્રેડિટ કાર્ડની પાછળ લખેલો ત્રણ અંકનો ગુપ્ત નંબર છે, જે ઑનલાઇન પેમેન્ટ વખતે વપરાય છે.",
    simple:
      "ઑનલાઇન ખરીદી કરો ત્યારે કાર્ડ નંબર સાથે CVV પણ માંગે છે. કાર્ડ નંબર અને CVV બંને મળી જાય, તો કોઈ તમારા નામે ખરીદી કરી શકે. એટલે CVV ક્યારેય કોઈને ન કહો.",
    analogy:
      "કાર્ડ નંબર ઘરના સરનામા જેવો છે, અને CVV ઘરના તાળાના કોડ જેવો. સરનામું ઘણાને ખબર હોય, પણ તાળાનો કોડ ફક્ત તમને.",
    story:
      "જયંતિભાઈને ફોન આવ્યો: 'સર, તમારા કાર્ડ પર ઇનામના પોઇન્ટ છે. પાછળનો ત્રણ અંકનો નંબર કહો.' જયંતિભાઈ બોલ્યા, 'એ નંબર તો ગુપ્ત છે,' અને ફોન મૂકી દીધો. પછી તેમણે કાર્ડ પાછળ લખેલા બેંકના નંબર પર ફોન કરીને ખાતરી કરી.",
    alternatives: [
      "CVV તમારી સહી જેવો છે જે ઑનલાઇન દુકાનમાં વપરાય. સહી બીજાને આપો તો તે તમારા નામે ખરીદી કરે.",
      "કાર્ડ બીજાને બતાવવું હોય તો પણ પાછળનો ભાગ ઢાંકો. ઘણા લોકો CVV પર સ્ટીકર લગાવે છે.",
    ],
    facts: [
      "CVV કાર્ડની પાછળ લખેલો 3 અંકનો નંબર છે.",
      "બેંક કે કસ્ટમર કેર ક્યારેય ફોન પર CVV નથી માંગતા.",
      "કાર્ડ નંબર, CVV અને OTP ત્રણેય મળે તો પૈસા જઈ શકે.",
    ],
    misunderstandings: [
      { myth: "CVV ફક્ત ત્રણ અંક છે, કહેવામાં વાંધો નથી.", truth: "CVV ગુપ્ત છે. કાર્ડ નંબર સાથે મળે તો છેતરપિંડી થઈ શકે." },
      { myth: "બેંકનો માણસ CVV પૂછી શકે.", truth: "બેંક ક્યારેય CVV નથી પૂછતી." },
    ],
    scenario: {
      situation: "ફોન પર કોઈ કહે છે: 'તમારું કાર્ડ અપગ્રેડ કરવા કાર્ડ પાછળનો નંબર કહો.'",
      question: "તમે શું કરશો?",
      safeAnswer: "CVV ક્યારેય નહીં કહું. ફોન મૂકીને કાર્ડ પાછળના બેંક નંબર પર પોતે ફોન કરીશ.",
    },
    teachBack: {
      question: "તમારા શબ્દોમાં કહો: CVV શું છે અને તે કેમ સાચવવો?",
      rubric: [
        {
          id: "secret",
          label: "CVV ગુપ્ત છે, કોઈને ન કહેવો",
          required: true,
          keywords: [["ગુપ્ત"], ["ક્યારેય"], ["ન કહ"], ["ન આપ"], ["નહીં આપ"], ["નહીં કહ"], ["કહેવો નહીં"], ["આપવો નહીં"], ["chhupu"], ["gupt"]],
          explainIfMissing:
            "CVV એ તમારા કાર્ડનું તાળું છે. કોઈ પણ બહાને, ભલે ઇનામ કે અપગ્રેડ હોય, આ નંબર ન કહો.",
        },
        {
          id: "what",
          label: "કાર્ડની પાછળનો ત્રણ અંકનો નંબર",
          required: true,
          keywords: [["પાછળ"], ["ત્રણ"], ["3 અંક"], ["3 આંક"], ["piche"], ["pachhal"]],
          explainIfMissing: "કાર્ડ ઉલટાવો: સહીની પટ્ટી પાસે જે ત્રણ નાના અંક છે, તે CVV છે.",
        },
        {
          id: "online",
          label: "ઑનલાઇન પેમેન્ટમાં વપરાય",
          required: false,
          keywords: [["ઓનલાઇન"], ["online"], ["ખરીદી"], ["પેમેન્ટ"]],
          explainIfMissing: "દુકાનમાં કાર્ડ હાથમાં હોય છે, પણ ઑનલાઇન દુકાનમાં CVV જ સાબિતી છે કે કાર્ડ તમારી પાસે છે.",
        },
      ],
      misconceptions: [
        {
          id: "cvv-ok-to-share",
          patterns: [["cvv", "આપી શકાય"], ["cvv", "કહી શકાય"], ["કહેવામાં વાંધો નથી"], ["cvv ગુપ્ત નથી"]],
          correction: "CVV કોઈને કહી શકાય નહીં. તે ગુપ્ત કાર્ડ માહિતી છે.",
        },
        {
          id: "bank-asks-cvv",
          patterns: [["બેંક", "cvv પૂછી શકે"], ["બેંક", "cvv માંગી શકે"], ["બેંકવાળા", "cvv માંગે"]],
          correction: "બેંક ક્યારેય CVV નથી માંગતી. માંગે તે છેતરપિંડી હોઈ શકે.",
        },
      ],
      examples: {
        good: [
          "CVV કાર્ડની પાછળનો ત્રણ અંકનો નંબર છે. તે ગુપ્ત છે, કોઈને ન કહેવો.",
          "કાર્ડ પાછળ લખેલો નંબર ઑનલાઇન ખરીદીમાં વપરાય. હું તે ક્યારેય કોઈને નહીં આપું.",
        ],
        partial: ["CVV કાર્ડ પાછળ લખેલો નંબર છે."],
        wrong: ["CVV ફોન પર કહી શકાય, તે ગુપ્ત નથી.", "બેંકવાળા CVV માંગે તો આપવો."],
      },
    },
    recall: [
      {
        id: "cvv-recall-caller",
        question: "કોઈ ફોન પર કાર્ડ પાછળનો નંબર માંગે તો?",
        rubricPointIds: ["secret"],
        modelAnswer: "હું તે નંબર ક્યારેય નહીં કહું, તે ગુપ્ત છે.",
      },
      {
        id: "cvv-recall-where",
        question: "CVV ક્યાં લખેલો હોય છે?",
        rubricPointIds: ["what"],
        modelAnswer: "કાર્ડની પાછળ, ત્રણ અંકનો નંબર.",
      },
    ],
    safetyNotes: [
      "CVV, OTP કે PIN ક્યારેય કોઈને ન કહો.",
      "કાર્ડનો ફોટો કોઈને ન મોકલો.",
      "કાર્ડ ખોવાય કે શંકા થાય તો બેંકની ઍપમાં કાર્ડ તરત બ્લૉક કરો.",
    ],
    voiceAnswer:
      "CVV એ તમારા કાર્ડની પાછળ લખેલો ત્રણ અંકનો નંબર છે. આ ગુપ્ત માહિતી છે. ફોન કે મેસેજ પર તે ક્યારેય કોઈને ન કહો.",
    lastChecked: null,
    reviewed: false,
    reviewStatus: "draft",
  },
  en: {
    id: "cvv",
    title: "CVV",
    tagline: "The secret number on your card's back",
    definition: "The CVV is the three-digit secret number on the back of a debit or credit card, used for online payments.",
    simple:
      "When you shop online, the site asks for your card number and the CVV. With both, someone could shop in your name. So never tell your CVV to anyone.",
    analogy:
      "Your card number is like your home address, and the CVV is like the code to your lock. Many people may know your address, but only you know the lock code.",
    story:
      "Jayantibhai got a call: 'Sir, you have reward points on your card. Tell me the three-digit number on the back.' He said, 'That number is secret,' and hung up. Then he called the bank number printed on the back of his card to check.",
    alternatives: [
      "The CVV is like your signature for online shops. Give it away, and someone can buy things in your name.",
      "If you ever show your card to someone, cover the back. Some people put a sticker over the CVV.",
    ],
    facts: [
      "The CVV is the 3-digit number on the back of your card.",
      "Banks and customer care never ask for your CVV on the phone.",
      "With your card number, CVV and OTP, money can be taken.",
    ],
    misunderstandings: [
      { myth: "It's only three digits, so it's harmless to share.", truth: "The CVV is secret. Together with your card number, it enables fraud." },
      { myth: "A bank officer may ask for your CVV.", truth: "Banks never ask for your CVV." },
    ],
    scenario: {
      situation: "A caller says, 'To upgrade your card, tell me the number on the back.'",
      question: "What will you do?",
      safeAnswer: "I'll never share the CVV. I'll hang up and call the bank number on the back of my card myself.",
    },
    teachBack: {
      question: "In your own words: what is a CVV, and why should you protect it?",
      rubric: [
        {
          id: "secret",
          label: "The CVV is secret; never share it",
          required: true,
          keywords: [["secret"], ["never share"], ["don't share"], ["do not share"], ["never tell"], ["don't tell"], ["never give"], ["private"], ["sensitive"]],
          explainIfMissing:
            "The CVV is your card's lock. Whatever the excuse, a prize or an upgrade, don't say this number to anyone.",
        },
        {
          id: "what",
          label: "The three-digit number on the back of the card",
          required: true,
          keywords: [["back"], ["three"], ["3 digit"], ["3-digit"], ["behind"]],
          explainIfMissing: "Turn your card over: the three small digits near the signature strip are the CVV.",
        },
        {
          id: "online",
          label: "Used for online payments",
          required: false,
          keywords: [["online"], ["payment"], ["purchase"], ["shopping"]],
          explainIfMissing: "In a shop you hold the card, but online the CVV is the proof that you have the card.",
        },
      ],
      misconceptions: [
        {
          id: "cvv-ok-to-share",
          patterns: [["ok to share"], ["okay to share"], ["fine to share"], ["can share", "cvv"], ["cvv is not secret"], ["harmless to share"]],
          correction: "You can't share a CVV with anyone. It's secret card information.",
        },
        {
          id: "bank-asks-cvv",
          patterns: [["bank", "can ask", "cvv"], ["bank", "may ask", "cvv"], ["give it to the bank"]],
          correction: "Banks never ask for your CVV. Anyone who does may be a fraudster.",
        },
      ],
      examples: {
        good: [
          "The CVV is the three-digit number on the back of my card. It is secret, so I never share it.",
          "It's the number behind the card used for online shopping. I will never tell it to anyone.",
        ],
        partial: ["The CVV is the number on the back of the card."],
        wrong: ["The CVV is not secret, it is fine to share it on the phone.", "The bank can ask for my CVV, so I give it to the bank."],
      },
    },
    recall: [
      {
        id: "cvv-recall-caller",
        question: "A caller asks for the number on the back of your card. What do you do?",
        rubricPointIds: ["secret"],
        modelAnswer: "I never tell it. It is secret.",
      },
      {
        id: "cvv-recall-where",
        question: "Where is the CVV written?",
        rubricPointIds: ["what"],
        modelAnswer: "On the back of the card, three digits.",
      },
    ],
    safetyNotes: [
      "Never share your CVV, OTP or PIN.",
      "Don't send photos of your card to anyone.",
      "If your card is lost or you suspect misuse, block it in your bank app right away.",
    ],
    voiceAnswer:
      "The CVV is the three-digit number on the back of your card. It is secret card information. Never tell it to anyone on a call or in a message.",
    lastChecked: null,
    reviewed: false,
    reviewStatus: "draft",
  },
};
