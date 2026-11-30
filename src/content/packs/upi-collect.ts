// UPI collect request pack. Draft: needs native Gujarati and banking review.
// lastChecked 2026-11-30: NPCI stopped P2P collect requests from 1 Oct 2025 (news reports of the NPCI circular, Aug 2025).
import type { ConceptPack } from "../schema";
import { RECEIVE_NEEDS_NOTHING_EN, RECEIVE_NEEDS_NOTHING_GU } from "./keywords";

import { UPI_COLLECT_VOICE } from "../scamVoice";
export { UPI_COLLECT_VOICE };

export const upiCollectPack: Record<"gu" | "en", ConceptPack> = {
  gu: {
    id: "upi-collect",
    title: "UPI કલેક્ટ રિક્વેસ્ટ",
    tagline: "મંજૂર કરો એટલે પૈસા જાય",
    definition: "કલેક્ટ રિક્વેસ્ટ એ UPI પર પૈસાની માંગણી છે. તમે મંજૂર કરો તો પૈસા તમારા ખાતામાંથી જાય છે. 1 ઓક્ટોબર 2025 થી NPCI એ વ્યક્તિથી વ્યક્તિની કલેક્ટ રિક્વેસ્ટ બંધ કરી છે, પણ વેપારીઓ હજી મોકલી શકે છે.",
    simple:
      "UPI ઍપમાં 'પેમેન્ટ રિક્વેસ્ટ' એટલે કોઈ તમારી પાસે પૈસા માંગે છે. 1 ઓક્ટોબર 2025 થી કોઈ વ્યક્તિ આવી રિક્વેસ્ટ મોકલી શકતી નથી, પણ વેપારી મોકલી શકે છે, અને ઠગ વેપારી ખાતાં, QR કોડ અને ખોટી 'Pay' સ્ક્રીન વાપરે છે. તમે 'મંજૂર' કે 'Pay' દબાવો અને PIN નાખો, તો પૈસા તમારા ખાતામાંથી જાય છે. પૈસા મેળવવા કંઈ કરવાની જરૂર નથી.",
    analogy:
      "કલેક્ટ રિક્વેસ્ટ દુકાનદારે આપેલા બિલ જેવી છે. બિલ પર સહી કરો એટલે તમે પૈસા ચૂકવો છો. કોઈ કહે 'આ બિલ પર સહી કરો તો તમને પૈસા મળશે', તો તે ખોટું બોલે છે.",
    story:
      "રમેશભાઈએ જૂનું કબાટ ઓનલાઇન વેચવા મૂક્યું. એક 'ખરીદનાર'એ કહ્યું: 'મેં પૈસા મોકલવાની રિક્વેસ્ટ મોકલી છે, મંજૂર કરીને PIN નાખો.' રમેશભાઈએ ધ્યાનથી જોયું. સ્ક્રીન પર લખ્યું હતું '₹15,000 ચૂકવો'. તેમણે રિક્વેસ્ટ નકારી દીધી. પૈસા મેળવવા PIN ક્યારેય નથી જોઈતો, એ તેમને યાદ હતું.",
    alternatives: [
      "UPI માં પૈસા આવે ત્યારે તમારે કંઈ કરવાનું નથી, તે સીધા ખાતામાં જમા થાય છે. જે સ્ક્રીન PIN માંગે, તે હંમેશાં પૈસા મોકલવા માટે હોય છે.",
      "રિક્વેસ્ટ પર 'ચૂકવો' કે 'Pay' લખ્યું હોય તો તે પૈસા બહાર જવાની વાત છે. ઓળખતા ન હો તેવી રિક્વેસ્ટ 'નકારો' દબાવીને બંધ કરો.",
    ],
    facts: [
      "કલેક્ટ રિક્વેસ્ટ મંજૂર કરવાથી પૈસા તમારા ખાતામાંથી જાય છે.",
      "પૈસા મેળવવા માટે UPI PIN ક્યારેય જરૂરી નથી.",
      "અજાણી રિક્વેસ્ટ તમે નકારી શકો છો. નકારવાથી કોઈ નુકસાન નથી.",
      "1 ઓક્ટોબર 2025 થી NPCI એ વ્યક્તિથી વ્યક્તિની કલેક્ટ રિક્વેસ્ટ બંધ કરી છે. વેપારીની રિક્વેસ્ટ, QR કોડ અને ખોટી 'Pay' સ્ક્રીન દ્વારા છેતરપિંડી હજી થાય છે.",
    ],
    misunderstandings: [
      { myth: "રિક્વેસ્ટ મંજૂર કરવાથી પૈસા મળે છે.", truth: "મંજૂર કરવાથી પૈસા જાય છે, મળતા નથી." },
      { myth: "રિફંડ કે ઇનામ મેળવવા PIN નાખવો પડે.", truth: "પૈસા મેળવવા PIN ક્યારેય નથી જોઈતો. આવું કહે તે છેતરપિંડી છે." },
    ],
    scenario: {
      situation: "OLX પર સામાન વેચતી વખતે ખરીદનાર કહે છે: 'મેં રિક્વેસ્ટ મોકલી છે, મંજૂર કરો તો પૈસા આવી જશે.'",
      question: "તમે શું કરશો?",
      safeAnswer: "રિક્વેસ્ટ નકારીશ. પૈસા મેળવવા મંજૂરી કે PIN ની જરૂર નથી. મંજૂર કરું તો પૈસા મારા ખાતામાંથી જાય.",
    },
    teachBack: {
      question: "તમારા શબ્દોમાં કહો: કલેક્ટ રિક્વેસ્ટ મંજૂર કરવાથી શું થાય, અને પૈસા મેળવવા શું જોઈએ?",
      rubric: [
        {
          id: "approve-sends",
          label: "મંજૂર કરવાથી પૈસા તમારા ખાતામાંથી જાય",
          required: true,
          keywords: [["પૈસા જાય"], ["પૈસા જશે"], ["પૈસા જતા"], ["ખાતામાંથી"], ["કપાય"], ["કપાઈ"], ["કપાશે"], ["ચૂકવ"], ["paisa jay"]],
          explainIfMissing: "રિક્વેસ્ટ મંજૂર કરો અને PIN નાખો એટલે તમે પૈસા ચૂકવો છો. પૈસા તમારા ખાતામાંથી સામેવાળાને જાય છે.",
        },
        {
          id: "no-pin-receive",
          label: "પૈસા મેળવવા મંજૂરી કે PIN ની જરૂર નથી",
          required: true,
          keywords: RECEIVE_NEEDS_NOTHING_GU,
          explainIfMissing: "પૈસા આવે ત્યારે તે સીધા જમા થાય છે. પૈસા મેળવવા માટે ક્યારેય PIN કે મંજૂરીની જરૂર નથી.",
        },
        {
          id: "decline",
          label: "અજાણી રિક્વેસ્ટ નકારો",
          required: false,
          keywords: [["નકાર"], ["રદ"], ["reject"], ["decline"]],
          explainIfMissing: "ઓળખતા ન હો તેવી રિક્વેસ્ટ 'નકારો' દબાવીને બંધ કરી દો.",
        },
      ],
      misconceptions: [
        {
          id: "approve-to-receive",
          patterns: [["મંજૂર કરવાથી પૈસા મળે"], ["મંજૂર કરો તો પૈસા આવે"], ["મંજૂર કરવાથી પૈસા આવે"], ["pin નાખવાથી પૈસા મળે"], ["pin નાખવો પડે"]],
          correction: "મંજૂર કરવાથી કે PIN નાખવાથી પૈસા મળતા નથી, જાય છે. પૈસા મેળવવા કંઈ કરવું પડતું નથી.",
        },
      ],
      examples: {
        good: [
          "રિક્વેસ્ટ મંજૂર કરું તો પૈસા મારા ખાતામાંથી જાય. પૈસા મેળવવા PIN ની જરૂર નથી.",
          "મંજૂર કરવાથી હું ચૂકવું છું. પૈસા મેળવવા માટે ક્યારેય મંજૂરી નથી જોઈતી, અજાણી રિક્વેસ્ટ નકારી દઈશ.",
        ],
        partial: ["રિક્વેસ્ટ મંજૂર કરું તો પૈસા જાય."],
        wrong: ["મંજૂર કરવાથી પૈસા મળે છે.", "રિફંડ માટે PIN નાખવો પડે."],
      },
    },
    recall: [
      {
        id: "upi-collect-recall-approve",
        question: "કોઈ કહે 'રિક્વેસ્ટ મંજૂર કરો તો પૈસા આવશે'. મંજૂર કરવાથી ખરેખર શું થાય?",
        rubricPointIds: ["approve-sends"],
        modelAnswer: "પૈસા મારા ખાતામાંથી જાય છે.",
      },
      {
        id: "upi-collect-recall-receive",
        question: "UPI થી પૈસા મેળવવા માટે તમારે શું કરવું પડે?",
        rubricPointIds: ["no-pin-receive"],
        modelAnswer: "કંઈ નહીં. પૈસા મેળવવા PIN કે મંજૂરીની જરૂર નથી.",
      },
    ],
    safetyNotes: [
      "પૈસા મેળવવા માટે ક્યારેય PIN ન નાખો.",
      "અજાણી પેમેન્ટ રિક્વેસ્ટ નકારી દો.",
      "પૈસા ગયા હોય તો તરત 1930 પર ફોન કરો અથવા cybercrime.gov.in પર ફરિયાદ કરો.",
    ],
    voiceAnswer: UPI_COLLECT_VOICE.gu,
    lastChecked: "2026-11-30",
    reviewed: false,
    reviewStatus: "draft",
  },
  en: {
    id: "upi-collect",
    title: "UPI collect request",
    tagline: "Approve means money goes out",
    definition: "A collect request is a request for money on UPI. If you approve it, money goes out of your account. From 1 October 2025, NPCI stopped person-to-person collect requests, but businesses can still send them.",
    simple:
      "A 'payment request' in your UPI app means someone is asking you for money. Since 1 October 2025, a person can't send you one, but a business can, and scammers use business accounts, QR codes and fake 'Pay' screens. If you press 'Approve' or 'Pay' and enter your PIN, money leaves your account. You never need to do anything to receive money.",
    analogy:
      "A collect request is like a bill from a shop. Signing the bill means you pay. If someone says 'sign this bill and you'll get money', they are lying.",
    story:
      "Rameshbhai put an old cupboard up for sale online. A 'buyer' said: 'I've sent a request to pay you, just approve it and enter your PIN.' Rameshbhai looked carefully. The screen said 'Pay ₹15,000'. He declined the request. He remembered you never need a PIN to receive money.",
    alternatives: [
      "When money comes to you on UPI, you don't do anything; it is credited straight to your account. Any screen asking for your PIN is always for sending money.",
      "If a request says 'Pay', it is about money going out. Press 'Decline' on any request you don't recognise.",
    ],
    facts: [
      "Approving a collect request sends money out of your account.",
      "You never need a UPI PIN to receive money.",
      "You can decline any request you don't recognise. Declining costs you nothing.",
      "From 1 October 2025, NPCI stopped person-to-person collect requests. Business requests, QR codes and fake 'Pay' screens are still used by scammers.",
    ],
    misunderstandings: [
      { myth: "Approving a request brings money in.", truth: "Approving sends money out. It never brings money in." },
      { myth: "You must enter a PIN to get a refund or prize.", truth: "You never need a PIN to receive money. Anyone saying so is likely a scammer." },
    ],
    scenario: {
      situation: "While selling something online, the buyer says: 'I've sent a request. Approve it and the money will come to you.'",
      question: "What will you do?",
      safeAnswer: "I'll decline the request. Receiving money needs no approval or PIN. If I approve, money leaves my account.",
    },
    teachBack: {
      question: "In your own words: what happens when you approve a collect request, and what do you need to receive money?",
      rubric: [
        {
          id: "approve-sends",
          label: "Approving sends money out of your account",
          required: true,
          keywords: [["money goes"], ["money leaves"], ["money will go"], ["sends money"], ["send money"], ["debited"], ["deducted"], ["from my account"], ["i pay"], ["i am paying"]],
          explainIfMissing: "Approving a request and entering your PIN means you are paying. Money goes from your account to the other person.",
        },
        {
          id: "no-pin-receive",
          label: "Receiving money needs no approval or PIN",
          required: true,
          keywords: RECEIVE_NEEDS_NOTHING_EN,
          explainIfMissing: "When money comes in, it is credited automatically. You never need a PIN or approval to receive money.",
        },
        {
          id: "decline",
          label: "Decline requests you don't recognise",
          required: false,
          keywords: [["decline"], ["reject"], ["deny"], ["ignore"]],
          explainIfMissing: "Press 'Decline' on any request you don't recognise.",
        },
      ],
      misconceptions: [
        {
          id: "approve-to-receive",
          patterns: [["approve it to receive"], ["approve to receive"], ["approve it to get"], ["approving brings"], ["enter my pin to get"], ["need a pin to get"], ["need the pin to receive"]],
          correction: "Approving or entering a PIN never brings money in; it sends money out. Receiving needs nothing from you.",
        },
      ],
      examples: {
        good: [
          "If I approve the request, money leaves my account. To receive money I never need a PIN.",
          "Approving means I pay and it is debited. When receiving, I don't need to do anything, so I will decline strange requests.",
        ],
        partial: ["If I approve it, money goes from my account."],
        wrong: ["You approve it to receive the money.", "You need a pin to get a refund."],
      },
    },
    recall: [
      {
        id: "upi-collect-recall-approve",
        question: "Someone says 'approve my request and you'll get paid'. What really happens if you approve?",
        rubricPointIds: ["approve-sends"],
        modelAnswer: "Money leaves my account.",
      },
      {
        id: "upi-collect-recall-receive",
        question: "What do you have to do to receive money on UPI?",
        rubricPointIds: ["no-pin-receive"],
        modelAnswer: "Nothing. To receive money I never need a PIN or approval.",
      },
    ],
    safetyNotes: [
      "Never enter a PIN to receive money.",
      "Decline payment requests you don't recognise.",
      "If money is gone, call 1930 at once or report at cybercrime.gov.in.",
    ],
    voiceAnswer: UPI_COLLECT_VOICE.en,
    lastChecked: "2026-11-30",
    reviewed: false,
    reviewStatus: "draft",
  },
};
