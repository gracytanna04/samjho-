import type { LanguageCode } from "./languages";
import { localise } from "@/content/localise";
import { langTable, pickStrings } from "./extra/registry";
// Elder-friendly controls: header menu, "Where am I?", comfort settings, first hello,
// undo, call family. Gujarati is a DRAFT and needs native-speaker review.

export type ElderStrings = {
  close: string;
  familyWord: string;
  menu: string;
  menuClose: string;
  home: string;
  myLearning: string;
  about: string;
  privacy: string;
  family: string;
  settings: string;
  // First open
  helloTitle: string;
  helloLine: string;
  helloListen: string;
  helloPlaying: string;
  helloMicCta: string;
  helloSetup: string;
  helloLater: string;
  helloDemoNote: string;
  // Where am I?
  lost: string;
  lostAria: string;
  lostYouAreOn: (page: string) => string;
  lostSpoken: (page: string) => string;
  lostHome: string;
  lostRepeat: string;
  lostCallFamily: (name: string) => string;
  lostAddFamily: string;
  lostClose: string;
  pages: Record<string, string>;
  // Comfort settings
  comfortTitle: string;
  comfortVoiceHint: string;
  speechSpeed: string;
  speedSlow: string;
  speedNormal: string;
  textSize: string;
  sizeLarge: string;
  sizeXl: string;
  sizeHuge: string;
  bright: string;
  brightHint: string;
  sounds: string;
  soundsHint: string;
  familyPhone: string;
  familyPhoneHint: string;
  familyPhoneSave: string;
  familyPhoneSaved: string;
  familyPhoneRemove: string;
  familyPhoneInvalid: string;
  familyNameLabel: string;
  bankPhone: string;
  bankPhoneHint: string;
  bankPhoneInvalid: string;
  callBank: string;
  addBank: string;
  addFamily: string;
  // Voice-set settings (spoken confirmations)
  saidSlower: string;
  saidNormal: string;
  saidBigger: string;
  saidSmaller: string;
  saidBright: string;
  // Undo
  undoDeleted: string;
  undo: string;
  undoDone: string;
  dismiss: string;
  // Bubble
  bubbleTapStop: string;
  bubbleTapReplay: string;
};

