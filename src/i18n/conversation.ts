// Spoken lines for the voice conversation engine (src/engine/conversation.ts).
// Short sentences, because every line is read aloud.
// Gujarati is a draft and needs native-speaker review.

export type ConvLang = LanguageCode;
import { localise } from "@/content/localise";
import type { LanguageCode } from "./languages";
import { langTable } from "./extra/registry";

export type ConversationStrings = {
  greeting: string;
  greetingRevision: (title: string) => string;
  help: string;
  lowConfidence: string;
  askAgainPrompt: string;
  analogyIntro: string;
  storyIntro: string;
  exampleIntro: string;
  simplerIntro: string;
  teachBackIntro: string;
  questionAgain: string;
  praise: string[];
  coveredIntro: string;
  lessonDone: (title: string) => string;
  partialOpeners: string[];
  notYetOpeners: string[];
  rightPart: string;
  differentQuestion: string;
  giveUpForNow: (title: string) => string;
  nothingDue: string;
  revisionIntro: (count: number) => string;
  revisionQuestion: (title: string, question: string) => string;
  recallPassed: string[];
  recallFailed: string;
  practiceQuestion: string;
  practiceFeedbackGood: string;
  practiceFeedbackKeepGoing: string;
  revisionDone: string;
  safetyIntro: string;
  safetyClarifyIntro: string;
  safetyWarningsIntro: string;
  safetyStepsIntro: string;
  ordinals: string[];
  reporting: string;
  uncertaintyShort: string;
  anythingElse: string;
  readbackIntro: string;
  readbackQuestion: string;
  readbackJoin: string;
  readbackRetry: string;
  noAnswer: string;
  okay: string;
  stopping: string;
  redactedNote: string;
  /** Idle input that matches nothing Samjho knows. */
  outOfScope: (topics: string) => string;
  /** Lessons give one idea per turn, then offer the next step. */
  wantExample: string;
  readyForQuestion: string;
  /** The person asked something of their own during a lesson. */
  sideKnown: (title: string) => string;
  sideUnknown: string;
  backToLesson: string;
  /** Said at once when somebody wants a secret, before anything is checked. */
  neverTell: string;
  /** "How do I block my card?", "my card is lost". */
  blockCard: string;
  /** Ordinary money problems, with no sign of a cheat (src/engine/moneyProblem.ts). Each is followed by `moneyIfCheated`. */
  wrongTransfer: string;
  noCash: string;
  failedPayment: string;
  moneyIfCheated: string;
  /** Talk opened from the Check page. `word` is the verdict word. */
  aboutChecked: (word: string) => string;
  stillChecked: string;
};

