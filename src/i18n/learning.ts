// Strings for lessons, teach-back and revision.
// NOTE: Gujarati is a first draft and needs native-speaker review.

import type { LanguageCode } from "./languages";
import { langTable } from "./extra/registry";
import { localise } from "@/content/localise";

export type LearningStrings = {
  level1: string;
  learnByVoice: string;
  learnByVoiceHint: string;
  reviseByVoice: string;
  level2: string;
  level3: string;
  levelHint: string;
  next: string;
  previous: string;
  listen: string;
  stopListening: string;
  loadingAudio: string;
  explainDifferently: string;
  anotherWay: string;
  checkUnderstanding: string;
  teachBackTitle: string;
  teachBackIntro: string;
  answerPlaceholder: string;
  speakAnswer: string;
  stopRecording: string;
  transcribing: string;
  submitAnswer: string;
  resultUnderstood: string;
  resultPartial: string;
  resultNotYet: string;
  youGotRight: string;
  stillMissing: string;
  letsFix: string;
  tryQuestion: string;
  tryAgain: string;
  lessonDone: string;
  lessonDoneBody: string;
  nextReview: string;
  backToTopics: string;
  keyFacts: string;
  myths: string;
  myth: string;
  truth: string;
  safetyNotes: string;
  scenario: string;
  showSafeAnswer: string;
  statusLearned: string;
  statusInProgress: string;
  statusNew: string;
  stepOf: (n: number, total: number) => string;
  dueOn: (date: string) => string;
  factsChecked: (date: string) => string;
  factsNotChecked: string;
  // Revision
  reviseStart: string;
  recallTitle: string;
  recallPassed: string;
  recallFailed: string;
  recallReexplain: string;
  recallAnother: string;
  nextReviewIn: (days: number) => string;
  previouslyLearned: string;
  inProgress: string;
  testModeBanner: (days: number) => string;
  reviewedDraft: string;
  voiceNeedsLive: string;
};

const gu: LearningStrings = {
  learnByVoice: "આ પાઠ બોલીને શીખો",
  learnByVoiceHint: "સમજો બોલીને સમજાવશે અને તમે બોલીને જવાબ આપો",
  reviseByVoice: "બોલીને રિવિઝન કરો",
  level1: "સરળ અર્થ",
  level2: "રોજિંદું ઉદાહરણ",
  level3: "નાની વાર્તા",
  levelHint: "એક પછી એક સમજો. ગમે ત્યારે બીજી રીતે સમજાવવા કહી શકો છો.",
  next: "આગળ",
  previous: "પાછળ",
  listen: "સાંભળો",
  stopListening: "રુકો",
  loadingAudio: "અવાજ તૈયાર થઈ રહ્યો છે...",
  explainDifferently: "બીજી રીતે સમજાવો",
  anotherWay: "બીજી રીતે",
  checkUnderstanding: "મારી સમજ તપાસો",
  teachBackTitle: "તમારા શબ્દોમાં કહો",
  teachBackIntro: "ખોટું પડે તો ચિંતા નહીં. આ પરીક્ષા નથી, તમને મદદ કરવા માટે છે.",
  answerPlaceholder: "અહીં તમારો જવાબ લખો...",
  speakAnswer: "બોલીને જવાબ આપો",
  stopRecording: "બોલી લીધું",
  transcribing: "તમારો અવાજ લખાણમાં ફેરવી રહ્યા છીએ...",
  submitAnswer: "જવાબ તપાસો",
  resultUnderstood: "શાબાશ! તમે બરાબર સમજ્યા.",
  resultPartial: "સરસ શરૂઆત! થોડું બાકી છે.",
  resultNotYet: "કોઈ વાંધો નહીં, ચાલો ફરી સમજીએ.",
  youGotRight: "તમે સાચું કહ્યું",
  stillMissing: "આ વાત બાકી રહી",
  letsFix: "આ નાની ગેરસમજ સુધારીએ",
  tryQuestion: "હવે આ પ્રશ્નનો જવાબ આપો",
  tryAgain: "ફરી પ્રયાસ કરો",
  lessonDone: "પાઠ પૂરો થયો!",
  lessonDoneBody: "અમે આ વિષય તમને ફરી યાદ કરાવીશું, જેથી તે યાદ રહે.",
  nextReview: "આગળની યાદ",
  backToTopics: "બધા વિષયો",
  keyFacts: "મહત્ત્વની વાતો",
  myths: "સામાન્ય ગેરસમજ",
  myth: "ગેરસમજ",
  truth: "સાચું",
  safetyNotes: "સલામતી",
  scenario: "આવું થાય તો?",
  showSafeAnswer: "સલામત જવાબ જુઓ",
  statusLearned: "શીખી લીધું",
  statusInProgress: "ચાલુ છે",
  statusNew: "નવું",
  stepOf: (n, total) => `પગલું ${n} / ${total}`,
  dueOn: (date) => `યાદ કરવાની તારીખ: ${date}`,
  factsChecked: (date) => `હકીકતો છેલ્લે તપાસી: ${date}`,
  factsNotChecked: "આ પાઠની હકીકતો હજી કોઈ સત્તાવાર સ્રોત સાથે તપાસાઈ નથી.",
  reviseStart: "યાદ કરવાનું શરૂ કરો",
  recallTitle: "યાદ છે?",
  recallPassed: "ખૂબ સરસ! તમને યાદ છે.",
  recallFailed: "થોડું ભૂલાઈ ગયું છે. ચાલો ફરી જોઈએ.",
  recallReexplain: "ટૂંકમાં ફરી સમજીએ",
  recallAnother: "હવે આ પ્રશ્ન",
  nextReviewIn: (days) => `આગળની યાદ ${days} દિવસ પછી`,
  previouslyLearned: "પહેલાં શીખેલા",
  inProgress: "અધૂરા પાઠ",
  testModeBanner: (days) => `ટેસ્ટ મોડ: તારીખ ${days} દિવસ આગળ ધારી છે (સાચી તારીખ નથી).`,
  reviewedDraft: "આ લખાણની ગુજરાતી અને બેંકિંગ નિષ્ણાત દ્વારા સમીક્ષા બાકી છે.",
  voiceNeedsLive: "બોલીને જવાબ આપવા માટે લાઇવ મોડ જોઈએ. હમણાં લખીને જવાબ આપો.",
};

