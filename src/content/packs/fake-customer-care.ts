// Fake customer-care number pack. Draft: needs native Gujarati and banking review.
import type { ConceptPack } from "../schema";

export const FAKE_CUSTOMER_CARE_VOICE = {
  gu: "ગૂગલ કે સોશિયલ મીડિયા પર મળેલો કસ્ટમર કેર નંબર ખોટો હોઈ શકે. બેંકનો નંબર ફક્ત કાર્ડની પાછળ, પાસબુકમાં કે બેંકની સત્તાવાર ઍપમાંથી લો. સાચો કસ્ટમર કેર ક્યારેય OTP, PIN નથી માંગતો કે ઍપ નાખવાનું નથી કહેતો.",
  en: "A customer care number found on Google or social media can be fake. Take your bank's number only from the back of your card, your passbook or the bank's official app. Real customer care never asks for your OTP or PIN, or asks you to install an app.",
};

export const fakeCustomerCarePack: Record<"gu" | "en", ConceptPack> = {
  gu: {
    id: "fake-customer-care",
    title: "ખોટો કસ્ટમર કેર નંબર",
    tagline: "નંબર ક્યાંથી લીધો તે મહત્વનું",
    definition: "ખોટો કસ્ટમર કેર નંબર એ છેતરનારે ઇન્ટરનેટ પર મૂકેલો નંબર છે, જે બેંક કે કંપનીનો હોવાનો દેખાવ કરે છે.",
    simple:
      "ઘણા લોકો ગૂગલ પર 'બેંક કસ્ટમર કેર' શોધે છે. ત્યાં છેતરનારાઓ પોતાના નંબર મૂકે છે. બેંકનો નંબર ફક્ત કાર્ડની પાછળ, પાસબુકમાં કે બેંકની સત્તાવાર ઍપમાંથી લો. સાચો કસ્ટમર કેર ક્યારેય OTP કે PIN નથી માંગતો.",
    analogy:
      "ગૂગલ પરથી નંબર લેવો એટલે રસ્તે કોઈને પૂછવું 'બેંક ક્યાં છે?' અને તે તમને પોતાની દુકાને લઈ જાય. પાસબુક પરનો નંબર એટલે બેંકે પોતે આપેલું સરનામું.",
    story:
      "લતાબેનના ખાતામાંથી ખોટા પૈસા કપાયા. તેમણે ગૂગલ પર નંબર શોધીને ફોન કર્યો. સામેવાળાએ કહ્યું: 'રિફંડ માટે UPI PIN નાખો.' લતાબેનને શંકા ગઈ. તેમણે ફોન મૂક્યો અને પાસબુક પરના નંબર પર ફોન કર્યો. સાચી બેંકે કહ્યું: 'અમે ક્યારેય PIN નથી માંગતા.'",
    alternatives: [
      "ગૂગલ પર સૌથી ઉપર દેખાતો નંબર પણ ખોટો હોઈ શકે. નંબર હંમેશાં કાર્ડ, પાસબુક કે સત્તાવાર ઍપમાંથી જ લો.",
      "કસ્ટમર કેર OTP, PIN માંગે, ઍપ ઇન્સ્ટોલ કરાવે કે 'રિફંડ' માટે પૈસા મોકલવાનું કહે, તો તે ખોટો છે. ફોન મૂકી દો.",
    ],
    facts: [
      "ઇન્ટરનેટ અને સોશિયલ મીડિયા પર ખોટા હેલ્પલાઇન નંબર સામાન્ય છે.",
      "બેંકનો સાચો નંબર કાર્ડની પાછળ, પાસબુકમાં અને સત્તાવાર ઍપ કે વેબસાઇટ પર હોય છે.",
      "સાચો કસ્ટમર કેર OTP, PIN કે પાસવર્ડ નથી માંગતો.",
    ],
    misunderstandings: [
      { myth: "ગૂગલ પર મળે તે નંબર સાચો જ હોય.", truth: "ગૂગલ પરનો નંબર ખોટો હોઈ શકે. કાર્ડ કે પાસબુક પરનો નંબર વાપરો." },
      { myth: "કસ્ટમર કેર રિફંડ માટે PIN માંગી શકે.", truth: "સાચો કસ્ટમર કેર ક્યારેય PIN કે OTP નથી માંગતો." },
    ],
    scenario: {
      situation: "તમે ગૂગલ પરથી નંબર શોધીને ફોન કર્યો. સામેવાળો કહે છે: 'સમસ્યા ઉકેલવા આ ઍપ ઇન્સ્ટોલ કરો.'",
      question: "તમે શું કરશો?",
      safeAnswer: "ઍપ નહીં નાખું. ફોન મૂકીને કાર્ડ કે પાસબુક પરના નંબર પર બેંકને ફોન કરીશ.",
    },
    teachBack: {
      question: "તમારા શબ્દોમાં કહો: બેંકનો સાચો નંબર ક્યાંથી લેવો, અને સાચો કસ્ટમર કેર શું ક્યારેય નથી માંગતો?",
      rubric: [
        {
          id: "official-number",
          label: "નંબર કાર્ડ, પાસબુક કે સત્તાવાર ઍપમાંથી જ લેવો",
          required: true,
          keywords: [["કાર્ડ"], ["પાસબુક"], ["સત્તાવાર"], ["ઓફિશિયલ"], ["official"]],
          explainIfMissing: "બેંકનો નંબર ફક્ત કાર્ડની પાછળ, પાસબુકમાં કે બેંકની સત્તાવાર ઍપમાંથી લો, ગૂગલ પરથી નહીં.",
        },
        {
          id: "never-asks-secrets",
          label: "સાચો કસ્ટમર કેર OTP, PIN નથી માંગતો",
          required: true,
          keywords: [["otp", "નથી"], ["pin", "નથી"], ["otp", "નહીં"], ["pin", "નહીં"], ["ક્યારેય નથી માંગ"]],
          explainIfMissing: "સાચો કસ્ટમર કેર ક્યારેય OTP, PIN કે પાસવર્ડ નથી માંગતો, અને ઍપ નાખવાનું નથી કહેતો.",
        },
        {
          id: "hang-up",
          label: "શંકા લાગે તો ફોન મૂકી દેવો",
          required: false,
          keywords: [["ફોન મૂક"], ["ફોન કાપ"]],
          explainIfMissing: "શંકા લાગે તો ફોન મૂકી દો અને સાચા નંબર પર પોતે ફોન કરો.",
        },
      ],
      misconceptions: [
        {
          id: "trust-search",
          patterns: [["ગૂગલ પર મળે તે સાચો"], ["ગૂગલ પરનો નંબર સાચો"], ["ગૂગલનો નંબર ચાલે"], ["ઇન્ટરનેટ પરનો નંબર સાચો"]],
          correction: "ગૂગલ કે ઇન્ટરનેટ પરનો નંબર ખોટો હોઈ શકે. ફક્ત કાર્ડ, પાસબુક કે સત્તાવાર ઍપ પરનો નંબર વાપરો.",
        },
      ],
      examples: {
        good: [
          "બેંકનો નંબર કાર્ડ કે પાસબુકમાંથી લઈશ. સાચો કસ્ટમર કેર ક્યારેય OTP કે PIN નથી માંગતો.",
          "સત્તાવાર ઍપમાંથી જ નંબર લેવો. કોઈ PIN માંગે તો હું PIN નહીં આપું અને ફોન મૂકી દઈશ.",
        ],
        partial: ["બેંકનો નંબર પાસબુકમાંથી લેવો."],
        wrong: ["ગૂગલ પર મળે તે સાચો નંબર હોય.", "ગૂગલ પરનો નંબર સાચો જ હોય, ત્યાં ફોન કરી શકાય."],
      },
    },
    recall: [
      {
        id: "care-recall-number",
        question: "બેંકનો કસ્ટમર કેર નંબર તમે ક્યાંથી લેશો?",
        rubricPointIds: ["official-number"],
        modelAnswer: "કાર્ડની પાછળથી કે પાસબુકમાંથી.",
      },
      {
        id: "care-recall-secrets",
        question: "કસ્ટમર કેર રિફંડ માટે OTP માંગે તો શું સમજવું?",
        rubricPointIds: ["never-asks-secrets"],
        modelAnswer: "સાચો કસ્ટમર કેર OTP નથી માંગતો, એ ખોટો છે.",
      },
    ],
    safetyNotes: [
      "બેંકનો નંબર ફક્ત કાર્ડ, પાસબુક કે સત્તાવાર ઍપમાંથી લો.",
      "કસ્ટમર કેર OTP, PIN માંગે કે ઍપ નાખવાનું કહે તો ફોન મૂકી દો.",
      "પૈસા ગયા હોય તો તરત 1930 પર ફોન કરો અથવા cybercrime.gov.in પર ફરિયાદ કરો.",
    ],
    voiceAnswer: FAKE_CUSTOMER_CARE_VOICE.gu,
    reviewed: false,
    reviewStatus: "draft",
  },
  en: {
    id: "fake-customer-care",
    title: "Fake customer care numbers",
    tagline: "Where you got the number matters",
    definition: "A fake customer care number is one a fraudster puts online, pretending to be a bank or company helpline.",
    simple:
      "Many people search Google for 'bank customer care'. Fraudsters put their own numbers there. Take your bank's number only from the back of your card, your passbook or the bank's official app. Real customer care never asks for your OTP or PIN.",
    analogy:
      "Taking a number from Google is like asking a stranger on the road 'where's the bank?' and being led to his own shop. The number on your passbook is the address the bank gave you itself.",
    story:
      "Money was wrongly debited from Lataben's account. She searched Google for a number and called it. The man said: 'Enter your UPI PIN to get the refund.' Lataben felt something was wrong. She hung up and called the number in her passbook. The real bank said: 'We never ask for your PIN.'",
    alternatives: [
      "Even the top number on Google can be fake. Always take the number from your card, passbook or the official app.",
      "If customer care asks for an OTP or PIN, makes you install an app, or asks you to send money for a 'refund', it's fake. Hang up.",
    ],
    facts: [
      "Fake helpline numbers are common on the internet and social media.",
      "Your bank's real number is on your card, in your passbook and on its official app or website.",
      "Real customer care does not ask for your OTP, PIN or password.",
    ],
    misunderstandings: [
      { myth: "A number on Google must be genuine.", truth: "A number on Google can be fake. Use the number on your card or passbook." },
      { myth: "Customer care may need your PIN for a refund.", truth: "Real customer care never asks for your PIN or OTP." },
    ],
    scenario: {
      situation: "You called a number you found on Google. The person says: 'Install this app so I can fix the problem.'",
      question: "What will you do?",
      safeAnswer: "I won't install anything. I'll hang up and call the number on my card or passbook.",
    },
    teachBack: {
      question: "In your own words: where should you get your bank's number, and what does real customer care never ask for?",
      rubric: [
        {
          id: "official-number",
          label: "Take the number only from your card, passbook or official app",
          required: true,
          keywords: [["card"], ["passbook"], ["official"], ["bank's website"]],
          explainIfMissing: "Take your bank's number only from the back of your card, your passbook or the bank's official app, not from Google.",
        },
        {
          id: "never-asks-secrets",
          label: "Real customer care never asks for an OTP or PIN",
          required: true,
          keywords: [["never", "otp"], ["never", "pin"], ["not ask", "otp"], ["not ask", "pin"], ["don't ask", "otp"], ["don't ask", "pin"], ["never ask"]],
          explainIfMissing: "Real customer care never asks for your OTP, PIN or password, and never asks you to install an app.",
        },
        {
          id: "hang-up",
          label: "Hang up if anything feels wrong",
          required: false,
          keywords: [["hang up"], ["cut the call"]],
          explainIfMissing: "If something feels wrong, hang up and call the real number yourself.",
        },
      ],
      misconceptions: [
        {
          id: "trust-search",
          patterns: [["number on google is real"], ["number on google is genuine"], ["google number is fine"], ["trust the number on google"], ["first result is safe"]],
          correction: "A number on Google or the internet can be fake. Use only the number on your card, passbook or official app.",
        },
      ],
      examples: {
        good: [
          "I'll take the number from my card or passbook. Real customer care will never ask for my OTP or PIN.",
          "Only the official app has the right number. If someone asks for my PIN I'll hang up, because real care will never ask for a PIN.",
        ],
        partial: ["I'll use the number in my passbook."],
        wrong: ["The number on Google is real, so I can call it.", "I trust the number on Google."],
      },
    },
    recall: [
      {
        id: "care-recall-number",
        question: "Where will you get your bank's customer care number?",
        rubricPointIds: ["official-number"],
        modelAnswer: "From the back of my card or my passbook.",
      },
      {
        id: "care-recall-secrets",
        question: "Customer care asks for your OTP to give a refund. What does that tell you?",
        rubricPointIds: ["never-asks-secrets"],
        modelAnswer: "Real customer care would never ask for my OTP, so it's fake.",
      },
    ],
    safetyNotes: [
      "Take your bank's number only from your card, passbook or official app.",
      "If customer care asks for an OTP or PIN, or to install an app, hang up.",
      "If money is gone, call 1930 at once or report at cybercrime.gov.in.",
    ],
    voiceAnswer: FAKE_CUSTOMER_CARE_VOICE.en,
    reviewed: false,
    reviewStatus: "draft",
  },
};