const gu: ConversationStrings = {
  greeting: "નમસ્તે! હું સમજો છું. તમારી સાથે વાત કરીને આનંદ થયો. મનમાં જે હોય તે પૂછો.",
  greetingRevision: (title) => `નમસ્તે! આજે આપણે ${title} વિશે ફરી એક નાનો પ્રશ્ન કરીએ?`,
  help:
    "તમે કહી શકો: 'OTP સમજાવો', 'મને વાર્તા કહો', 'મને પ્રશ્ન પૂછો', 'ફરી કહો', કે કોઈ શંકાસ્પદ ફોન વિશે જણાવો.",
  lowConfidence: "માફ કરજો, મને બરાબર સંભળાયું નહીં. ફરી એક વાર કહેશો? મને કોઈ ઉતાવળ નથી.",
  askAgainPrompt: "તમે તૈયાર હો ત્યારે જવાબ આપો.",
  analogyIntro: "એક ઉદાહરણથી સમજીએ.",
  storyIntro: "એક નાની વાર્તા સાંભળો.",
  exampleIntro: "બીજી રીતે સમજીએ.",
  simplerIntro: "કોઈ વાંધો નહીં, વધુ સરળ રીતે કહું.",
  teachBackIntro: "હવે તમે મને કહો.",
  questionAgain: "હવે ફરી તમને પૂછું:",
  praise: ["વાહ, કેટલું સરસ કહ્યું!", "ખૂબ સરસ, તમે બરાબર સમજ્યા.", "વાહ, એકદમ સાચું!"],
  coveredIntro: "તમે આ કહ્યું:",
  lessonDone: (title) => `${title}નો પાઠ પૂરો થયો. કાલે હું તમને એક નાનો પ્રશ્ન યાદ કરાવીશ.`,
  partialOpeners: ["સરસ, તમે સારું સમજ્યા છો.", "હા, તમારી વાત સાચી દિશામાં છે.", "બસ, થોડું જ બાકી છે."],
  notYetOpeners: ["તમે કહ્યું તે સારું કર્યું. ચાલો, સાથે ફરી જોઈએ.", "ચિંતા ન કરો, હું તમારી સાથે છું.", "આ વાત ઘણાને અઘરી લાગે છે. શાંતિથી ફરી જોઈએ."],
  rightPart: "તમે આ સાચું કહ્યું:",
  differentQuestion: "હવે મને આ કહો:",
  giveUpForNow: (title) => `આજે ${title} પર ઘણી મહેનત કરી. થોડી વાર પછી ફરી પ્રયત્ન કરીશું.`,
  nothingDue: "હમણાં યાદ કરવા માટે કંઈ બાકી નથી. કોઈ નવો વિષય શીખીએ? જેમ કે 'OTP સમજાવો'.",
  revisionIntro: (count) => (count === 1 ? "ચાલો, એક નાનો પ્રશ્ન કરીએ." : `ચાલો, ${count} નાના પ્રશ્નો કરીએ.`),
  revisionQuestion: (title, question) => `${title}: ${question}`,
  recallPassed: ["સાચું! તમને બરાબર યાદ છે.", "ખૂબ સરસ, એકદમ સાચું.", "બરાબર!"],
  recallFailed: "કોઈ વાંધો નહીં. ફરી એક વાર ટૂંકમાં સમજીએ.",
  practiceQuestion: "હવે આ પ્રશ્નનો જવાબ આપો:",
  practiceFeedbackGood: "સરસ, હવે તમને યાદ છે.",
  practiceFeedbackKeepGoing: "કોઈ વાંધો નહીં. આ વિષય આપણે જલદી ફરી જોઈશું.",
  revisionDone: "આજનું રિવિઝન પૂરું થયું. શાબાશ!",
  safetyIntro: "તમારી વાત સાંભળી.",
  safetyClarifyIntro: "થોડું વધુ સમજવા માટે એક પ્રશ્ન:",
  safetyWarningsIntro: "ચેતવણીના સંકેતો:",
  safetyStepsIntro: "હવે શું કરવું:",
  ordinals: ["પહેલું", "બીજું", "ત્રીજું", "ચોથું", "પાંચમું", "છઠ્ઠું", "સાતમું"],
  reporting: "પૈસા ગયા હોય કે છેતરપિંડી લાગે, તો 1930 પર ફોન કરો અથવા cybercrime.gov.in પર ફરિયાદ કરો.",
  uncertaintyShort: "યાદ રાખો, સમજો ફોન કૉલ સાંભળી કે ચકાસી શકતું નથી. શંકા હોય તો બેંકને જાતે ફોન કરો.",
  anythingElse: "બીજું કંઈ મનમાં છે? નિરાંતે પૂછો.",
  readbackIntro: "હું બરાબર સમજ્યો કે નહીં તે ચકાસું. તમે કહ્યું કે",
  readbackQuestion: "બરાબર છે? હા કહો, અથવા સુધારો.",
  readbackJoin: ", અને ",
  readbackRetry: "ઠીક છે. શું થયું તે ફરીથી તમારા શબ્દોમાં કહો.",
  noAnswer: "સમજાયું. તમારે જે પૂછવું હોય તે પૂછો.",
  okay: "હા, હું સાંભળું છું.",
  stopping: "અટકી ગયા. હવે સલામતીનાં પગલાં જુઓ.",
  redactedNote: "તમારી વાતમાંના નંબર મેં છુપાવી દીધા છે. OTP, PIN કે CVV ક્યારેય કોઈને ન કહો, મને પણ નહીં.",
  outOfScope: (topics) =>
    `હું ફક્ત આ વિષયો જાણું છું: ${topics}. આ માટે, તમારી પાસબુક કે કાર્ડ પર છાપેલા નંબર પર તમારી બેંકને પૂછો.`,
  wantExample: "એક ઉદાહરણ સાંભળવું છે?",
  readyForQuestion: "હવે એક નાનો પ્રશ્ન પૂછું?",
  sideKnown: (title) => `સારો પ્રશ્ન. ${title} વિશે હું આટલું જાણું છું.`,
  sideUnknown: "સારો પ્રશ્ન, પણ તેનો જવાબ મને ખબર નથી. પાસબુક કે કાર્ડ પરના નંબર પર તમારી બેંકને પૂછો.",
  backToLesson: "ચાલો, આપણી વાત આગળ વધારીએ.",
  neverTell: "એ કોઈને ન કહેશો. બેંક, પોલીસ કે કોઈ કંપની તમને PIN, OTP, CVV કે પાસવર્ડ કહેવાનું ક્યારેય ન કહે.",
  blockCard:
    "હમણાં જ બેંકને ફોન કરો. નંબર પાસબુક કે બેંકની સત્તાવાર ઍપમાંથી લો. કહો: મારું કાર્ડ બંધ કરો. ઘણી બેંકોની ઍપમાં તમે જાતે પણ કાર્ડ બંધ કરી શકો. બેંક જે ફરિયાદ નંબર આપે તે લખી લો. ખાતામાંથી પૈસા ગયા હોય તો 1930 પર પણ ફોન કરો.",
  wrongTransfer:
    "આમાં બીજું કોઈ સામેલ ન હોય, તો ચિંતા ન કરો, આવું ઘણાથી થાય છે. આજે જ તમારી બેંકને કહો: પૈસા ખોટી જગ્યાએ ગયા છે. પાસબુક કે કાર્ડ પરના નંબર પર ફોન કરો, અથવા શાખામાં જાઓ. પેમેન્ટનો મેસેજ સાચવી રાખો. ઍપમાંથી મોકલ્યા હોય, તો એ જ ઍપમાં પણ ફરિયાદ કરો. બેંક સામેવાળાની બેંકને પૂછી શકે, પણ પૈસા પાછા આવશે જ એવું નક્કી ન કહેવાય.",
  noCash:
    "આમાં બીજું કોઈ સામેલ ન હોય, તો ચિંતા ન કરો, મશીનમાં ક્યારેક આવું થાય છે. ATM ની ચિઠ્ઠી કે મેસેજ સાચવી રાખો. તમારી પોતાની બેંકને આજે જ કહો, ભલે મશીન બીજી બેંકનું હોય. ફરિયાદ નંબર લખી લો. RBI ના નિયમ પ્રમાણે બેંકે આવા પૈસા 5 દિવસમાં પાછા જમા કરવાના હોય છે.",
  failedPayment:
    "આમાં બીજું કોઈ સામેલ ન હોય, તો ચિંતા ન કરો, આવું ક્યારેક થાય છે. હમણાં ફરી પૈસા ન ભરો. પહેલાં ઍપ કે પાસબુકમાં જુઓ કે પેમેન્ટ થયું છે કે નહીં. પેમેન્ટ ન થયું હોય, તો કપાયેલા પૈસા મોટે ભાગે થોડા દિવસમાં જાતે પાછા આવે છે. ન આવે, અથવા બે વાર કપાયા હોય, તો એ જ ઍપમાં ફરિયાદ કરો અને તમારી બેંકને કહો. મેસેજ સાચવી રાખો.",
  moneyIfCheated:
    "પૈસા પાછા મેળવવા OTP કે PIN કોઈને આપવાની જરૂર નથી. કોઈએ ફોન કર્યો હોય, મદદ કરી હોય કે કોઈના કહેવાથી આ થયું હોય, અથવા પૈસા કેમ ગયા એ સમજાતું ન હોય, તો તરત 1930 પર ફોન કરો અને બેંકને કાર્ડ અને UPI બંધ કરવાનું કહો.",
  aboutChecked: (word) => `તમે હમણાં તપાસેલો મેસેજ મારી પાસે છે. મારું પરિણામ હતું: ${word}. તેના વિશે શું પૂછવું છે?`,
  stillChecked: "તમે તપાસેલા મેસેજ વિશે:",
};