const gu: ElderStrings = {
  close: "બંધ કરો",
  familyWord: "પરિવાર",
  menu: "મેનુ",
  menuClose: "મેનુ બંધ કરો",
  home: "હોમ",
  myLearning: "મારું શીખવું",
  about: "સમજો વિશે",
  privacy: "તમારી માહિતી",
  family: "પરિવારનો અવાજ",
  settings: "સેટિંગ્સ",
  helloTitle: "નમસ્તે, હું સમજો છું",
  helloLine:
    "નમસ્તે! હું સમજો છું. બેંકિંગ અને છેતરપિંડીથી બચવાની વાત હું ગુજરાતીમાં, ધીમેથી સમજાવું છું. નીચેનું મોટું માઇક દબાવો અને મારી સાથે વાત કરો.",
  helloListen: "સાંભળો",
  helloPlaying: "સમજો બોલે છે…",
  helloMicCta: "માઇક દબાવીને વાત કરો",
  helloSetup: "નામ અને ભાષા પસંદ કરો",
  helloLater: "હમણાં નહીં",
  helloDemoNote: "ડેમો મોડ: અવાજ બંધ છે. લખાણ વાંચો.",
  lost: "ક્યાં છું?",
  lostAria: "ક્યાં છું? આ પાનું ક્યાં છે તે સાંભળો અને આગળ શું કરવું તે પસંદ કરો",
  lostYouAreOn: (page) => `તમે અહીં છો: ${page}`,
  lostSpoken: (page) => `તમે ${page} પર છો. હોમ પર જવા, આ પાનું ફરી સાંભળવા કે પરિવારને ફોન કરવા નીચેનું બટન દબાવો.`,
  lostHome: "હોમ પર જાઓ",
  lostRepeat: "આ પાનું ફરી સાંભળો",
  lostCallFamily: (name) => `${name}ને ફોન કરો`,
  lostAddFamily: "પરિવારનો નંબર ઉમેરો",
  lostClose: "બંધ કરો",
  pages: {
    "/": "હોમ પાનું",
    "/talk": "સમજો સાથે વાત",
    "/learn": "પાઠની યાદી",
    "/check": "કોલ કે મેસેજ તપાસો",
    "/ruko": "રુકો: સલામતી પાનું",
    "/revise": "યાદ કરો",
    "/today": "આજનો પાઠ",
    "/family": "પરિવારનો અવાજ",
    "/settings": "સેટિંગ્સ",
    "/privacy": "તમારી માહિતી",
    "/about": "સમજો વિશે",
    "/my-learning": "મારું શીખવું",
    "/welcome": "શરૂઆત",
    "/demo": "ડેમો પાનું",
    lesson: "પાઠ",
  },
  comfortTitle: "આરામથી વાપરવા માટે",
  comfortVoiceHint: "તમે બોલીને પણ બદલી શકો: 'ધીમે બોલો', 'મોટા અક્ષર'.",
  speechSpeed: "બોલવાની ઝડપ",
  speedSlow: "ધીમી",
  speedNormal: "સામાન્ય",
  textSize: "અક્ષરનું કદ",
  sizeLarge: "મોટા",
  sizeXl: "વધુ મોટા",
  sizeHuge: "સૌથી મોટા",
  bright: "તડકામાં વાંચવાનો મોડ",
  brightHint: "બહાર તેજ પ્રકાશમાં વાંચવા માટે વધુ ઘેરા રંગ.",
  sounds: "માઇકનો હળવો અવાજ",
  soundsHint: "માઇક ચાલુ અને બંધ થાય ત્યારે હળવો અવાજ અને ધ્રુજારી.",
  familyPhone: "પરિવારનો ફોન નંબર",
  familyPhoneHint: "ફક્ત આ ફોનમાં સચવાય. સમજો જાતે ક્યારેય ફોન નથી કરતું, તમે બટન દબાવો ત્યારે જ.",
  familyPhoneSave: "સાચવો",
  familyPhoneSaved: "નંબર સચવાઈ ગયો.",
  familyPhoneRemove: "નંબર કાઢો",
  familyPhoneInvalid: "કૃપા કરીને 10 આંકડાનો મોબાઇલ નંબર લખો.",
  familyNameLabel: "કોને ફોન કરવો (જેમ કે દીકરો)",
  bankPhone: "બેંકનો હેલ્પલાઇન નંબર",
  bankPhoneHint: "તમારી પાસબુક કે કાર્ડની પાછળથી નંબર જોઈને લખો. કોઈ મેસેજ કે ફોનમાં આપેલો નંબર ન લખો.",
  bankPhoneInvalid: "પાસબુક કે કાર્ડ પરનો નંબર લખો (8 થી 13 આંકડા).",
  callBank: "મારી બેંકને ફોન કરો",
  addBank: "બેંકનો નંબર ઉમેરો",
  addFamily: "પરિવારનો નંબર ઉમેરો",
  saidSlower: "બરાબર, હવે હું ધીમે બોલીશ.",
  saidNormal: "બરાબર, હવે હું સામાન્ય ઝડપે બોલીશ.",
  saidBigger: "બરાબર, અક્ષર મોટા કર્યા.",
  saidSmaller: "બરાબર, અક્ષર થોડા નાના કર્યા.",
  saidBright: "બરાબર, તડકામાં વાંચવાનો મોડ ચાલુ કર્યો.",
  undoDeleted: "કાઢી નાખ્યું.",
  undo: "પાછું લાવો",
  undoDone: "પાછું આવી ગયું.",
  dismiss: "બરાબર",
  bubbleTapStop: "બોલવાનું બંધ કરવા ટૅપ કરો",
  bubbleTapReplay: "ફરી સાંભળવા ટૅપ કરો",
};

