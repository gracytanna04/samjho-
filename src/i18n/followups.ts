import type { LanguageCode } from "./languages";
import { localise } from "@/content/localise";
import { langTable } from "./extra/registry";
import type { ConceptId } from "@/content/concepts";
// One short yes/no follow-up per lesson, asked when Samjho is unsure of an answer.
// Every question is phrased so that "no" is the safe answer.
// Gujarati is a DRAFT and needs native-speaker AND banking review (safety content).

export type FollowUpStrings = {
  intro: string;
  /** Said after a safe "no". */
  safeReply: string;
  /** Said after an unsure reply. */
  unsureReply: string;
  questions: Record<ConceptId, string>;
};

const en: FollowUpStrings = {
  intro: "One quick check, so I'm sure:",
  safeReply: "Exactly right. Saying no keeps your money safe.",
  unsureReply: "That's okay. Let's go over the most important part once more.",
  questions: {
    "otp": "If someone from the bank calls and asks for your OTP, would you tell them?",
    "upi-pin": "If someone says you must enter your UPI PIN to receive money, would you enter it?",
    "cvv": "If a caller asks for the 3 numbers on the back of your card, would you tell them?",
    "kyc": "If a message says 'update your KYC with this link', would you click the link?",
    "upi-collect": "If a request pops up saying 'approve to receive money', would you approve it?",
    "qr-scam": "If someone sends you a QR code to scan so you can receive money, would you scan it?",
    "screen-share": "If a caller asks you to install an app so they can help you, would you install it?",
    "sim-swap": "If a caller asks you to read out a code from your SIM message, would you tell them?",
    "fake-kyc-link": "If an SMS says your account will close unless you click a link, would you click it?",
    "fake-customer-care": "If a helpline number from Google asked for your PIN, would you give it?",
    "fake-loan-app": "If a loan app asks for a fee before giving the loan, would you pay it?",
    "account-blocked": "If a message says your account is blocked and asks for your OTP to unblock it, would you share it?",
    "digital-arrest": "If 'police' on a video call tell you to transfer money to clear your name, would you pay?",
  },
};

const gu: FollowUpStrings = {
  intro: "ખાતરી કરવા, એક નાનો સવાલ:",
  safeReply: "બિલકુલ બરાબર. ના પાડવાથી તમારા પૈસા સલામત રહે છે.",
  unsureReply: "કંઈ વાંધો નહીં. સૌથી મહત્વની વાત ફરી એક વાર જોઈએ.",
  questions: {
    "otp": "બેંકમાંથી કોઈ ફોન કરીને તમારો OTP માંગે, તો તમે કહેશો?",
    "upi-pin": "કોઈ કહે કે પૈસા મેળવવા UPI PIN નાખવો પડશે, તો તમે નાખશો?",
    "cvv": "ફોન કરનાર કાર્ડની પાછળના ત્રણ આંકડા માંગે, તો તમે કહેશો?",
    "kyc": "મેસેજમાં લખ્યું હોય 'આ લિંકથી KYC અપડેટ કરો', તો તમે લિંક પર ક્લિક કરશો?",
    "upi-collect": "ફોનમાં રિક્વેસ્ટ આવે 'પૈસા મેળવવા મંજૂર કરો', તો તમે મંજૂર કરશો?",
    "qr-scam": "કોઈ પૈસા મેળવવા માટે QR કોડ સ્કેન કરવા મોકલે, તો તમે સ્કેન કરશો?",
    "screen-share": "ફોન કરનાર મદદ કરવા એક એપ ઇન્સ્ટોલ કરવાનું કહે, તો તમે કરશો?",
    "sim-swap": "ફોન કરનાર સિમના મેસેજમાં આવેલો કોડ માંગે, તો તમે કહેશો?",
    "fake-kyc-link": "SMS કહે કે લિંક પર ક્લિક નહીં કરો તો ખાતું બંધ થશે, તો તમે ક્લિક કરશો?",
    "fake-customer-care": "ગૂગલ પરથી મળેલો હેલ્પલાઇન નંબર તમારો PIN માંગે, તો તમે આપશો?",
    "fake-loan-app": "લોન એપ લોન આપતા પહેલાં ફી માંગે, તો તમે ભરશો?",
    "account-blocked": "મેસેજ કહે કે ખાતું બ્લોક છે અને ચાલુ કરવા OTP માંગે, તો તમે આપશો?",
    "digital-arrest": "વીડિયો કૉલ પર 'પોલીસ' નામ સાફ કરવા પૈસા ટ્રાન્સફર કરવાનું કહે, તો તમે ભરશો?",
  },
};

export const FOLLOWUP_GU_DRAFT = gu;
export const FOLLOWUP_STRINGS: Record<LanguageCode, FollowUpStrings> = langTable("safety.followup", localise("safety.followup", gu, en), en);