const en: ConversationStrings = {
  greeting: "Hello! I'm Samjho. It's lovely to talk with you. Ask me whatever is on your mind.",
  greetingRevision: (title) => `Hello! Shall we do one small question about ${title} again today?`,
  help:
    "You can say: 'Explain OTP', 'Tell me a story', 'Ask me a question', 'Say that again', or tell me about a suspicious call.",
  lowConfidence: "Sorry, I didn't catch that clearly. Could you say it once more? There's no hurry.",
  askAgainPrompt: "Answer whenever you're ready.",
  analogyIntro: "Let's understand it with an example.",
  storyIntro: "Here's a short story.",
  exampleIntro: "Let me put it another way.",
  simplerIntro: "No problem, let me say it more simply.",
  teachBackIntro: "Now you tell me.",
  questionAgain: "Let me ask you again:",
  praise: ["That was beautifully said!", "Very good, you've got it.", "Exactly right!"],
  coveredIntro: "You said:",
  lessonDone: (title) => `The ${title} lesson is done. Tomorrow I'll remind you with one small question.`,
  partialOpeners: ["Lovely, you've understood a good part of it.", "Yes, you're thinking the right way.", "You're nearly there."],
  notYetOpeners: ["Thank you for telling me. Let's look at it together.", "Don't worry, I'm here with you.", "Many people find this one hard. Let's take it slowly."],
  rightPart: "You were right about this:",
  differentQuestion: "Now tell me this:",
  giveUpForNow: (title) => `You've worked hard on ${title} today. Let's try again a bit later.`,
  nothingDue: "Nothing is due for revision right now. Shall we learn something new? Try 'Explain OTP'.",
  revisionIntro: (count) => (count === 1 ? "Let's do one small question." : `Let's do ${count} small questions.`),
  revisionQuestion: (title, question) => `${title}: ${question}`,
  recallPassed: ["Correct! You remember it well.", "Very good, exactly right.", "Right!"],
  recallFailed: "No problem. Let's go over it once more, briefly.",
  practiceQuestion: "Now try this question:",
  practiceFeedbackGood: "Good, now you remember it.",
  practiceFeedbackKeepGoing: "No problem. We'll come back to this topic soon.",
  revisionDone: "Today's revision is done. Well done!",
  safetyIntro: "I've heard what happened.",
  safetyClarifyIntro: "One question to understand better:",
  safetyWarningsIntro: "Warning signs:",
  safetyStepsIntro: "What to do now:",
  ordinals: ["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh"],
  reporting: "If you lost money or think it's fraud, call 1930 or file a complaint at cybercrime.gov.in.",
  uncertaintyShort: "Remember, Samjho cannot listen to or verify phone calls. If in doubt, call your bank yourself.",
  anythingElse: "Is there anything else on your mind?",
  readbackIntro: "Let me check I heard you right. You told me that",
  readbackQuestion: "Is that right? Say yes, or correct me.",
  readbackJoin: ", and ",
  readbackRetry: "Okay. Please tell me again what happened, in your own words.",
  noAnswer: "Okay. Ask me whatever you like.",
  okay: "Yes, I'm listening.",
  stopping: "Stopped. Please look at the safety steps now.",
  redactedNote: "I've hidden the numbers you said. Never tell anyone your OTP, PIN or CVV, not even me.",
  outOfScope: (topics) =>
    `I only know these topics: ${topics}. For this, please ask your bank using the number on your passbook or card.`,
  wantExample: "Want an example?",
  readyForQuestion: "Shall I ask you one small question?",
  sideKnown: (title) => `Good question. This is what I know about ${title}.`,
  sideUnknown: "Good question, but I don't know the answer. Please ask your bank, using the number on your passbook or card.",
  backToLesson: "Let's carry on where we were.",
  neverTell: "Don't tell them. No bank, police officer or company should ever ask you to tell them your PIN, OTP, CVV or password.",
  blockCard:
    "Call your bank now. Take the number from your passbook or the bank's official app. Say: please block my card. In many bank apps you can also block it yourself. Write down the complaint number they give you. If money has left your account, call 1930 too.",
  wrongTransfer:
    "If nobody else was involved, don't worry, this happens to many people. Tell your bank today that the money went to the wrong place. Call the number on your passbook or card, or go to your branch. Keep the payment message. If you sent it from an app, report it in that same app too. Your bank can ask the other person's bank, but nobody can promise that the money will come back.",
  noCash:
    "If nobody else was involved, don't worry, machines sometimes do this. Keep the ATM slip or the message. Tell your own bank today, even if the machine belongs to another bank. Write down the complaint number. Under RBI rules, the bank should put this money back within 5 days.",
  failedPayment:
    "If nobody else was involved, don't worry, this happens sometimes. Don't pay again yet. First look in the app or your passbook to see if the payment went through. If it did not, the money usually comes back by itself in a few days. If it doesn't, or if you paid twice, report it in that same app and tell your bank. Keep the message.",
  moneyIfCheated:
    "You never need to give anyone an OTP or PIN to get money back. If somebody called you, helped you or talked you into this, or money left that you cannot explain, call 1930 right away and ask your bank to block your card and UPI.",
  aboutChecked: (word) => `I still have the message you just checked. My result was: ${word}. What would you like to know about it?`,
  stillChecked: "About the message you checked:",
};

/** Raw Gujarati draft, for the reviewer sheet. */
export const CONVERSATION_GU_DRAFT = gu;
export const CONVERSATION_STRINGS: Record<ConvLang, ConversationStrings> = langTable("conversation", localise("conversation", gu, en), en);
