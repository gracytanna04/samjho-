import { localise } from "@/content/localise";
import { langTable, pickStrings } from "./extra/registry";
// Labels for the "Talk to Samjho" conversation screen (not spoken).
// Gujarati is a draft and needs native-speaker review.

export type TalkStrings = {
  title: string;
  intro: string;
  you: string;
  samjho: string;
  states: Record<
    "IDLE" | "PERMISSION_REQUESTED" | "LISTENING" | "PROCESSING" | "RESPONDING" | "SPEAKING" | "INTERRUPTED" | "ERROR",
    string
  >;
  tapToSpeak: string;
  tapToFinish: string;
  tapToInterrupt: string;
  pause: string;
  resume: string;
  replay: string;
  stop: string;
  listen: string;
  quickTitle: string;
  quick: { label: string; say: string }[];
  startTitle: string;
  moreTopics: string;
  fewerTopics: string;
  learnTopic: string;
  reviseNow: string;
  checkSituation: string;
  typeInstead: string;
  typePlaceholder: string;
  send: string;
  heardYou: string;
  yes: string;
  yesWord: string;
  /** Short Yes / No chips for "Want an example?" in a lesson. */
  yesChip: string;
  noChip: string;
  noWord: string;
  fix: string;
  fixLabel: string;
  saveFix: string;
  cancel: string;
  newConversation: string;
  demoNote: string;
  hiddenNumbers: string;
  modeLabels: Record<"idle" | "learning" | "revision" | "safety", string>;
};

const gu: TalkStrings = {
  title: "સમજો સાથે વાત કરો",
  intro: "માઇક દબાવો અને બોલો. સમજો સમજાવશે, ઉદાહરણ આપશે અને તમને નાનો પ્રશ્ન પૂછશે.",
  you: "તમે",
  samjho: "સમજો",
  states: {
    IDLE: "બોલવા માટે માઇક દબાવો",
    PERMISSION_REQUESTED: "માઇકની પરવાનગી માંગીએ છીએ…",
    LISTENING: "સાંભળું છું… બોલી લો પછી ફરી દબાવો",
    PROCESSING: "તમારી વાત લખી રહ્યા છીએ…",
    RESPONDING: "જવાબ તૈયાર કરીએ છીએ…",
    SPEAKING: "સમજો બોલે છે",
    INTERRUPTED: "રોકી દીધું. ફરી બોલવા માઇક દબાવો",
    ERROR: "કંઈક ખોટું થયું",
  },
  tapToSpeak: "બોલો",
  tapToFinish: "બોલી લીધું",
  tapToInterrupt: "વચ્ચે બોલો",
  pause: "થોભો",
  resume: "ચાલુ કરો",
  replay: "ફરી સાંભળો",
  stop: "બંધ કરો",
  listen: "સાંભળો",
  quickTitle: "તમે આ પણ કહી શકો",
  quick: [
    { label: "ફરી સમજાવો", say: "ફરી સમજાવો" },
    { label: "ઉદાહરણ આપો", say: "ઉદાહરણ આપો" },
    { label: "વાર્તા કહો", say: "વાર્તા કહો" },
    { label: "મને પ્રશ્ન પૂછો", say: "મને પ્રશ્ન પૂછો" },
    { label: "સમજાયું નહીં", say: "સમજાયું નહીં" },
  ],
  startTitle: "શરૂ કરવા માટે",
  moreTopics: "વધુ વિષયો",
  fewerTopics: "ઓછા વિષયો",
  learnTopic: "શીખો",
  reviseNow: "રિવિઝન કરો",
  checkSituation: "શંકાસ્પદ ફોન / મેસેજ વિશે કહો",
  typeInstead: "બોલી શકતા નથી? અહીં લખો",
  typePlaceholder: "દા.ત. OTP એટલે શું?",
  send: "મોકલો",
  heardYou: "મેં આ સાંભળ્યું. ખોટું હોય તો ફરી બોલો.",
  yes: "હા, બરાબર",
  yesWord: "હા",
  yesChip: "હા",
  noChip: "ના",
  noWord: "ના",
  fix: "સુધારો",
  fixLabel: "શું થયું તે સુધારીને લખો",
  saveFix: "સુધારેલું મોકલો",
  cancel: "રદ કરો",
  newConversation: "નવી વાત",
  demoNote: "ડેમો મોડ: અવાજ બંધ છે. લખીને કે બટન દબાવીને આખી વાતચીત અજમાવી શકો.",
  hiddenNumbers: "સલામતી માટે આંકડા છુપાવ્યા.",
  modeLabels: { idle: "વાતચીત", learning: "પાઠ", revision: "રિવિઝન", safety: "સલામતી તપાસ" },
};

const en: TalkStrings = {
  title: "Talk to Samjho",
  intro: "Press the mic and speak. Samjho explains, gives examples and asks you a small question.",
  you: "You",
  samjho: "Samjho",
  states: {
    IDLE: "Press the mic to speak",
    PERMISSION_REQUESTED: "Asking for microphone permission…",
    LISTENING: "Listening… press again when you finish",
    PROCESSING: "Writing down what you said…",
    RESPONDING: "Preparing the answer…",
    SPEAKING: "Samjho is speaking",
    INTERRUPTED: "Stopped. Press the mic to speak again",
    ERROR: "Something went wrong",
  },
  tapToSpeak: "Speak",
  tapToFinish: "Done speaking",
  tapToInterrupt: "Interrupt",
  pause: "Pause",
  resume: "Resume",
  replay: "Replay",
  stop: "Stop",
  listen: "Listen",
  quickTitle: "You can also say",
  quick: [
    { label: "Explain again", say: "explain again" },
    { label: "Give me an example", say: "give me an example" },
    { label: "Tell me a story", say: "tell me a story" },
    { label: "Ask me a question", say: "ask me a question" },
    { label: "I don't understand", say: "I don't understand" },
  ],
  startTitle: "To get started",
  moreTopics: "More topics",
  fewerTopics: "Fewer topics",
  learnTopic: "Learn",
  reviseNow: "Revise now",
  checkSituation: "Tell me about a suspicious call or message",
  typeInstead: "Can't speak right now? Type here",
  typePlaceholder: "e.g. What is an OTP?",
  send: "Send",
  heardYou: "This is what I heard. If it's wrong, say it again.",
  yes: "Yes, that's right",
  yesWord: "yes",
  yesChip: "Yes",
  noChip: "No",
  noWord: "no",
  fix: "Fix",
  fixLabel: "Correct what happened",
  saveFix: "Send correction",
  cancel: "Cancel",
  newConversation: "New conversation",
  demoNote: "Demo mode: audio is off. You can try the whole conversation by typing or using the buttons.",
  hiddenNumbers: "Numbers were hidden for your safety.",
  modeLabels: { idle: "Conversation", learning: "Lesson", revision: "Revision", safety: "Safety check" },
};

/** Raw Gujarati draft, for the reviewer sheet. */
export const TALK_GU_DRAFT = gu;
export const TALK_STRINGS = langTable("talk", localise("talk", gu, en), en);
export const getTalkStrings = (lang: string): TalkStrings => pickStrings("talk", lang, TALK_STRINGS.gu, en);
