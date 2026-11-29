// "Digital arrest" scam pack. Draft: needs native Gujarati and banking review.
import type { ConceptPack } from "../schema";

export const DIGITAL_ARREST_VOICE = {
  gu: "કોઈ પોલીસ, CBI કે કસ્ટમ્સ તરીકે ફોન કે વીડિયો કૉલ કરીને કહે કે તમારા નામે પાર્સલમાં ડ્રગ્સ છે, તમે 'ડિજિટલ અરેસ્ટ' છો, અને પૈસા મોકલો, તો તે છેતરપિંડી છે. સાચી પોલીસ કે એજન્સી ફોન પર ધરપકડ નથી કરતી અને પૈસા નથી માંગતી. ફોન કાપો અને 1930 પર ફોન કરો.",
  en: "If someone calls or video-calls claiming to be police, CBI or customs, says a parcel in your name has drugs, says you are under 'digital arrest', and asks you to send money, it is a scam. Real police or agencies don't arrest people over a call or ask for money. Hang up and call 1930.",
};

export const digitalArrestPack: Record<"gu" | "en", ConceptPack> = {
  gu: {
    id: "digital-arrest",
    title: "ડિજિટલ અરેસ્ટ",
    tagline: "ડરાવીને પૈસા પડાવવાની યુક્તિ",
    definition: "'ડિજિટલ અરેસ્ટ' એ છેતરપિંડી છે જેમાં કોઈ પોલીસ કે સરકારી અધિકારી બનીને ધરપકડની ધમકી આપે અને પૈસા મોકલવાનું કહે.",
    simple:
      "છેતરનાર ફોન કે વીડિયો કૉલ પર પોલીસ, CBI કે કસ્ટમ્સ હોવાનું કહે છે. તે કહે છે કે તમારા નામે પાર્સલમાં ડ્રગ્સ મળ્યા છે અને તમે 'ડિજિટલ અરેસ્ટ' છો. પછી તે 'ચકાસણી' માટે પૈસા મોકલવાનું કહે છે. સાચી પોલીસ આવું નથી કરતી. ફોન કાપો અને 1930 પર ફોન કરો.",
    analogy:
      "ડિજિટલ અરેસ્ટ એ નાટકના પોલીસ જેવો છે: વર્દી અને અવાજ સાચા લાગે, પણ નાટક છે. સાચી પોલીસ તમને ઘરમાં કૅમેરા સામે બેસાડીને પૈસા નથી માંગતી.",
    story:
      "નિવૃત્ત શિક્ષક દિનેશભાઈને વીડિયો કૉલ આવ્યો. સામે વર્દીમાં માણસ હતો: 'તમારા નામે ડ્રગ્સનું પાર્સલ પકડાયું છે. કોઈને કહેશો નહીં, કૉલ ચાલુ રાખો અને ખાતાના પૈસા ચકાસણી માટે મોકલો.' દિનેશભાઈ ડરી ગયા, પણ તેમણે કૉલ કાપ્યો. દીકરીએ તરત 1930 પર ફોન કર્યો. તેમના પૈસા બચી ગયા.",
    alternatives: [
      "કાયદામાં 'ડિજિટલ અરેસ્ટ' જેવું કંઈ નથી. કોઈ પણ સરકારી એજન્સી ફોન પર પૈસા ટ્રાન્સફર કરવાનું નથી કહેતી.",
      "છેતરનાર કહે છે 'કોઈને કહેશો નહીં, કૉલ કાપશો નહીં'. આ જ મોટી નિશાની છે. કૉલ કાપીને પરિવારને તરત કહો.",
    ],
    facts: [
      "સાચી પોલીસ કે એજન્સી વીડિયો કૉલ પર ધરપકડ નથી કરતી.",
      "કોઈ સરકારી એજન્સી 'ચકાસણી' માટે પૈસા મોકલવાનું નથી કહેતી.",
      "આવો કૉલ આવે તો 1930 પર ફોન કરો અથવા cybercrime.gov.in પર ફરિયાદ કરો.",
    ],
    misunderstandings: [
      { myth: "પોલીસ વીડિયો કૉલ પર ધરપકડ કરી શકે.", truth: "'ડિજિટલ અરેસ્ટ' જેવું કંઈ નથી. તે છેતરપિંડી છે." },
      { myth: "પૈસા મોકલવાથી કેસ પતી જશે.", truth: "પૈસા મોકલશો તો તે છેતરનારને જશે. કોઈ એજન્સી આવું નથી માંગતી." },
    ],
    scenario: {
      situation: "વીડિયો કૉલ પર કોઈ CBI અધિકારી બનીને કહે છે: 'તમે ડિજિટલ અરેસ્ટ છો, કૉલ કાપશો નહીં અને પૈસા મોકલો.'",
      question: "તમે શું કરશો?",
      safeAnswer: "કૉલ કાપી નાખીશ. આવી ધરપકડ ખોટી છે. પરિવારને કહીશ અને 1930 પર ફોન કરીશ.",
    },
    teachBack: {
      question: "તમારા શબ્દોમાં કહો: 'ડિજિટલ અરેસ્ટ' નો કૉલ આવે તો શું સાચું છે, અને તમે શું કરશો?",
      rubric: [
        {
          id: "not-real",
          label: "સાચી પોલીસ કે એજન્સી ફોન પર ધરપકડ નથી કરતી કે પૈસા નથી માંગતી",
          required: true,
          keywords: [["ખોટું"], ["ખોટી"], ["છેતરપિંડી"], ["નથી કરતી"], ["પૈસા નથી માંગ"], ["જેવું કંઈ નથી"], ["fake"]],
          explainIfMissing: "સાચી પોલીસ કે કોઈ એજન્સી ફોન કે વીડિયો કૉલ પર ધરપકડ નથી કરતી અને પૈસા નથી માંગતી. 'ડિજિટલ અરેસ્ટ' છેતરપિંડી છે.",
        },
        {
          id: "hang-up-report",
          label: "કૉલ કાપીને 1930 પર ફોન કરવો",
          required: true,
          keywords: [["1930"], ["ફોન કાપ"], ["કૉલ કાપ"], ["કોલ કાપ"], ["ફોન મૂક"]],
          explainIfMissing: "કૉલ તરત કાપી નાખો, પરિવારને કહો અને 1930 પર ફોન કરો.",
        },
        {
          id: "tell-family",
          label: "પરિવારને કહેવું",
          required: false,
          keywords: [["પરિવાર"], ["દીકર"], ["કુટુંબ"]],
          explainIfMissing: "છેતરનાર 'કોઈને કહેશો નહીં' કહે છે. એટલે જ પરિવારને તરત કહો.",
        },
      ],
      misconceptions: [
        {
          id: "obey-caller",
          patterns: [["પૈસા મોકલવાથી કેસ"], ["પૈસા મોકલી દેવા"], ["કૉલ ચાલુ રાખવો"], ["કહે તેમ કરવું"], ["પોલીસ વીડિયો કૉલ પર ધરપકડ કરી શકે"]],
          correction: "તેમનું કહ્યું ન કરો અને પૈસા ન મોકલો. સાચી પોલીસ વીડિયો કૉલ પર ધરપકડ નથી કરતી.",
        },
      ],
      examples: {
        good: [
          "આ છેતરપિંડી છે, સાચી પોલીસ ફોન પર પૈસા નથી માંગતી. હું કૉલ કાપીને 1930 પર ફોન કરીશ.",
          "ડિજિટલ અરેસ્ટ જેવું કંઈ નથી. ફોન કાપી દઈશ અને પરિવારને કહીશ.",
        ],
        partial: ["હું તરત કૉલ કાપી નાખીશ."],
        wrong: ["પૈસા મોકલવાથી કેસ પતી જશે.", "પોલીસ વીડિયો કૉલ પર ધરપકડ કરી શકે, એટલે કહે તેમ કરવું."],
      },
    },
    recall: [
      {
        id: "arrest-recall-real",
        question: "કોઈ ફોન પર કહે 'તમે ડિજિટલ અરેસ્ટ છો'. શું આ સાચું હોઈ શકે?",
        rubricPointIds: ["not-real"],
        modelAnswer: "ના, આ છેતરપિંડી છે.",
      },
      {
        id: "arrest-recall-action",
        question: "આવો કૉલ આવે તો તમે શું કરશો?",
        rubricPointIds: ["hang-up-report"],
        modelAnswer: "કૉલ કાપીને 1930 પર ફોન કરીશ.",
      },
    ],
    safetyNotes: [
      "પોલીસ કે એજન્સીના નામે પૈસા માંગે તો ક્યારેય ન મોકલો.",
      "'કોઈને કહેશો નહીં' કહે તો તરત કૉલ કાપીને પરિવારને કહો.",
      "1930 પર ફોન કરો અથવા cybercrime.gov.in પર ફરિયાદ કરો.",
    ],
    voiceAnswer: DIGITAL_ARREST_VOICE.gu,
    reviewed: false,
    reviewStatus: "draft",
  },
  en: {
    id: "digital-arrest",
    title: "Digital arrest calls",
    tagline: "A trick that uses fear to take money",
    definition: "A 'digital arrest' is a scam where someone pretends to be police or a government officer, threatens arrest, and asks you to send money.",
    simple:
      "The fraudster calls or video-calls claiming to be police, CBI or customs. They say a parcel in your name was found with drugs and that you are under 'digital arrest'. Then they ask you to send money for 'verification'. Real police don't do this. Hang up and call 1930.",
    analogy:
      "A digital arrest is like a police officer in a play: the uniform and voice look real, but it's an act. Real police don't keep you in front of a camera at home and ask for money.",
    story:
      "Dineshbhai, a retired teacher, got a video call. A man in uniform said: 'A drugs parcel in your name was caught. Tell no one, stay on the call and send your savings for verification.' Dineshbhai was scared, but he cut the call. His daughter called 1930 right away. His money was saved.",
    alternatives: [
      "There is no such thing as a 'digital arrest' in law. No government agency asks you to transfer money over a call.",
      "Fraudsters say 'tell no one, don't cut the call'. That itself is the big warning sign. Hang up and tell your family.",
    ],
    facts: [
      "Real police or agencies don't arrest people over a video call.",
      "No government agency asks you to send money for 'verification'.",
      "If you get such a call, call 1930 or report at cybercrime.gov.in.",
    ],
    misunderstandings: [
      { myth: "Police can arrest you over a video call.", truth: "There is no such thing as a 'digital arrest'. It is a scam." },
      { myth: "Sending money will close the case.", truth: "Money you send goes to the fraudster. No agency asks for it." },
    ],
    scenario: {
      situation: "On a video call, someone posing as a CBI officer says: 'You are under digital arrest. Don't cut the call, and transfer the money.'",
      question: "What will you do?",
      safeAnswer: "I'll cut the call. This arrest is fake. I'll tell my family and call 1930.",
    },
    teachBack: {
      question: "In your own words: what is true when you get a 'digital arrest' call, and what will you do?",
      rubric: [
        {
          id: "not-real",
          label: "Real police or agencies don't arrest over a call or ask for money",
          required: true,
          keywords: [["fake"], ["scam"], ["not real"], ["no such thing"], ["don't arrest"], ["never ask", "money"], ["don't ask", "money"]],
          explainIfMissing: "Real police or agencies don't arrest anyone over a phone or video call, and don't ask for money. A 'digital arrest' is a scam.",
        },
        {
          id: "hang-up-report",
          label: "Hang up and call 1930",
          required: true,
          keywords: [["1930"], ["hang up"], ["cut the call"], ["end the call"], ["disconnect"]],
          explainIfMissing: "Cut the call at once, tell your family and call 1930.",
        },
        {
          id: "tell-family",
          label: "Tell your family",
          required: false,
          keywords: [["family"], ["daughter"], ["son"], ["tell someone"]],
          explainIfMissing: "Fraudsters say 'tell no one'. That's exactly why you should tell your family right away.",
        },
      ],
      misconceptions: [
        {
          id: "obey-caller",
          patterns: [["send the money to"], ["pay to close the case"], ["stay on the video"], ["stay on the call"], ["do what they say"], ["police can arrest you over"]],
          correction: "Don't follow their orders or send money. Real police don't arrest anyone over a video call.",
        },
      ],
      examples: {
        good: [
          "It is a scam; real police never ask for money on a call. I will hang up and call 1930.",
          "There is no such thing as a digital arrest. I'll cut the call and tell my family.",
        ],
        partial: ["I will cut the call immediately."],
        wrong: ["I should pay to close the case.", "Police can arrest you over video, so do what they say."],
      },
    },
    recall: [
      {
        id: "arrest-recall-real",
        question: "A caller says 'you are under digital arrest'. Can that be real?",
        rubricPointIds: ["not-real"],
        modelAnswer: "No, it is a scam.",
      },
      {
        id: "arrest-recall-action",
        question: "What will you do if you get such a call?",
        rubricPointIds: ["hang-up-report"],
        modelAnswer: "I'll hang up and call 1930.",
      },
    ],
    safetyNotes: [
      "Never send money to anyone claiming to be police or an agency on a call.",
      "If they say 'tell no one', cut the call and tell your family.",
      "Call 1930 or report at cybercrime.gov.in.",
    ],
    voiceAnswer: DIGITAL_ARREST_VOICE.en,
    reviewed: false,
    reviewStatus: "draft",
  },
};
