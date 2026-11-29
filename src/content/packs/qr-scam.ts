// QR code scam pack. Draft: needs native Gujarati and banking review.
import type { ConceptPack } from "../schema";
import { RECEIVE_NEEDS_NOTHING_EN, RECEIVE_NEEDS_NOTHING_GU } from "./keywords";

export const QR_SCAM_VOICE = {
  gu: "QR કોડ સ્કેન કરવો એ પૈસા ચૂકવવા માટે હોય છે. કોઈ કહે કે 'આ QR સ્કેન કરો તો તમને પૈસા મળશે', તો તે છેતરપિંડી છે. પૈસા મેળવવા QR સ્કેન કે PIN ની ક્યારેય જરૂર નથી.",
  en: "Scanning a QR code is for paying money. If someone says 'scan this QR and you'll receive money', it is a scam. You never need to scan a QR or enter a PIN to receive money.",
};

export const qrScamPack: Record<"gu" | "en", ConceptPack> = {
  gu: {
    id: "qr-scam",
    title: "QR કોડની છેતરપિંડી",
    tagline: "QR સ્કેન એટલે ચૂકવણી",
    definition: "QR કોડ એ ચૂકવણીનું સરનામું છે. સ્કેન કરીને PIN નાખો એટલે પૈસા તમારા ખાતામાંથી જાય છે.",
    simple:
      "દુકાનમાં QR કોડ સ્કેન કરીને આપણે પૈસા ચૂકવીએ છીએ. QR હંમેશાં પૈસા આપવા માટે છે, લેવા માટે નહીં. કોઈ QR મોકલીને કહે 'સ્કેન કરો તો પૈસા મળશે', તો સ્કેન ન કરો.",
    analogy:
      "QR કોડ દુકાનના ગલ્લા જેવો છે. ગલ્લામાં તમે પૈસા નાખો છો, ગલ્લો તમને પૈસા નથી આપતો. કોઈ કહે 'ગલ્લામાં હાથ નાખો તો પૈસા મળશે', તો તે છેતરે છે.",
    story:
      "મીનાબેન ઓનલાઇન સાડી વેચતાં હતાં. એક ગ્રાહકે WhatsApp પર QR મોકલ્યો: 'એડવાન્સના પૈસા મેળવવા આ સ્કેન કરીને PIN નાખો.' મીનાબેને સ્ક્રીન પર જોયું, ત્યાં '₹8,000 ચૂકવો' લખ્યું હતું. તેમણે સ્કેન બંધ કર્યું અને ગ્રાહકને પોતાનો UPI નંબર આપ્યો.",
    alternatives: [
      "સ્કેન કર્યા પછી સ્ક્રીન PIN માંગે, તો તે હંમેશાં તમારા ખાતામાંથી પૈસા મોકલવા માટે છે.",
      "પૈસા મેળવવા માટે સામેવાળાને તમારો UPI ID કે નંબર આપો. તમારે કશું સ્કેન કરવાનું નથી.",
    ],
    facts: [
      "QR કોડ સ્કેન કરીને PIN નાખો એટલે ચૂકવણી થાય છે.",
      "પૈસા મેળવવા માટે QR સ્કેન કે PIN ની જરૂર નથી.",
      "દુકાનમાં QR ચોંટાડેલો હોય તો પણ સ્કેન કર્યા પછી નામ અને રકમ જોઈને જ PIN નાખો.",
    ],
    misunderstandings: [
      { myth: "QR સ્કેન કરવાથી પૈસા મળે.", truth: "QR સ્કેન કરવાથી પૈસા જાય છે. તે ચૂકવણી માટે છે." },
      { myth: "ખરીદનાર QR મોકલે તો તે પૈસા આપવા માટે છે.", truth: "ખરીદનારે તમારો QR સ્કેન કરવાનો હોય, તમારે તેનો નહીં." },
    ],
    scenario: {
      situation: "ઓનલાઇન ખરીદનાર QR મોકલીને કહે છે: 'પૈસા મેળવવા આ સ્કેન કરો.'",
      question: "તમે શું કરશો?",
      safeAnswer: "સ્કેન નહીં કરું. QR ચૂકવણી માટે છે. પૈસા મેળવવા માટે સ્કેનની જરૂર નથી, હું મારો UPI ID આપીશ.",
    },
    teachBack: {
      question: "તમારા શબ્દોમાં કહો: QR કોડ સ્કેન કરવાથી શું થાય, અને પૈસા મેળવવા શું કરવું પડે?",
      rubric: [
        {
          id: "qr-pays",
          label: "QR સ્કેન કરીને PIN નાખવાથી પૈસા જાય",
          required: true,
          keywords: [["ચૂકવ"], ["પેમેન્ટ"], ["પૈસા જાય"], ["પૈસા જશે"], ["પૈસા જતા"], ["ખાતામાંથી"], ["કપાય"], ["કપાઈ"], ["payment"]],
          explainIfMissing: "QR કોડ સ્કેન કરીને PIN નાખો એટલે તમે ચૂકવણી કરો છો. પૈસા તમારા ખાતામાંથી જાય છે.",
        },
        {
          id: "no-scan-receive",
          label: "પૈસા મેળવવા સ્કેન કે PIN ની જરૂર નથી",
          required: true,
          keywords: RECEIVE_NEEDS_NOTHING_GU,
          explainIfMissing: "પૈસા મેળવવા માટે તમારે કશું સ્કેન કરવાનું કે PIN નાખવાનો નથી. તમારો UPI ID આપો એટલું પૂરતું છે.",
        },
        {
          id: "check-screen",
          label: "PIN નાખતાં પહેલાં નામ અને રકમ જુઓ",
          required: false,
          keywords: [["રકમ"], ["નામ જો"], ["સ્ક્રીન"]],
          explainIfMissing: "સ્કેન કર્યા પછી સ્ક્રીન પર નામ અને રકમ વાંચો. શંકા હોય તો PIN ન નાખો.",
        },
      ],
      misconceptions: [
        {
          id: "scan-to-receive",
          patterns: [["સ્કેન કરવાથી પૈસા મળે"], ["સ્કેન કરો તો પૈસા મળે"], ["સ્કેન કરીને પૈસા મેળવ"], ["qr થી પૈસા મળે"]],
          correction: "QR સ્કેન કરવાથી પૈસા મળતા નથી, જાય છે. પૈસા મેળવવા સ્કેનની જરૂર નથી.",
        },
      ],
      examples: {
        good: [
          "QR સ્કેન કરીને PIN નાખું તો પૈસા મારા ખાતામાંથી જાય. પૈસા મેળવવા સ્કેનની જરૂર નથી.",
          "QR ચૂકવવા માટે હોય. પૈસા મેળવવા માટે ક્યારેય સ્કેન નહીં કરું, મારો UPI ID આપીશ.",
        ],
        partial: ["QR સ્કેન કરું તો પેમેન્ટ થાય."],
        wrong: ["QR સ્કેન કરવાથી પૈસા મળે છે.", "ખરીદનારનો QR સ્કેન કરીને પૈસા મેળવવાના."],
      },
    },
    recall: [
      {
        id: "qr-recall-scan",
        question: "QR કોડ સ્કેન કરીને PIN નાખો ત્યારે શું થાય?",
        rubricPointIds: ["qr-pays"],
        modelAnswer: "હું પૈસા ચૂકવું છું, પૈસા મારા ખાતામાંથી જાય છે.",
      },
      {
        id: "qr-recall-receive",
        question: "ખરીદનાર કહે 'પૈસા મેળવવા મારો QR સ્કેન કરો'. શું આ સાચું છે?",
        rubricPointIds: ["no-scan-receive"],
        modelAnswer: "ના, પૈસા મેળવવા સ્કેનની જરૂર નથી.",
      },
    ],
    safetyNotes: [
      "પૈસા મેળવવા માટે QR સ્કેન ન કરો અને PIN ન નાખો.",
      "સ્કેન કર્યા પછી નામ અને રકમ વાંચીને જ PIN નાખો.",
      "પૈસા ગયા હોય તો તરત 1930 પર ફોન કરો અથવા cybercrime.gov.in પર ફરિયાદ કરો.",
    ],
    voiceAnswer: QR_SCAM_VOICE.gu,
    reviewed: false,
    reviewStatus: "draft",
  },
  en: {
    id: "qr-scam",
    title: "QR code scams",
    tagline: "Scanning a QR means paying",
    definition: "A QR code is an address for paying. Scanning it and entering your PIN sends money from your account.",
    simple:
      "At a shop we scan a QR code to pay. A QR code is always for giving money, not for getting it. If someone sends you a QR and says 'scan this to receive money', don't scan it.",
    analogy:
      "A QR code is like a shop's cash box. You put money into it; it never gives money back to you. If someone says 'put your hand in the cash box to get paid', they are tricking you.",
    story:
      "Meenaben sold sarees online. A customer sent a QR on WhatsApp: 'Scan this and enter your PIN to receive the advance.' Meenaben looked at the screen. It said 'Pay ₹8,000'. She stopped and gave the customer her own UPI ID instead.",
    alternatives: [
      "If the screen asks for your PIN after scanning, it is always to send money from your account.",
      "To receive money, give the other person your UPI ID or number. You never have to scan anything.",
    ],
    facts: [
      "Scanning a QR code and entering your PIN makes a payment.",
      "You never need to scan a QR or enter a PIN to receive money.",
      "Even at a shop, check the name and amount on screen before entering your PIN.",
    ],
    misunderstandings: [
      { myth: "Scanning a QR code brings money in.", truth: "Scanning a QR code sends money out. It is for paying." },
      { myth: "If the buyer sends a QR, it's for paying you.", truth: "The buyer should scan your QR, not the other way round." },
    ],
    scenario: {
      situation: "An online buyer sends a QR and says: 'Scan this to receive your payment.'",
      question: "What will you do?",
      safeAnswer: "I won't scan it. QR codes are for paying. Receiving money needs no scan; I'll share my UPI ID instead.",
    },
    teachBack: {
      question: "In your own words: what happens when you scan a QR code, and what do you need to do to receive money?",
      rubric: [
        {
          id: "qr-pays",
          label: "Scanning a QR and entering a PIN sends money",
          required: true,
          keywords: [["pay"], ["payment"], ["money goes"], ["money leaves"], ["sends money"], ["debited"], ["deducted"], ["from my account"]],
          explainIfMissing: "Scanning a QR and entering your PIN means you are paying. Money leaves your account.",
        },
        {
          id: "no-scan-receive",
          label: "Receiving money needs no scan or PIN",
          required: true,
          keywords: RECEIVE_NEEDS_NOTHING_EN,
          explainIfMissing: "You never need to scan anything or enter a PIN to receive money. Sharing your UPI ID is enough.",
        },
        {
          id: "check-screen",
          label: "Check the name and amount before entering a PIN",
          required: false,
          keywords: [["amount"], ["check the name"], ["screen"]],
          explainIfMissing: "After scanning, read the name and amount on screen. If in doubt, don't enter your PIN.",
        },
      ],
      misconceptions: [
        {
          id: "scan-to-receive",
          patterns: [["scan it to receive"], ["scan to receive"], ["scan to get"], ["scanning brings"], ["scanning gives"], ["scan their qr to get"]],
          correction: "Scanning a QR never brings money in; it sends money out. Receiving needs no scan.",
        },
      ],
      examples: {
        good: [
          "Scanning a QR and entering my PIN sends money from my account. To receive money I never need a QR.",
          "A QR is for payment. When receiving money there is no need to scan; I'll give my UPI ID.",
        ],
        partial: ["When I scan a QR I make a payment."],
        wrong: ["You scan to receive the money.", "Scanning gives you the money from the buyer."],
      },
    },
    recall: [
      {
        id: "qr-recall-scan",
        question: "What happens when you scan a QR code and enter your PIN?",
        rubricPointIds: ["qr-pays"],
        modelAnswer: "I pay. Money leaves my account.",
      },
      {
        id: "qr-recall-receive",
        question: "A buyer says 'scan my QR to get your money'. Is that right?",
        rubricPointIds: ["no-scan-receive"],
        modelAnswer: "No. To receive money I never need to scan anything.",
      },
    ],
    safetyNotes: [
      "Never scan a QR or enter a PIN to receive money.",
      "Read the name and amount after scanning before you enter your PIN.",
      "If money is gone, call 1930 at once or report at cybercrime.gov.in.",
    ],
    voiceAnswer: QR_SCAM_VOICE.en,
    reviewed: false,
    reviewStatus: "draft",
  },
};
