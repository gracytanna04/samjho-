// Text for the screenshot check, the hybrid (AI + rules) result, the family
// alert and the "Was this clear?" feedback.
// NOTE: Gujarati is a first draft by the developer + Claude and needs native-speaker
// review, like the rest of the Gujarati text (see docs/REVIEW_STATUS.md).
// Other app languages show English for these lines until they are translated and checked.

import { localise } from "@/content/localise";
import type { LanguageCode } from "./languages";
import { langTable } from "./extra/registry";
import type { LinkReason } from "@/engine/linkCheck";
import type { NoticeKind } from "@/engine/notice";

export type ScanStrings = {
  cardTitle: string;
  cardHint: string;
  choosePhoto: string;
  takePhoto: string;
  howToTitle: string;
  howTo: string[];
  previewAlt: string;
  analyse: string;
  analysing: string;
  changePhoto: string;
  privacyNote: string;
  errors: {
    unsupported_type: string;
    too_large: string;
    too_small: string;
    missing: string;
    rate_limited: string;
    budget_exhausted: string;
    unreadable: string;
    ai_off: string;
    failed: string;
  };
  verdict: { stop: string; caution: string; cant_tell: string; safe_looking: string };
  verdictLine: { stop: string; caution: string; cant_tell: string; safe_looking: string };
  /** For an ordinary bank or service notice: what to do if it was not expected. */
  noticeLine: Record<NoticeKind, string>;
  notAGuarantee: string;
  extractedTitle: string;
  linksTitle: string;
  linkReason: Record<LinkReason, string>;
  linkGeneric: string;
  injectionWarning: string;
  reassuranceWarning: string;
  checkedBy: { used: string; unavailable: string; not_asked: string };
  aiRaised: string;
  askFollowUp: string;
  family: {
    button: string;
    confirmTitle: string;
    confirmBody: string;
    confirmYes: string;
    confirmNo: string;
    message: string;
    noContact: string;
    settingLabel: string;
    settingHint: string;
  };
  feedback: {
    title: string;
    understood: string;
    knewAction: string;
    useful: string;
    confident: string;
    neededFamily: string;
    yes: string;
    no: string;
    thanks: string;
    privacy: string;
  };
  /** Spoken examples of the core warning, per verdict (read aloud with the result). */
  spokenStop: string;
  partner: { offeredBy: string; call: string };
  weekly: { title: string; source: string; reviewed: string; check: string; right: string; wrong: string; none: string };
};

