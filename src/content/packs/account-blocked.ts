// "Account blocked" content pack. Draft: needs native Gujarati and banking review.
// Accounts can genuinely be blocked for several reasons; threats of blocking are
// also a common scam tactic. The safe action is always to verify independently.
import type { ConceptPack } from "../schema";

export const accountBlockedPack: Record<"gu" | "en", ConceptPack> = {
  gu: {
    id: "account-blocked",
    title: "ખાતું બ્લૉક",
    tagline: "ગભરાશો નહીં, પોતે ખાતરી કરો",
    definition:
      "ખાતું બ્લૉક કે ફ્રીઝ થવું એટલે થોડા સમય માટે તેમાંથી વ્યવહાર ન થઈ શકે. તેનાં ઘણાં કારણ હોઈ શકે છે, અને ઉપાય પણ કારણ પ્રમાણે જુદો હોય છે.",
    simple:
      "ખાતું KYC બાકી હોવાથી, અજાણી પ્રવૃત્તિ થવાથી, ઘણી વાર ખોટો PIN નાખવાથી, લાંબા સમય સુધી વપરાયું ન હોવાથી કે કોર્ટ કે ટેક્સના હુકમથી બ્લૉક થઈ શકે. છેતરનારા પણ 'ખાતું બંધ થશે' કહીને ડરાવે છે. એટલે પાસબુક કે કાર્ડ પરના નંબર પર તમે પોતે બેંકને ફોન કરો.",
    analogy:
      "ખાતું બ્લૉક થવું એ ગેસ કનેક્શન બંધ થવા જેવું છે: બિલ બાકી હોય, કાગળ બાકી હોય કે ગડબડ હોય. કોઈ અજાણ્યો દરવાજે આવીને કહે 'પૈસા આપો, નહીં તો ગેસ બંધ', તો તમે સીધા ગેસ એજન્સીને ફોન કરો છો.",
    story:
      "મણિબેનને ફોન આવ્યો: 'તમારું ખાતું આજે રાત્રે બ્લૉક થશે. બચાવવું હોય તો OTP કહો.' મણિબેન ગભરાયાં, પણ પછી તેમને યાદ આવ્યું. તેમણે ફોન મૂકી દીધો અને પાસબુક પરના નંબર પર બેંકને ફોન કર્યો. બેંકે કહ્યું કે ખાતામાં કોઈ તકલીફ નથી. ફોન કરનાર છેતરનાર હતો.",
    alternatives: [
      "ડર એ છેતરનારનું હથિયાર છે. 'તરત કરો, નહીં તો…' સાંભળો ત્યારે થોભો. સાચી બેંક તમને વિચારવાનો સમય આપે છે.",
      "ખાતું ખરેખર બ્લૉક હોય, તો પણ તે OTP આપવાથી, લિંક પર ક્લિક કરવાથી કે કોઈને પૈસા મોકલવાથી ખૂલતું નથી. ઉપાય ફક્ત બેંક જ કહી શકે.",
    ],
    facts: [
      "ખાતું બ્લૉક થવાનાં ઘણાં કારણ હોય છે: KYC, અજાણી પ્રવૃત્તિ, ખોટો PIN, લાંબા સમયથી ન વપરાયેલું ખાતું, કોર્ટ કે ટેક્સનો હુકમ.",
      "બેંક ક્યારેય ખાતું ચાલુ રાખવા OTP, PIN કે પૈસા નથી માંગતી.",
      "ખાતરી માટે પાસબુક, કાર્ડ કે બેંકની સત્તાવાર ઍપ પરનો નંબર જ વાપરો.",
    ],
    misunderstandings: [
      { myth: "ફોન કરનાર ખાતું તરત ખોલી આપશે.", truth: "ફક્ત બેંક જ કારણ જાણીને ઉપાય કહી શકે. ફોન પર OTP કે પૈસાથી ખાતું ખૂલતું નથી." },
      { myth: "મેસેજમાં આપેલા નંબર પર ફોન કરવો સલામત છે.", truth: "તે નંબર છેતરનારનો હોઈ શકે. પાસબુક કે કાર્ડ પરનો નંબર વાપરો." },
    ],
    scenario: {
      situation: "મેસેજ આવે છે: 'તમારું ખાતું 2 કલાકમાં બ્લૉક થશે. તરત આ નંબર પર ફોન કરો.'",
      question: "તમે શું કરશો?",
      safeAnswer: "ગભરાઈશ નહીં. મેસેજના નંબર પર નહીં, પણ પાસબુક પરના નંબર પર બેંકને પોતે ફોન કરીશ.",
    },
    teachBack: {
      question: "તમારા શબ્દોમાં કહો: કોઈ કહે કે તમારું ખાતું બ્લૉક થશે, તો શું સમજવું અને શું કરવું?",
      rubric: [
        {
          id: "many-causes",
          label: "ખાતું બ્લૉક થવાનાં ઘણાં કારણ હોઈ શકે",
          required: true,
          keywords: [["કારણ"], ["kyc"], ["અજાણી"], ["કોર્ટ"], ["ટેક્સ"], ["ખોટો pin"], ["ખોટો પિન"], ["વપરાયું ન"], ["karan"]],
          explainIfMissing:
            "બ્લૉક થવું હંમેશાં છેતરપિંડી નથી, અને હંમેશાં સાચું પણ નથી. તાવનાં જેમ ઘણાં કારણ હોય, તેમ બ્લૉકનાં પણ. કારણ બેંક જ કહી શકે.",
        },
        {
          id: "verify-yourself",
          label: "પાસબુક કે કાર્ડ પરના નંબર પર પોતે બેંકનો સંપર્ક",
          required: true,
          keywords: [
            ["બેંકને ફોન"], ["બેંકમાં ફોન"], ["બેંકનો સંપર્ક"], ["શાખા"], ["બ્રાન્ચ"], ["પાસબુક"], ["કાર્ડ પરના નંબર"],
            ["પોતે", "બેંક"], ["bank ne phone"], ["bank ma jav"], ["branch"],
          ],
          explainIfMissing:
            "નંબર તમે પસંદ કરો, ફોન કરનાર નહીં. પાસબુક કે કાર્ડ પર છાપેલો નંબર સાચો છે, કારણ કે તે બેંકે પોતે આપ્યો છે.",
        },
        {
          id: "dont-panic",
          label: "ડરાવવું એ છેતરપિંડીની નિશાની હોઈ શકે",
          required: false,
          keywords: [["ગભરા"], ["છેતર"], ["ધમકી"], ["ઉતાવળ"], ["ડરાવ"], ["dar"]],
          explainIfMissing: "'હમણાં જ કરો' એ દબાણ છે. દબાણ આવે ત્યારે થોભવું એ જ સૌથી સલામત પગલું છે.",
        },
      ],
      misconceptions: [
        {
          id: "unblock-by-otp",
          patterns: [["otp આપવાથી", "ખુલ"], ["ખુલ્લું કરવા", "otp આપ"], ["લિંક પર ક્લિક કરીને", "ખુલ"], ["પૈસા ભરવાથી", "ખુલ"], ["ફોન કરનાર", "ખોલી આપશે"]],
          correction: "ખાતું OTP, લિંક કે પૈસા મોકલવાથી ખૂલતું નથી. ઉપાય ફક્ત બેંક જ કહી શકે.",
        },
        {
          id: "call-message-number",
          patterns: [["મેસેજમાંના નંબર પર ફોન"], ["મેસેજમાં આપેલા નંબર પર ફોન"], ["એ જ નંબર પર ફોન"]],
          correction: "મેસેજમાં આપેલો નંબર છેતરનારનો હોઈ શકે. પાસબુક કે કાર્ડ પરનો નંબર જ વાપરો.",
        },
      ],
      examples: {
        good: [
          "ખાતું KYC કે બીજાં કારણોથી બ્લૉક થઈ શકે. ગભરાવું નહીં, પાસબુક પરના નંબર પર બેંકને ફોન કરવો.",
          "બ્લૉક થવાનાં ઘણાં કારણ હોય. હું પોતે શાખામાં જઈને બેંક પાસેથી ખાતરી કરીશ, ફોન કરનારને કંઈ નહીં કહું.",
        ],
        partial: ["ખાતું KYC બાકી હોય તો બ્લૉક થઈ શકે."],
        wrong: ["OTP આપવાથી ખાતું ખુલી જાય.", "મેસેજમાં આપેલા નંબર પર ફોન કરવો."],
      },
    },
    recall: [
      {
        id: "blocked-recall-action",
        question: "'તમારું ખાતું બ્લૉક થશે' એવો ફોન આવે, તો તમે કોનો સંપર્ક કરશો?",
        rubricPointIds: ["verify-yourself"],
        modelAnswer: "પાસબુક પરના નંબર પર હું પોતે બેંકને ફોન કરીશ.",
      },
      {
        id: "blocked-recall-causes",
        question: "ખાતું સાચે બ્લૉક થાય તો તેનું એક કારણ કહો.",
        rubricPointIds: ["many-causes"],
        modelAnswer: "KYC બાકી હોય તો.",
      },
    ],
    safetyNotes: [
      "ખાતું બચાવવાના નામે OTP, PIN કે પૈસા ક્યારેય ન આપો.",
      "મેસેજમાં આપેલા નંબર કે લિંકનો ઉપયોગ ન કરો.",
      "છેતરપિંડી થઈ હોય તો 1930 પર ફોન કરો અથવા cybercrime.gov.in પર ફરિયાદ કરો.",
    ],
    voiceAnswer:
      "ખાતું જુદાં જુદાં કારણોસર બ્લૉક થઈ શકે છે, જેમ કે KYC બાકી હોય કે અજાણી પ્રવૃત્તિ થઈ હોય. કોઈ ફોન કરીને કહે કે તમારું ખાતું બ્લૉક થશે, તો ગભરાશો નહીં. પાસબુક કે કાર્ડ પરના નંબર પર તમે પોતે બેંકને ફોન કરો.",
    lastChecked: null,
    reviewed: false,
    reviewStatus: "draft",
  },
  en: {
    id: "account-blocked",
    title: "Account blocked",
    tagline: "Don't panic. Check for yourself.",
    definition:
      "A blocked or frozen account temporarily can't be used for transactions. There can be several causes, and the fix depends on the cause.",
    simple:
      "An account can be blocked because KYC is pending, there was unusual activity, a wrong PIN was entered many times, it wasn't used for a long time, or a court or tax order. Scammers also threaten 'your account will be blocked' to scare people. So call your bank yourself, using the number on your passbook or card.",
    analogy:
      "A blocked account is like a gas connection being stopped: a bill is due, papers are missing, or something looks wrong. If a stranger at the door says 'pay me or your gas stops', you call the gas agency directly.",
    story:
      "Maniben got a call: 'Your account will be blocked tonight. Tell me the OTP to save it.' She panicked, then remembered. She hung up and called the number on her passbook. The bank said nothing was wrong with her account. The caller was a scammer.",
    alternatives: [
      "Fear is a scammer's tool. When you hear 'do it now or else', pause. A real bank gives you time to think.",
      "Even if an account really is blocked, it isn't unblocked by sharing an OTP, clicking a link or sending money. Only the bank can tell you the fix.",
    ],
    facts: [
      "Accounts get blocked for many reasons: KYC, unusual activity, wrong PINs, a dormant account, a court or tax order.",
      "Banks never ask for an OTP, PIN or money to keep your account open.",
      "To check, use only the number on your passbook, card or the bank's official app.",
    ],
    misunderstandings: [
      { myth: "The caller can unblock my account right away.", truth: "Only the bank can find the cause and fix it. An OTP or payment on a call doesn't unblock anything." },
      { myth: "It's safe to call the number given in the message.", truth: "That number may belong to the scammer. Use the number on your passbook or card." },
    ],
    scenario: {
      situation: "A message says: 'Your account will be blocked in 2 hours. Call this number now.'",
      question: "What will you do?",
      safeAnswer: "I won't panic. I'll call my bank myself on the passbook number, not the number in the message.",
    },
    teachBack: {
      question: "In your own words: if someone says your account will be blocked, what should you understand and do?",
      rubric: [
        {
          id: "many-causes",
          label: "An account block can have several causes",
          required: true,
          keywords: [["reason"], ["cause"], ["kyc"], ["unusual"], ["dormant"], ["wrong pin"], ["court"], ["tax"]],
          explainIfMissing:
            "A block isn't always a scam, and it isn't always real. Like a fever, it can have many causes, and only the bank can tell you which one.",
        },
        {
          id: "verify-yourself",
          label: "Contact the bank yourself on a trusted number",
          required: true,
          keywords: [
            ["call the bank"], ["call my bank"], ["call your bank"], ["contact the bank"], ["contact my bank"], ["contact your bank"],
            ["visit the branch"], ["go to the branch"], ["passbook"], ["official app"], ["number on the card"], ["branch"],
          ],
          explainIfMissing:
            "You choose the number, not the caller. The number printed on your passbook or card is trustworthy because the bank gave it to you.",
        },
        {
          id: "dont-panic",
          label: "Threats and urgency can be a scam sign",
          required: false,
          keywords: [["panic"], ["scam"], ["fraud"], ["threat"], ["pressure"], ["hurry"], ["scare"]],
          explainIfMissing: "'Do it right now' is pressure. When you feel pressure, pausing is the safest step.",
        },
      ],
      misconceptions: [
        {
          id: "unblock-by-otp",
          patterns: [["give", "otp", "unblock"], ["share", "otp", "unblock"], ["click the link", "unblock"], ["pay", "to unblock"], ["caller", "can unblock"]],
          correction: "Accounts aren't unblocked by an OTP, a link or a payment. Only the bank can tell you the fix.",
        },
        {
          id: "call-message-number",
          patterns: [["call the number in the message"], ["call back the same number"], ["call the number they gave"], ["call the number given in the message"]],
          correction: "The number in a message may belong to a scammer. Use the number on your passbook or card.",
        },
      ],
      examples: {
        good: [
          "An account can be blocked for many reasons, like pending KYC. I should not panic and should call my bank on the passbook number.",
          "There could be a real cause, or it could be a scam. I will go to the branch and check with the bank myself.",
        ],
        partial: ["Accounts can get blocked if KYC is pending."],
        wrong: ["I should give the OTP so the caller can unblock my account.", "I will call the number in the message right away."],
      },
    },
    recall: [
      {
        id: "blocked-recall-action",
        question: "Someone calls saying your account will be blocked. Who do you contact?",
        rubricPointIds: ["verify-yourself"],
        modelAnswer: "I call my bank myself on the number on my passbook.",
      },
      {
        id: "blocked-recall-causes",
        question: "Name one real reason an account might be blocked.",
        rubricPointIds: ["many-causes"],
        modelAnswer: "If KYC is pending.",
      },
    ],
    safetyNotes: [
      "Never give an OTP, PIN or money to 'save' your account.",
      "Don't use numbers or links from the message.",
      "If you've been defrauded, call 1930 or report at cybercrime.gov.in.",
    ],
    voiceAnswer:
      "An account can be blocked for different reasons, such as pending KYC or unusual activity. If someone calls saying your account will be blocked, don't panic. Call your bank yourself, using the number on your passbook or card.",
    lastChecked: null,
    reviewed: false,
    reviewStatus: "draft",
  },
};