const en: LearningStrings = {
  learnByVoice: "Learn this lesson by voice",
  learnByVoiceHint: "Samjho explains out loud and you answer by speaking",
  reviseByVoice: "Revise by voice",
  level1: "Simple meaning",
  level2: "Everyday example",
  level3: "Short story",
  levelHint: "One step at a time. You can ask for another explanation whenever you like.",
  next: "Next",
  previous: "Back",
  listen: "Listen",
  stopListening: "Ruko / Stop",
  loadingAudio: "Preparing audio...",
  explainDifferently: "Explain differently",
  anotherWay: "Another way",
  checkUnderstanding: "Check my understanding",
  teachBackTitle: "Say it in your own words",
  teachBackIntro: "Don't worry about mistakes. This isn't a test, it's here to help you.",
  answerPlaceholder: "Type your answer here...",
  speakAnswer: "Answer by speaking",
  stopRecording: "I'm done",
  transcribing: "Turning your voice into text...",
  submitAnswer: "Check my answer",
  resultUnderstood: "Well done! You understood it.",
  resultPartial: "Good start! A little more to go.",
  resultNotYet: "That's okay, let's go over it again.",
  youGotRight: "What you got right",
  stillMissing: "What's still missing",
  letsFix: "Let's fix a small misunderstanding",
  tryQuestion: "Now try this question",
  tryAgain: "Try again",
  lessonDone: "Lesson complete!",
  lessonDoneBody: "We'll bring this topic back for revision so it stays with you.",
  nextReview: "Next revision",
  backToTopics: "All topics",
  keyFacts: "Key facts",
  myths: "Common misunderstandings",
  myth: "Myth",
  truth: "Truth",
  safetyNotes: "Safety",
  scenario: "What if this happens?",
  showSafeAnswer: "Show the safe answer",
  statusLearned: "Learned",
  statusInProgress: "In progress",
  statusNew: "New",
  stepOf: (n, total) => `Step ${n} of ${total}`,
  dueOn: (date) => `Revision due: ${date}`,
  factsChecked: (date) => `Facts last checked: ${date}`,
  factsNotChecked: "The facts in this lesson have not been checked against an official source yet.",
  reviseStart: "Start revision",
  recallTitle: "Do you remember?",
  recallPassed: "Great! You remembered.",
  recallFailed: "A little has slipped. Let's look again.",
  recallReexplain: "A quick reminder",
  recallAnother: "Now this question",
  nextReviewIn: (days) => `Next revision in ${days} day${days === 1 ? "" : "s"}`,
  previouslyLearned: "Previously learned",
  inProgress: "Lessons in progress",
  testModeBanner: (days) => `Test mode: the date is simulated ${days} day${days === 1 ? "" : "s"} ahead (not the real date).`,
  reviewedDraft: "This content still needs review by a native Gujarati speaker and a banking expert.",
  voiceNeedsLive: "Answering by voice needs live mode. Please type your answer for now.",
};

/** Raw Gujarati draft, for the reviewer sheet. */
export const LEARNING_GU_DRAFT = gu;
const STRINGS = langTable("learning", localise("learning", gu, en), en);

export function getLearningStrings(code: LanguageCode): LearningStrings {
  return STRINGS[code] ?? gu;
}