const en: ScanStrings = {
  cardTitle: "Check a screenshot",
  cardHint: "Got a strange WhatsApp or SMS? Share a photo of it. No typing needed.",
  choosePhoto: "Choose a screenshot",
  takePhoto: "Take a photo",
  howToTitle: "How do I take a screenshot?",
  howTo: [
    "Take a screenshot of the message (press the power and volume-down buttons together).",
    "Tap “Choose a screenshot” and pick it.",
    "Cover or crop out any OTP, PIN or account number first if you can.",
  ],
  previewAlt: "The screenshot you chose",
  analyse: "Check this message",
  analysing: "Reading the message…",
  changePhoto: "Choose another",
  privacyNote:
    "The picture is sent once to our AI provider (Groq or Anthropic) to read the words. Samjho's server does not save it. Numbers like OTPs are hidden before the words are shown.",
  errors: {
    unsupported_type: "Please choose a photo (JPG, PNG or WEBP).",
    too_large: "This photo is too big. Please choose one under 5 MB, or crop it.",
    too_small: "This file is too small to be a screenshot. Please choose another.",
    missing: "Please choose a screenshot first.",
    rate_limited: "Too many checks in a minute. Please wait a little and try again.",
    budget_exhausted: "Screenshot checks are paused for today. Please type or speak what the message says.",
    unreadable: "I could not read this message clearly. Please try a clearer screenshot, or type or speak what it says.",
    ai_off: "Reading screenshots is not switched on here. Please type or speak what the message says.",
    failed: "Something went wrong while reading the picture. Please try again, or type or speak what it says.",
  },
  verdict: { stop: "STOP", caution: "CAUTION", cant_tell: "NOT SURE", safe_looking: "SAFE-LOOKING" },
  verdictLine: {
    stop: "Strong warning signs. Do not reply, tap links or share anything.",
    caution: "Something here needs checking. Call your bank on the number on your card first.",
    cant_tell: "I can't tell if this is a scam. Don't tap, pay or share anything yet. Ask someone you trust, or call your bank on the number on your card.",
    safe_looking: "No major warning signs found. This is not a guarantee.",
  },
  noticeLine: {
    otp: "This message only brings you a code. If you did not ask for it, or someone on the phone wants it, tell nobody and cut the call.",
    debit: "This looks like a message about money leaving your account. If you did not do this, call the bank on the number on your card now, then call 1930.",
    credit: "This looks like a message about money coming in. Check it in your passbook or bank app. If someone asks you to send it back, don't. Call your bank.",
    info: "This looks like an ordinary notice. If you did not expect it, check in the bank's own app or at the branch.",
    personal: "This looks like an everyday message from someone you know. If they later ask for money or a code, call them on the number you already have.",
  },
  notAGuarantee: "Samjho checks for known warning signs. It can miss things, so it never promises a message is safe.",
  extractedTitle: "What the message says",
  linksTitle: "Links in this message",
  linkReason: {
    shortener: "A short link that hides where it really goes",
    ip_address: "A link made of numbers instead of a name",
    odd_tld: "An unusual web address ending",
    bank_lookalike: "Uses a bank's name, but is not the bank's website",
    punycode: "Letters that only look like normal letters",
    userinfo: "A trick link: the real website is hidden after an @",
    apk: "Downloads an app file directly",
    messaging_link: "Takes you to a private chat",
    not_https: "Not a secure web page",
  },
  linkGeneric: "Do not tap links in messages. Open your bank's own app instead.",
  injectionWarning: "This message contains hidden instructions meant to fool a computer check. Real banks never do this.",
  reassuranceWarning: "The message insists it is safe or verified. Scammers often say this.",
  checkedBy: {
    used: "Checked by Samjho's safety rules, with AI help to read it.",
    unavailable: "Checked by Samjho's safety rules (AI help was not available).",
    not_asked: "Checked by Samjho's safety rules.",
  },
  aiRaised: "The AI noticed extra warning signs, so the warning is stronger.",
  askFollowUp: "Ask a question about this",
  family: {
    button: "Ask a family member for help",
    confirmTitle: "Open WhatsApp?",
    confirmBody: "This opens WhatsApp with a short message ready. You choose who to send it to, and you press send yourself. No screenshot, OTP or account number is included.",
    confirmYes: "Yes, open WhatsApp",
    confirmNo: "Not now",
    message: "Samjho found a suspicious banking message. Please call me and help me check it before I do anything.",
    noContact: "Tip: add a family number in Settings to send it straight to them.",
    settingLabel: "Show “Ask a family member” after a warning",
    settingHint: "Only opens WhatsApp when you tap it and confirm. Nothing is sent automatically.",
  },
  feedback: {
    title: "Was this helpful? (optional)",
    understood: "Did you understand the explanation?",
    knewAction: "Do you know what to do now?",
    useful: "Was the warning useful?",
    confident: "Do you feel confident using Samjho?",
    neededFamily: "Did you need help from family?",
    yes: "Yes",
    no: "No",
    thanks: "Thank you. Your answers stay on this phone.",
    privacy: "Only yes/no answers are saved, on this phone. Not the message.",
  },
  spokenStop: "This message is suspicious. A bank never asks for your OTP. Do not tap any link and do not share your OTP.",
  partner: { offeredBy: "Offered to you by", call: "Call" },
  weekly: {
    title: "New scam alert (checked by a person)",
    source: "Source",
    reviewed: "Checked by",
    check: "Check my answer",
    right: "Right! That keeps you safe.",
    wrong: "Not quite. Read the lesson again: cut the call, send nothing, call 1930.",
    none: "No new lesson this week. Your saved lessons are below.",
  },
};