const en: ElderStrings = {
  close: "Close",
  familyWord: "family",
  menu: "Menu",
  menuClose: "Close menu",
  home: "Home",
  myLearning: "My learning",
  about: "About Samjho",
  privacy: "Your data",
  family: "Family voice",
  settings: "Settings",
  helloTitle: "Namaste, I'm Samjho",
  helloLine:
    "Namaste! I'm Samjho. I explain banking and how to stay safe from scams, slowly and in your language. Press the big mic below and talk to me.",
  helloListen: "Listen",
  helloPlaying: "Samjho is speaking…",
  helloMicCta: "Press the mic and talk",
  helloSetup: "Choose name and language",
  helloLater: "Not now",
  helloDemoNote: "Demo mode: voice is off. Please read the text.",
  lost: "Where am I?",
  lostAria: "Where am I? Hear which page this is and choose what to do next",
  lostYouAreOn: (page) => `You are on: ${page}`,
  lostSpoken: (page) => `You are on ${page}. Press a button below to go home, hear this page again, or call your family.`,
  lostHome: "Go home",
  lostRepeat: "Hear this page again",
  lostCallFamily: (name) => `Call ${name}`,
  lostAddFamily: "Add a family number",
  lostClose: "Close",
  pages: {
    "/": "the home page",
    "/talk": "Talk to Samjho",
    "/learn": "the list of lessons",
    "/check": "Check a suspicious situation",
    "/ruko": "RUKO, the safety page",
    "/revise": "Revision",
    "/today": "Today's lesson",
    "/family": "Family voice",
    "/settings": "Settings",
    "/privacy": "Your data",
    "/about": "About Samjho",
    "/my-learning": "My learning",
    "/welcome": "Getting started",
    "/demo": "the demo page",
    lesson: "a lesson",
  },
  comfortTitle: "Comfort",
  comfortVoiceHint: "You can also say: 'speak slowly', 'bigger text'.",
  speechSpeed: "Speech speed",
  speedSlow: "Slow",
  speedNormal: "Normal",
  textSize: "Text size",
  sizeLarge: "Large",
  sizeXl: "Extra large",
  sizeHuge: "Huge",
  bright: "Bright-light mode",
  brightHint: "Extra-strong contrast for reading outdoors.",
  sounds: "Soft mic sound",
  soundsHint: "A soft sound and a small buzz when the mic starts and stops.",
  familyPhone: "Family phone number",
  familyPhoneHint: "Saved only on this phone. Samjho never calls by itself, only when you press the button.",
  familyPhoneSave: "Save",
  familyPhoneSaved: "Number saved.",
  familyPhoneRemove: "Remove number",
  familyPhoneInvalid: "Please type a 10-digit mobile number.",
  familyNameLabel: "Who to call (for example, son)",
  bankPhone: "Bank helpline number",
  bankPhoneHint: "Copy it from your passbook or the back of your card. Never use a number from a message or a caller.",
  bankPhoneInvalid: "Please type the number from your passbook or card (8 to 13 digits).",
  callBank: "Call my bank",
  addBank: "Add your bank's number",
  addFamily: "Add a family number",
  saidSlower: "Okay, I'll speak more slowly now.",
  saidNormal: "Okay, I'll speak at normal speed now.",
  saidBigger: "Okay, I made the text bigger.",
  saidSmaller: "Okay, I made the text a little smaller.",
  saidBright: "Okay, bright-light mode is on.",
  undoDeleted: "Deleted.",
  undo: "Undo",
  undoDone: "It's back.",
  dismiss: "OK",
  bubbleTapStop: "Tap to stop speaking",
  bubbleTapReplay: "Tap to hear again",
};

export const ELDER_GU_DRAFT = gu;
export const ELDER_STRINGS: Record<LanguageCode, ElderStrings> = langTable("elder", localise("elder", gu, en), en);
export const getElderStrings = (lang: string): ElderStrings => pickStrings("elder", lang, ELDER_STRINGS.gu, en);
