// UPI PIN content pack. Draft: needs native Gujarati and banking review.
import type { ConceptPack } from "../schema";

export const upiPinPack: Record<"gu" | "en", ConceptPack> = {
  gu: {
    id: "upi-pin",
    title: "UPI PIN",
    tagline: "પૈસા મોકલવાની તમારી મંજૂરી",
    definition:
      "UPI PIN એ 4 કે 6 અંકનો ગુપ્ત નંબર છે, જે તમારા ખાતામાંથી પૈસા મોકલવાની મંજૂરી આપે છે.",
    simple:
      "UPI ઍપમાં જ્યારે તમે કોઈને પૈસા મોકલો, ત્યારે છેલ્લે PIN નાખો છો. PIN નાખવો એટલે 'હા, મારા ખાતામાંથી પૈસા જવા દો.' પૈસા મેળવવા માટે PIN ની જરૂર નથી.",
    analogy:
      "UPI PIN તિજોરીની ચાવી જેવો છે. તિજોરી ખોલો ત્યારે જ પૈસા બહાર જાય. કોઈ તમને પૈસા આપવા આવે, તો તમારે તિજોરી ખોલવાની જરૂર નથી: તે પૈસા હાથમાં આપી દે છે.",
    story:
      "રમેશભાઈએ જૂનું કબાટ ઑનલાઇન વેચવા મૂક્યું. ખરીદનારે કહ્યું: 'મેં પૈસા મોકલ્યા છે, ઍપમાં આવેલી વિનંતી ખોલીને PIN નાખો એટલે પૈસા મળી જશે.' રમેશભાઈને યાદ આવ્યું કે પૈસા મેળવવા PIN નથી જોઈતો. તેમણે વિનંતી નકારી દીધી. તે ખરેખર ₹5,000 તેમના ખાતામાંથી કાપવાની વિનંતી હતી.",
    alternatives: [
      "PIN નાખવો એ ચેક પર સહી કરવા જેવું છે. સહી કરો એટલે પૈસા તમારા ખાતામાંથી જાય. પૈસા આવતા હોય ત્યારે સહીની જરૂર નથી.",
      "ઍપ પર 'Pay' કે 'Collect request' આવે અને PIN માંગે, તો સમજો કે પૈસા જવાના છે, આવવાના નહીં.",
    ],
    facts: [
      "પૈસા મેળવવા માટે ક્યારેય UPI PIN ની જરૂર નથી.",
      "UPI PIN બેંક, ઍપ કંપની કે કસ્ટમર કેર ક્યારેય નથી માંગતા.",
      "PIN કોઈને ખબર પડી ગઈ હોય તો ઍપમાં તરત બદલો.",
    ],
    misunderstandings: [
      { myth: "પૈસા મેળવવા માટે PIN નાખવો પડે.", truth: "PIN ફક્ત પૈસા મોકલવા માટે છે. પૈસા મેળવવા કંઈ નાખવું પડતું નથી." },
      { myth: "ઘરના લોકોને PIN કહેવામાં વાંધો નથી.", truth: "PIN ફક્ત તમારો છે. જરૂર હોય તો પરિવારે પોતાનું UPI બનાવવું." },
    ],
    scenario: {
      situation: "OLX પરનો ખરીદનાર કહે છે: 'પૈસા મેળવવા QR કોડ સ્કૅન કરીને PIN નાખો.'",
      question: "તમે શું કરશો?",
      safeAnswer: "પૈસા મેળવવા PIN ની જરૂર નથી, એટલે PIN નહીં નાખું. આ છેતરપિંડી છે.",
    },
    teachBack: {
      question: "તમારા શબ્દોમાં કહો: UPI PIN ક્યારે નાખવો પડે, અને ક્યારે નહીં?",
      rubric: [
        {
          id: "pays",
          label: "PIN પૈસા મોકલવાની મંજૂરી આપે છે",
          required: true,
          keywords: [
            ["પૈસા મોકલ"], ["પૈસા ચૂકવ"], ["પેમેન્ટ થાય"], ["ચૂકવવા"], ["ચૂકવતી"], ["પેમેન્ટ કર"], ["પેમેન્ટ માટે"], ["મંજૂરી", "પૈસા"], ["ખાતામાંથી", "જાય"],
            ["ખાતામાંથી", "નીકળ"], ["પૈસા જાય"], ["પૈસા જવા"], ["payment માટે"], ["paisa moklva"], ["paisa mokal"],
          ],
          explainIfMissing:
            "PIN નાખતાં જ પૈસા તમારા ખાતામાંથી નીકળી જાય છે. એટલે PIN એ 'પૈસા મોકલો' બટન છે.",
        },
        {
          id: "not-to-receive",
          label: "પૈસા મેળવવા PIN ની જરૂર નથી",
          required: true,
          keywords: [
            ["મેળવવા", "નથી"], ["મેળવવા", "નહીં"], ["મેળવવા", "ક્યારેય"], ["પૈસા આવે", "નહીં"], ["પૈસા આવે", "નથી"],
            ["આવતા પૈસા", "નહીં"], ["આવતા પૈસા", "નથી"], ["receive", "nahi"], ["levama", "nahi"], ["levana", "nahi"], ["મળવા", "નથી"],
          ],
          explainIfMissing:
            "જ્યારે પૈસા તમારી પાસે આવે છે, ત્યારે તમારે કંઈ કરવું પડતું નથી. કોઈ 'પૈસા મેળવવા PIN નાખો' કહે, તો તે ખોટું બોલે છે.",
        },
        {
          id: "secret",
          label: "PIN ગુપ્ત રાખવો",
          required: false,
          keywords: [["ગુપ્ત રાખ"], ["ગુપ્ત છે"], ["કોઈને ન"], ["કોઈને નહીં"], ["કોઈને પણ નહીં"], ["ન કહ"], ["નહીં કહ"], ["gupt rakh"], ["koi ne na"]],
          explainIfMissing: "PIN તમારા ATM કાર્ડના PIN જેવો જ ગુપ્ત છે. ફક્ત તમને ખબર હોવી જોઈએ.",
        },
      ],
      misconceptions: [
        {
          id: "pin-to-receive",
          patterns: [
            ["મેળવવા", "pin નાખવો પડે"], ["મેળવવા", "પિન નાખવો પડે"], ["મેળવવા માટે pin જોઈએ"], ["મેળવવા માટે પિન જોઈએ"],
            ["pin નાખવાથી પૈસા આવે"], ["પિન નાખવાથી પૈસા આવે"], ["pin નાખવાથી પૈસા મળે"],
          ],
          correction: "પૈસા મેળવવા PIN ક્યારેય જરૂરી નથી. PIN નાખો એટલે પૈસા જાય છે.",
        },
        {
          id: "share-pin",
          patterns: [["pin", "આપી શકાય"], ["પિન", "આપી શકાય"], ["pin", "કહી શકાય"], ["pin કહેવામાં વાંધો નથી"]],
          correction: "UPI PIN કોઈને ન કહો, ઘરના લોકો કે કસ્ટમર કેરને પણ નહીં.",
        },
      ],
      examples: {
        good: [
          "UPI PIN પૈસા મોકલવાની મંજૂરી છે. પૈસા મેળવવા માટે PIN ની જરૂર નથી, અને તે ગુપ્ત રાખવો.",
          "PIN નાખું ત્યારે મારા ખાતામાંથી પૈસા જાય. મેળવવા માટે ક્યારેય PIN નાખવાનો હોતો નથી.",
        ],
        partial: ["UPI PIN થી પેમેન્ટ થાય છે."],
        wrong: ["પૈસા મેળવવા માટે PIN જોઈએ.", "PIN નાખવાથી પૈસા આવે છે."],
      },
    },
    recall: [
      {
        id: "upi-recall-receive",
        question: "કોઈ કહે 'પૈસા મેળવવા PIN નાખો', તો શું સાચું છે?",
        rubricPointIds: ["not-to-receive"],
        modelAnswer: "ખોટું છે. પૈસા મેળવવા PIN ની જરૂર નથી.",
      },
      {
        id: "upi-recall-purpose",
        question: "UPI PIN નાખવાથી શું થાય છે?",
        rubricPointIds: ["pays"],
        modelAnswer: "મારા ખાતામાંથી પૈસા મોકલવાની મંજૂરી અપાય છે.",
      },
    ],
    safetyNotes: [
      "અણધારી 'Collect request' આવે તો PIN ન નાખો, નકારી દો.",
      "PIN કોઈને ન કહો. ખબર પડી જાય તો તરત બદલો.",
      "પૈસા કપાઈ ગયા હોય તો 1930 પર ફોન કરો.",
    ],
    voiceAnswer:
      "UPI PIN તમારા ખાતામાંથી પૈસા મોકલવાની મંજૂરી આપે છે. પૈસા મેળવવા માટે PIN ક્યારેય જરૂરી નથી. તમારો PIN ગુપ્ત રાખો, અને કોઈના કહેવાથી ક્યારેય દાખલ ન કરો.",
    lastChecked: null,
    reviewed: false,
    reviewStatus: "draft",
  },
  en: {
    id: "upi-pin",
    title: "UPI PIN",
    tagline: "Your permission for money to leave",
    definition: "A UPI PIN is a secret 4 or 6-digit number that approves money leaving your account.",
    simple:
      "When you send money in a UPI app, you enter your PIN at the end. Entering the PIN means, 'Yes, let money go from my account.' You never need a PIN to receive money.",
    analogy:
      "Your UPI PIN is like the key to your cupboard safe. Money only goes out when you open the safe. When someone gives you money, you don't open your safe; they just put it in your hand.",
    story:
      "Rameshbhai listed an old cupboard for sale online. The buyer said, 'I've sent the money. Open the request in your app and enter your PIN to receive it.' Rameshbhai remembered that receiving money never needs a PIN. He declined it. It was actually a request to take ₹5,000 from his account.",
    alternatives: [
      "Entering your PIN is like signing a cheque. Signing sends money out of your account. You don't sign anything when money comes in.",
      "If an app shows 'Pay' or a 'Collect request' and asks for your PIN, money is about to go out, not come in.",
    ],
    facts: [
      "You never need your UPI PIN to receive money.",
      "Banks, UPI apps and customer care never ask for your UPI PIN.",
      "If someone learns your PIN, change it in the app right away.",
    ],
    misunderstandings: [
      { myth: "You must enter your PIN to receive money.", truth: "The PIN is only for sending money. Receiving needs nothing from you." },
      { myth: "It's fine to tell family your PIN.", truth: "Your PIN is only yours. Family members can set up their own UPI." },
    ],
    scenario: {
      situation: "A buyer on a selling site says, 'Scan this QR code and enter your PIN to get paid.'",
      question: "What will you do?",
      safeAnswer: "Receiving money never needs a PIN, so I won't enter it. This is a scam.",
    },
    teachBack: {
      question: "In your own words: when do you enter your UPI PIN, and when do you not?",
      rubric: [
        {
          id: "pays",
          label: "The PIN approves sending money",
          required: true,
          // Verb-object pairs or phrases only (audit Task 4).
          keywords: [
            ["send money"], ["sending money"], ["to send"], ["when i pay"], ["when you pay"], ["pay someone"], ["pay money"], ["to pay"],
            ["for paying"], ["approve", "payment"], ["approve", "sending"], ["authoris", "payment"], ["authoriz", "payment"], ["money leaves"],
            ["leaves my account"], ["leaves the account"], ["approve", "sent"], ["money being sent"], ["sent from my account"], ["going out"], ["goes out"], ["money out"], ["i pay"], ["paying someone"], ["paisa send"], ["pay karne"], ["pay karva"], ["send karva"],
          ],
          explainIfMissing: "The moment you enter your PIN, money leaves your account. The PIN is your 'send money' button.",
        },
        {
          id: "not-to-receive",
          label: "Receiving money never needs a PIN",
          required: true,
          keywords: [
            ["receiv", "never"], ["receiv", "don't need"], ["receiv", "do not need"], ["receiv", "no pin"], ["receiv", "not need"],
            ["receiv", "not required"], ["receiv", "doesn't need"], ["receiv", "isn't needed"], ["get money", "never"], ["get paid", "never"],
            ["coming to you", "no pin"], ["money is coming", "no pin"], ["money comes", "no pin"], ["get money", "no pin"], ["receiv", "no need"],
          ],
          explainIfMissing:
            "When money comes to you, you don't have to do anything. Anyone saying 'enter your PIN to receive money' is lying.",
        },
        {
          id: "secret",
          label: "Keep the PIN secret",
          required: false,
          keywords: [["keep", "secret"], ["it secret"], ["is secret"], ["never share"], ["don't share"], ["never tell"], ["don't tell"], ["only i"], ["only me"]],
          explainIfMissing: "Your UPI PIN is as private as your ATM PIN. Only you should know it.",
        },
      ],
      misconceptions: [
        {
          id: "pin-to-receive",
          patterns: [
            ["must enter", "pin", "receive"], ["have to enter", "pin", "receive"], ["pin is needed to receive"],
            ["enter pin to receive"], ["enter my pin to receive"], ["enter the pin to receive"], ["pin to get money"],
          ],
          correction: "Receiving money never needs a PIN. Entering a PIN sends money out.",
        },
        {
          id: "share-pin",
          patterns: [["can share", "pin"], ["ok to share", "pin"], ["okay to share", "pin"], ["fine to tell", "pin"], ["tell", "pin", "customer care"]],
          correction: "Don't tell your UPI PIN to anyone, not family and not customer care.",
        },
      ],
      examples: {
        good: [
          "The UPI PIN approves sending money from my account. I never need it to receive money, and I keep it secret.",
          "I enter the PIN only when I pay someone. To receive money you don't need a PIN at all.",
        ],
        partial: ["The UPI PIN is used to pay people."],
        wrong: ["You have to enter your PIN to receive money from a buyer.", "It is ok to share the PIN with customer care."],
      },
    },
    recall: [
      {
        id: "upi-recall-receive",
        question: "Someone says, 'Enter your PIN to receive the money.' Is that right?",
        rubricPointIds: ["not-to-receive"],
        modelAnswer: "No. Receiving money never needs a PIN.",
      },
      {
        id: "upi-recall-purpose",
        question: "What happens when you enter your UPI PIN?",
        rubricPointIds: ["pays"],
        modelAnswer: "It approves money being sent from my account.",
      },
    ],
    safetyNotes: [
      "Decline unexpected collect requests. Don't enter your PIN.",
      "Never tell anyone your PIN. If someone learns it, change it.",
      "If money was taken, call 1930.",
    ],
    voiceAnswer:
      "Your UPI PIN approves money leaving your account. You never need it to receive money. Keep it secret, and never enter it just because someone asked you to.",
    lastChecked: null,
    reviewed: false,
    reviewStatus: "draft",
  },
};