const gu: ScanStrings = {
  cardTitle: "સ્ક્રીનશૉટ તપાસો",
  cardHint: "કોઈ અજાણ્યો WhatsApp કે SMS આવ્યો? તેનો ફોટો મોકલો. લખવાની જરૂર નથી.",
  choosePhoto: "સ્ક્રીનશૉટ પસંદ કરો",
  takePhoto: "ફોટો પાડો",
  howToTitle: "સ્ક્રીનશૉટ કેવી રીતે લેવો?",
  howTo: [
    "મેસેજનો સ્ક્રીનશૉટ લો (પાવર અને અવાજ ઓછો કરવાનું બટન સાથે દબાવો).",
    "“સ્ક્રીનશૉટ પસંદ કરો” દબાવો અને તે પસંદ કરો.",
    "શક્ય હોય તો પહેલાં OTP, PIN કે ખાતા નંબર ઢાંકી દો અથવા કાપી નાખો.",
  ],
  previewAlt: "તમે પસંદ કરેલો સ્ક્રીનશૉટ",
  analyse: "આ મેસેજ તપાસો",
  analysing: "મેસેજ વાંચી રહ્યા છીએ…",
  changePhoto: "બીજો પસંદ કરો",
  privacyNote:
    "શબ્દો વાંચવા માટે ફોટો એક વાર અમારી AI સેવા (Groq કે Anthropic) ને મોકલાય છે. સમજોનું સર્વર તેને સાચવતું નથી. શબ્દો બતાવતાં પહેલાં OTP જેવા નંબર છુપાવી દેવાય છે.",
  errors: {
    unsupported_type: "કૃપા કરીને ફોટો પસંદ કરો (JPG, PNG કે WEBP).",
    too_large: "આ ફોટો બહુ મોટો છે. 5 MB થી નાનો પસંદ કરો, અથવા કાપી નાખો.",
    too_small: "આ ફાઇલ સ્ક્રીનશૉટ માટે બહુ નાની છે. બીજો પસંદ કરો.",
    missing: "પહેલાં સ્ક્રીનશૉટ પસંદ કરો.",
    rate_limited: "એક મિનિટમાં બહુ વાર તપાસ્યું. થોડી વાર રાહ જોઈને ફરી પ્રયત્ન કરો.",
    budget_exhausted: "આજે સ્ક્રીનશૉટ તપાસ બંધ છે. મેસેજમાં શું લખ્યું છે તે લખો કે બોલો.",
    unreadable: "આ મેસેજ હું સ્પષ્ટ વાંચી ન શક્યો. વધુ સ્પષ્ટ સ્ક્રીનશૉટ મોકલો, અથવા તેમાં શું લખ્યું છે તે લખો કે બોલો.",
    ai_off: "અહીં સ્ક્રીનશૉટ વાંચવાનું ચાલુ નથી. મેસેજમાં શું લખ્યું છે તે લખો કે બોલો.",
    failed: "ફોટો વાંચતાં કંઈક ખોટું થયું. ફરી પ્રયત્ન કરો, અથવા તેમાં શું લખ્યું છે તે લખો કે બોલો.",
  },
  verdict: { stop: "રોકાઓ", caution: "સાવધાન", cant_tell: "ખાતરી નથી", safe_looking: "સામાન્ય લાગે છે" },
  verdictLine: {
    stop: "મજબૂત ચેતવણીના સંકેત છે. જવાબ ન આપો, લિંક ન દબાવો, કંઈ શેર ન કરો.",
    caution: "અહીં કંઈક તપાસવા જેવું છે. પહેલાં તમારા કાર્ડ પરના નંબર પર બેંકને ફોન કરો.",
    cant_tell: "આ છેતરપિંડી છે કે નહીં તે હું કહી શકતો નથી. હમણાં કંઈ દબાવશો નહીં, પૈસા ભરશો નહીં કે કંઈ શેર કરશો નહીં. ભરોસાની વ્યક્તિને પૂછો, અથવા કાર્ડ પરના નંબર પર બેંકને ફોન કરો.",
    safe_looking: "મોટા ચેતવણીના સંકેત મળ્યા નથી. આ કોઈ ગેરંટી નથી.",
  },
  noticeLine: {
    otp: "આ મેસેજ ફક્ત કોડ આપે છે. તમે કોડ માંગ્યો ન હોય, અથવા ફોન પર કોઈ તે માંગે, તો કોઈને ન કહો અને ફોન કાપી નાખો.",
    debit: "આ મેસેજ તમારા ખાતામાંથી પૈસા ગયા તે વિશે લાગે છે. તમે આ ન કર્યું હોય, તો હમણાં જ કાર્ડ પરના નંબર પર બેંકને ફોન કરો, પછી 1930 પર ફોન કરો.",
    credit: "આ મેસેજ તમારા ખાતામાં પૈસા આવ્યા તે વિશે લાગે છે. પાસબુક કે બેંકની ઍપમાં તપાસો. કોઈ પૈસા પાછા મોકલવાનું કહે, તો ન મોકલો. બેંકને ફોન કરો.",
    info: "આ સામાન્ય સૂચના લાગે છે. તમને તેની અપેક્ષા ન હોય, તો બેંકની પોતાની ઍપમાં કે શાખામાં તપાસો.",
    personal: "આ કોઈ ઓળખીતાનો રોજિંદો મેસેજ લાગે છે. પછી પૈસા કે કોડ માંગે, તો તમારી પાસે પહેલેથી છે તે નંબર પર તેમને ફોન કરો.",
  },
  notAGuarantee: "સમજો જાણીતા ચેતવણીના સંકેત તપાસે છે. તે ભૂલ કરી શકે છે, તેથી મેસેજ સુરક્ષિત છે એવું ક્યારેય વચન આપતું નથી.",
  extractedTitle: "મેસેજમાં શું લખ્યું છે",
  linksTitle: "આ મેસેજમાંની લિંક",
  linkReason: {
    shortener: "ટૂંકી લિંક, જે ખરેખર ક્યાં જાય છે તે છુપાવે છે",
    ip_address: "નામને બદલે આંકડાવાળી લિંક",
    odd_tld: "અસામાન્ય વેબસાઇટ સરનામું",
    bank_lookalike: "બેંકનું નામ વાપરે છે, પણ બેંકની વેબસાઇટ નથી",
    punycode: "સામાન્ય અક્ષર જેવા દેખાતા જુદા અક્ષર",
    userinfo: "છેતરામણી લિંક: સાચી વેબસાઇટ @ પછી છુપાયેલી છે",
    apk: "સીધી ઍપ ફાઇલ ડાઉનલોડ કરે છે",
    messaging_link: "તમને ખાનગી ચૅટમાં લઈ જાય છે",
    not_https: "સુરક્ષિત વેબ પેજ નથી",
  },
  linkGeneric: "મેસેજમાંની લિંક ન દબાવો. તેને બદલે બેંકની પોતાની ઍપ ખોલો.",
  injectionWarning: "આ મેસેજમાં કમ્પ્યુટર તપાસને છેતરવા માટે છુપી સૂચનાઓ છે. સાચી બેંક ક્યારેય આવું કરતી નથી.",
  reassuranceWarning: "મેસેજ ભાર દઈને કહે છે કે તે સુરક્ષિત કે વેરિફાઇડ છે. છેતરનારા ઘણી વાર આવું કહે છે.",
  checkedBy: {
    used: "સમજોના સુરક્ષા નિયમોથી તપાસ્યું, વાંચવામાં AI ની મદદ લીધી.",
    unavailable: "સમજોના સુરક્ષા નિયમોથી તપાસ્યું (AI ની મદદ મળી નહીં).",
    not_asked: "સમજોના સુરક્ષા નિયમોથી તપાસ્યું.",
  },
  aiRaised: "AI ને વધુ ચેતવણીના સંકેત દેખાયા, તેથી ચેતવણી વધુ મજબૂત છે.",
  askFollowUp: "આ વિશે સવાલ પૂછો",
  family: {
    button: "પરિવારના સભ્યની મદદ લો",
    confirmTitle: "WhatsApp ખોલીએ?",
    confirmBody: "આનાથી ટૂંકા મેસેજ સાથે WhatsApp ખુલશે. કોને મોકલવો તે તમે પસંદ કરશો, અને મોકલો તમે જાતે દબાવશો. કોઈ સ્ક્રીનશૉટ, OTP કે ખાતા નંબર તેમાં નથી.",
    confirmYes: "હા, WhatsApp ખોલો",
    confirmNo: "હમણાં નહીં",
    message: "સમજોને બેંકનો એક શંકાસ્પદ મેસેજ મળ્યો છે. હું કંઈ કરું તે પહેલાં મને ફોન કરીને તપાસવામાં મદદ કરો.",
    noContact: "સૂચન: સેટિંગ્સમાં પરિવારનો નંબર ઉમેરો, તો સીધો તેમને મોકલાશે.",
    settingLabel: "ચેતવણી પછી “પરિવારની મદદ લો” બતાવો",
    settingHint: "તમે દબાવો અને હા કહો ત્યારે જ WhatsApp ખૂલે છે. આપમેળે કંઈ મોકલાતું નથી.",
  },
  feedback: {
    title: "શું આ મદદરૂપ હતું? (મરજિયાત)",
    understood: "સમજૂતી સમજાઈ?",
    knewAction: "હવે શું કરવું તે ખબર છે?",
    useful: "ચેતવણી ઉપયોગી હતી?",
    confident: "સમજો વાપરવામાં વિશ્વાસ લાગે છે?",
    neededFamily: "પરિવારની મદદની જરૂર પડી?",
    yes: "હા",
    no: "ના",
    thanks: "આભાર. તમારા જવાબ આ ફોનમાં જ રહે છે.",
    privacy: "ફક્ત હા/ના જવાબ આ ફોનમાં સચવાય છે. મેસેજ નહીં.",
  },
  spokenStop: "આ મેસેજ શંકાસ્પદ છે. બેંક ક્યારેય તમારો OTP માંગતી નથી. કોઈ લિંક પર ક્લિક ન કરો અને OTP શેર ન કરો.",
  partner: { offeredBy: "તમારા માટે રજૂ કરનાર", call: "ફોન કરો" },
  weekly: {
    title: "નવી છેતરપિંડીની ચેતવણી (વ્યક્તિએ તપાસેલી)",
    source: "સ્રોત",
    reviewed: "તપાસનાર",
    check: "મારો જવાબ તપાસો",
    right: "સાચું! આ રીતે તમે સુરક્ષિત રહો છો.",
    wrong: "બરાબર નથી. પાઠ ફરી વાંચો: ફોન કાપો, કંઈ ન મોકલો, 1930 પર ફોન કરો.",
    none: "આ અઠવાડિયે નવો પાઠ નથી. તમારા સાચવેલા પાઠ નીચે છે.",
  },
};

export const SCAN_GU_DRAFT = gu;
export const SCAN_STRINGS: Record<LanguageCode, ScanStrings> = langTable("scan", localise("scan", gu, en), en);
export const getScanStrings = (lang: LanguageCode): ScanStrings => SCAN_STRINGS[lang] ?? en;
