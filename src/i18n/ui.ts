// UI labels for each available language.
// TypeScript makes sure every language has every label: if you add a new
// label to `UiStrings`, the build fails until every language has it.
//
// NOTE: The Gujarati text below is a first draft and has NOT yet been
// reviewed by a fluent native speaker. It must be reviewed before launch.

import type { LanguageCode } from "./languages";
import { langTable } from "./extra/registry";
import { localise } from "@/content/localise";

export type UiStrings = {
  // Common
  appName: string;
  tagline: string;
  back: string;
  optional: string;
  demoLabel: string;
  liveLabel: string;
  demoBanner: string;
  reviewPending: string;
  languageLabel: string;
  settings: string;

  // Home
  heroTitle: string;
  heroBody: string;
  talkCta: string;
  talkHint: string;
  learn: string;
  learnHint: string;
  check: string;
  checkHint: string;
  revise: string;
  reviseHint: string;
  family: string;
  familyHint: string;
  progressTitle: string;
  progressLearned: string;
  progressDue: string;
  progressOverall: string;
  progressEmpty: string;
  trustTitle: string;
  greeting: string;
  topicsCount: string;
  inProgressLabel: string;
  startRevision: string;
  allCaughtUp: string;
  rukoHint: string;
  typeInstead: string;
  typePlaceholder: string;
  testModeTitle: string;
  testModeBody: string;
  testModeAdvance: string;
  testModeReset: string;
  languagesTitle: string;
  languagesBody: string;
  langStatusReady: string;
  langStatusPlanned: string;
  langSpeechNote: string;
  trustBody: string;

  // Voice
  voiceTitle: string;
  stateIdle: string;
  stateListening: string;
  stateProcessing: string;
  stateSpeaking: string;
  stateError: string;
  tapToStop: string;
  transcriptLabel: string;
  transcriptHint: string;
  getAnswer: string;
  retry: string;
  replay: string;
  stop: string;
  responseLabel: string;
  demoSampleTitle: string;
  demoSampleNote: string;
  demoNoAudio: string;
  dontSaySecrets: string;
  redactedNote: string;
  checkingVoice: string;

  // Errors
  errMicDenied: string;
  errMicUnavailable: string;
  errNoSpeech: string;
  errEmptyAudio: string;
  errTimeout: string;
  errNetwork: string;
  errAuth: string;
  errRateLimited: string;
  errProvider: string;
  errPlayback: string;
  errBadRequest: string;
  errNoKey: string;
  errTooLong: string;
  errBudget: string;
  voiceResting: string;
  voiceRestingBody: string;

  // Learn
  learnTitle: string;
  learnSubtitle: string;
  stepSimple: string;
  stepAnalogy: string;
  stepStory: string;
  stepTeachBack: string;
  lessonPlanTitle: string;
  lessonComing: string;
  askAboutThis: string;

  // Suspicious situation
  checkTitle: string;
  checkSubtitle: string;
  checkStepsTitle: string;
  checkStep1: string;
  checkStep2: string;
  checkStep3: string;
  checkStep4: string;
  reportTitle: string;
  report1930: string;
  reportPortal: string;
  limitsNote: string;
  checkerComing: string;

  // Revise
  reviseTitle: string;
  reviseSubtitle: string;
  reviseEmpty: string;
  reviseDue: string;
  reviseUpcoming: string;

  // Family
  familyTitle: string;
  familyBody: string;
  familyRule1: string;
  familyRule2: string;
  familyRule3: string;
  familyComing: string;

  // Settings
  settingsTitle: string;
  voiceModeTitle: string;
  voiceModeDemo: string;
  voiceModeLive: string;
  privacyTitle: string;
  privacyStored: string;
  privacyNever: string;
  privacySpeech: string;
  deleteData: string;
  deleteConfirm: string;
  deleteYes: string;
  deleteDone: string;
  cancel: string;
  todayTitle: string;
  todayReviseTitle: string;
  todayReviseBody: string;
  todayNextTitle: string;
  todayNextBody: string;
  todayDoneTitle: string;
  todayDoneBody: string;
  checkShort: string;
  checkShortHint: string;
  /** Home: one line under the greeting that says what Samjho is for. */
  homeLede: string;
  homeCheckPaste: string;
  homeHelpTitle: string;
  homeHelpHint: string;
  homeHelpCallLabel: string;
  homeLearnTitle: string;
  learnGroupBasics: string;
  learnGroupScams: string;
  familyShortHint: string;
  learnShortHint: string;
  homePrivacy: string;
  draftPill: string;
  draftNote: string;
  machinePill: string;
  machineNote: string;
  langLoading: string;
  previewGroup: string;
  previewSpoken: string;
  langLoadFailed: string;
  voiceTested: string;
  voiceUntested: string;
  timelineLabel: string;
  timelineNow: string;
  reviseTodayTitle: string;
  reviseTodayBody: string;
  answerByVoice: string;
  orTypeAnswer: string;
  devOnly: string;
  tellWhatHappened: string;
};

const gu: UiStrings = {
  appName: "સમજો",
  tagline: "વિશ્વાસ કરતાં પહેલાં સમજો",
  back: "પાછા જાઓ",
  optional: "વૈકલ્પિક",
  demoLabel: "ડેમો",
  liveLabel: "લાઇવ અવાજ",
  demoBanner: "ડેમો મોડ: સાચી અવાજ ઓળખ કે ઑડિયો ચાલુ નથી. નમૂનાના પ્રશ્નો વાપરવામાં આવે છે.",
  reviewPending: "ગુજરાતી લખાણની સમીક્ષા હજી બાકી છે.",
  languageLabel: "ભાષા",
  settings: "સેટિંગ્સ",

  heroTitle: "બોલો. સમજો. સુરક્ષિત રહો.",
  heroBody: "તમારી ભાષામાં બોલીને પૂછો. સમજો તમને સમજાવશે, પ્રશ્ન પૂછશે અને યાદ રાખવામાં મદદ કરશે.",
  talkCta: "સમજો સાથે વાત કરો",
  talkHint: "ટાઇપ કરવાની જરૂર નથી, બસ બોલો",
  learn: "બેંકિંગ શીખો",
  learnHint: "OTP, UPI PIN, KYC અને વધુ, સરળ શબ્દોમાં.",
  check: "કોલ કે મેસેજ તપાસો",
  checkHint: "કોઈ પૈસા, OTP કે ખાનગી માહિતી માંગે ત્યારે માર્ગદર્શન.",
  revise: "શીખેલું ફરી યાદ કરો",
  reviseHint: "વિષયો ફરી જુઓ અને સમજ પાકી કરો.",
  family: "પરિવારનો અવાજ",
  familyHint: "પરિવારે રેકોર્ડ કરેલો પ્રેમભર્યો સંદેશ સાંભળો.",
  progressTitle: "તમારી પ્રગતિ",
  progressLearned: "શીખેલા વિષયો",
  progressDue: "યાદ કરવાના",
  progressOverall: "કુલ પ્રગતિ",
  progressEmpty: "તમે હજી કોઈ પાઠ શરૂ કર્યો નથી.",
  trustTitle: "તમારી સલામતી સૌથી પહેલાં.",
  greeting: "નમસ્તે",
  topicsCount: "5 વિષયો",
  inProgressLabel: "ચાલુ પાઠ",
  startRevision: "યાદ કરો",
  allCaughtUp: "આજે યાદ કરવાનું કંઈ બાકી નથી.",
  rukoHint: "શંકા લાગે તો રુકો. ઉતાવળ ન કરો.",
  typeInstead: "અથવા લખીને પૂછો",
  typePlaceholder: "દા.ત. OTP એટલે શું?",
  testModeTitle: "ડેવલપર ટેસ્ટ મોડ",
  testModeBody: "યાદ કરવાનું ટેસ્ટ કરવા તારીખ આગળ ધારો. આ સાચી તારીખ બદલતું નથી અને સ્પષ્ટ રીતે દેખાડાય છે.",
  testModeAdvance: "1 દિવસ આગળ",
  testModeReset: "સાચી તારીખ પર પાછા",
  languagesTitle: "ભાષાઓ",
  languagesBody: "ભાષા ત્યારે જ ઉમેરાય છે જ્યારે તેનો આખો શીખવાનો અને અવાજનો અનુભવ તપાસાઈ જાય.",
  langStatusReady: "ઉપલબ્ધ (સમીક્ષા બાકી)",
  langStatusPlanned: "આયોજિત",
  langSpeechNote: "અવાજ સેવા",
  trustBody: "સમજો ક્યારેય તમારો OTP (ઓટીપી), UPI PIN (યુપીઆઈ પિન), CVV (સીવીવી) કે પાસવર્ડ નહીં માંગે.",

  voiceTitle: "સમજો સાથે વાત કરો",
  stateIdle: "બોલવા માટે ટૅપ કરો",
  stateListening: "સમજો સાંભળી રહ્યું છે...",
  stateProcessing: "તમારો પ્રશ્ન સમજી રહ્યા છીએ...",
  stateSpeaking: "સમજો સમજાવી રહ્યું છે...",
  stateError: "બરાબર સંભળાયું નહીં. કૃપા કરીને ફરી પ્રયાસ કરો.",
  tapToStop: "બોલી લો પછી ફરી ટૅપ કરો",
  transcriptLabel: "તમે કહ્યું",
  transcriptHint: "કંઈ ખોટું લખાયું હોય તો સુધારી શકો છો.",
  getAnswer: "જવાબ મેળવો",
  retry: "ફરી બોલો",
  replay: "ફરી સાંભળો",
  stop: "રુકો",
  responseLabel: "સમજોનો જવાબ",
  demoSampleTitle: "નમૂનાનો પ્રશ્ન પસંદ કરો",
  demoSampleNote: "નમૂનાનું લખાણ: આ સાચી અવાજ ઓળખ નથી.",
  demoNoAudio: "ડેમો: કોઈ ઑડિયો બનાવવામાં આવ્યો નથી.",
  dontSaySecrets: "તમારો OTP (ઓટીપી), PIN (પિન) કે CVV (સીવીવી) ક્યારેય મોટેથી ન બોલો. સમજો નંબર છુપાવે તે પહેલાં તમારું રેકોર્ડિંગ લખાણ માટે Sarvam કે Groq ને જાય છે.",
  redactedNote: "કોડ કે કાર્ડ નંબર જેવા લાગતા અંકો છુપાવી દીધા છે.",
  checkingVoice: "અવાજ સેવા તપાસી રહ્યા છીએ...",

  errMicDenied: "માઇક્રોફોનની પરવાનગી નથી. બ્રાઉઝરના સેટિંગ્સમાં માઇક્રોફોન ચાલુ કરો.",
  errMicUnavailable: "આ ઉપકરણ પર માઇક્રોફોન મળ્યો નહીં.",
  errNoSpeech: "બરાબર સંભળાયું નહીં. કૃપા કરીને ફરી પ્રયાસ કરો.",
  errEmptyAudio: "રેકોર્ડિંગ ખૂબ ટૂંકું હતું. થોડું લાંબું બોલો.",
  errTimeout: "અવાજ હમણાં આરામ કરે છે. તમે લખીને પૂછી શકો છો.",
  errNetwork: "ઇન્ટરનેટ જોડાણમાં તકલીફ છે. ફરી પ્રયાસ કરો.",
  errAuth: "અવાજ હમણાં આરામ કરે છે. તમે લખીને પૂછી શકો છો.",
  errRateLimited: "હમણાં ઘણી વિનંતીઓ આવી છે. થોડી વાર પછી પ્રયાસ કરો.",
  errProvider: "અવાજ હમણાં આરામ કરે છે. તમે લખીને પૂછી શકો છો.",
  errPlayback: "અવાજ વગાડી શકાયો નહીં. ફોનનો અવાજ ચાલુ છે કે નહીં તે જુઓ અને ફરી સાંભળો.",
  errBadRequest: "આ વિનંતી પ્રક્રિયા કરી શકાઈ નહીં.",
  errNoKey: "અવાજ હમણાં આરામ કરે છે. તમે લખીને પૂછી શકો છો.",
  errTooLong: "બહુ લાંબું થઈ ગયું. 30 સેકન્ડથી ટૂંકું બોલો.",
  errBudget: "આજે અવાજ આરામ કરે છે. તમે વાંચી અને લખી શકો છો. પહેલાં સાંભળેલા પાઠ ફરી વાગી શકે છે.",
  voiceResting: "અવાજ થોડી વાર આરામ કરે છે.",
  voiceRestingBody: "બધું લખાણમાં ચાલુ છે. પહેલાં સાંભળેલા પાઠ હજી વાગે છે.",

  learnTitle: "બેંકિંગ શીખો",
  learnSubtitle: "એક વિષય પસંદ કરો. દરેક પાઠ સરળ ભાષામાં, પગલે પગલે.",
  stepSimple: "સરળ અર્થ",
  stepAnalogy: "રોજિંદું ઉદાહરણ",
  stepStory: "નાની વાર્તા",
  stepTeachBack: "તમારા શબ્દોમાં કહો",
  lessonPlanTitle: "આ પાઠમાં શું હશે",
  lessonComing: "પૂરો પાઠ આગળના તબક્કામાં આવશે. હમણાં તમે આ વિષય વિશે સમજોને પૂછી શકો છો.",
  askAboutThis: "આ વિશે પૂછો",

  checkTitle: "કોલ કે મેસેજ તપાસો",
  checkSubtitle: "કોઈ OTP, PIN, પૈસા કે લિંક પર ક્લિક કરવાનું કહે, તો પહેલાં આ કરો.",
  checkStepsTitle: "તરત શું કરવું",
  checkStep1: "OTP, UPI PIN, CVV કે પાસવર્ડ કોઈને ન આપો.",
  checkStep2: "અણધારી પેમેન્ટ વિનંતી મંજૂર ન કરો.",
  checkStep3: "શંકાસ્પદ વ્યક્તિ સાથે વાત બંધ કરો.",
  checkStep4: "પાસબુક, કાર્ડ કે સત્તાવાર ઍપ પરના નંબર પર તમે પોતે બેંકનો સંપર્ક કરો.",
  reportTitle: "છેતરપિંડી થઈ હોય તો",
  report1930: "રાષ્ટ્રીય સાયબર ક્રાઇમ હેલ્પલાઇન 1930 પર ફોન કરો.",
  reportPortal: "cybercrime.gov.in પર ફરિયાદ નોંધાવો.",
  limitsNote: "સમજો ફોન કૉલ સાંભળી શકતું નથી, કૉલ કરનારની ઓળખ ચકાસી શકતું નથી, અને તમારા બેંક ખાતા સાથે જોડાયેલું નથી.",
  checkerComing: "તમારી સ્થિતિ બોલીને તપાસવાની સુવિધા આગળના તબક્કામાં આવશે.",

  reviseTitle: "શીખેલું ફરી યાદ કરો",
  reviseSubtitle: "દિવસ 1, 3, 7 અને 21 પર વિષયો ફરી પૂછવામાં આવશે.",
  reviseEmpty: "પહેલાં એક પાઠ શીખો.",
  reviseDue: "આજે યાદ કરવાના",
  reviseUpcoming: "પછી યાદ કરવાના",

  familyTitle: "પરિવારનો અવાજ",
  familyBody: "પરિવારનું કોઈ સભ્ય પોતાના અવાજમાં ટૂંકો પ્રોત્સાહક સંદેશ રેકોર્ડ કરી શકે છે.",
  familyRule1: "ફક્ત સાચું રેકોર્ડિંગ. AI અવાજની નકલ ક્યારેય નહીં.",
  familyRule2: "રેકોર્ડ કરનારની પરવાનગી જરૂરી.",
  familyRule3: "તમે ગમે ત્યારે સાંભળી, બદલી કે કાઢી શકો છો.",
  familyComing: "આ સુવિધા આગળના તબક્કામાં આવશે.",

  settingsTitle: "સેટિંગ્સ અને ગોપનીયતા",
  voiceModeTitle: "અવાજ મોડ",
  voiceModeDemo: "ડેમો મોડ: API કી ગોઠવેલી નથી, તેથી નમૂનાના પ્રશ્નો વપરાય છે અને ઑડિયો બનતો નથી.",
  voiceModeLive: "લાઇવ મોડ: તમારો અવાજ લખાણમાં ફેરવવા માટે Sarvam કે Groq પર મોકલાય છે. જવાબ Sarvam બોલે છે.",
  privacyTitle: "તમારી માહિતી",
  privacyStored: "તમારી ભાષા અને શીખવાની પ્રગતિ ફક્ત આ ઉપકરણ પર સચવાય છે.",
  privacyNever: "સમજો ક્યારેય OTP (ઓટીપી), UPI PIN (યુપીઆઈ પિન), CVV (સીવીવી), પાસવર્ડ કે પૂરો કાર્ડ નંબર માંગતું કે સાચવતું નથી.",
  privacySpeech: "રેકોર્ડિંગ આ ઉપકરણ પર કે સમજો પાસે સચવાતું નથી. લખાણ બનાવવા માટે મૂળ રેકોર્ડિંગ Sarvam કે Groq ને મોકલાય છે; નંબર ફક્ત પાછા આવેલા લખાણમાં છુપાવાય છે.",
  deleteData: "બધું ભૂંસી નાખો (આ ફોનમાંથી)",
  deleteConfirm: "ખાતરી છે? તમારી ભાષા અને પ્રગતિ કાઢી નાખવામાં આવશે.",
  deleteYes: "હા, કાઢી નાખો",
  deleteDone: "તમારી માહિતી કાઢી નાખવામાં આવી.",
  cancel: "રદ કરો",
  todayTitle: "આજે",
  todayReviseTitle: "આજનો 1 મિનિટનો પ્રશ્ન",
  todayReviseBody: "યાદ તાજું કરવાનો સમય. બોલીને જવાબ આપો.",
  todayNextTitle: "આગળનો પાઠ",
  todayNextBody: "થોડી મિનિટમાં બોલીને શીખો.",
  todayDoneTitle: "આજે બધું પૂરું",
  todayDoneBody: "શાબાશ! આગળનો પ્રશ્ન સમયસર આવશે.",
  checkShort: "ફોન / મેસેજ તપાસો",
  checkShortHint: "શંકા હોય તો કહો",
  // Draft Gujarati (new in the redesign): needs review by a fluent speaker.
  homeLede: "બેંકનો કોઈ પણ સવાલ તમારી ભાષામાં પૂછો, કે શંકાસ્પદ ફોન કે મેસેજ તપાસો.",
  homeCheckPaste: "મેસેજ ચોંટાડો",
  homeHelpTitle: "પૈસા ગયા કે OTP આપી દીધો?",
  homeHelpHint: "હમણાં શું કરવું તે જુઓ",
  homeHelpCallLabel: "સાયબર છેતરપિંડી હેલ્પલાઇન 1930 પર ફોન કરો",
  homeLearnTitle: "શીખતા રહો",
  learnGroupBasics: "બેંકના મૂળ શબ્દો",
  learnGroupScams: "છેતરપિંડીની રીતો",
  familyShortHint: "પ્રિયજનનો અવાજ સાંભળો",
  learnShortHint: "બેંકિંગના શબ્દો",
  homePrivacy: "સમજો ક્યારેય OTP (ઓટીપી), PIN (પિન) કે પાસવર્ડ નહીં માંગે. તમારી માહિતી આ ફોનમાં જ રહે છે.",
  draftPill: "ડ્રાફ્ટ અનુવાદ",
  draftNote: "ગુજરાતી લખાણ હજી ડ્રાફ્ટ છે. મૂળ ગુજરાતી ભાષી અને બેંકિંગ નિષ્ણાત તપાસશે.",
  machinePill: "મશીન અનુવાદ",
  previewGroup: "પ્રિવ્યૂ ભાષાઓ (મશીન અનુવાદ)",
  previewSpoken: "આ ભાષા નવી છે. કંઈ સમજાય નહીં તો પરિવારના કોઈ સભ્યને પૂછો.",
  machineNote: "આ ભાષા અંગ્રેજીમાંથી મશીનથી અનુવાદિત છે અને કોઈ મૂળ ભાષીએ તપાસી નથી. ભૂલો હોઈ શકે. સલામતીના નિયમો એ જ રહે છે.",
  langLoading: "ભાષા લાવી રહ્યા છીએ…",
  langLoadFailed: "આ ભાષા અત્યારે લાવી શકાઈ નહીં. ઇન્ટરનેટ તપાસીને ફરી પ્રયત્ન કરો.",
  voiceTested: "અવાજ ચકાસાયેલ",
  voiceUntested: "અવાજ હજી ચકાસાયો નથી",
  timelineLabel: "યાદ કરવાનો ક્રમ (દિવસ)",
  timelineNow: "હવે",
  reviseTodayTitle: "આજનો 1 મિનિટનો પ્રશ્ન",
  reviseTodayBody: "એક નાનો પ્રશ્ન. બોલીને જવાબ આપો.",
  answerByVoice: "બોલીને જવાબ આપો",
  orTypeAnswer: "અથવા અહીં લખીને જવાબ આપો",
  devOnly: "ડેવલપર માટે",
  tellWhatHappened: "શું થયું તે કહો",
};

const en: UiStrings = {
  appName: "Samjho",
  tagline: "Understand Before You Trust",
  back: "Back",
  optional: "Optional",
  demoLabel: "Demo",
  liveLabel: "Live voice",
  demoBanner: "Demo mode: real speech recognition and audio are off. Sample questions are used instead.",
  reviewPending: "Gujarati text is still awaiting native-speaker review.",
  languageLabel: "Language",
  settings: "Settings",

  heroTitle: "Speak freely. Understand banking. Stay safer.",
  heroBody: "Ask out loud in your language. Samjho explains, checks your understanding and helps you remember.",
  talkCta: "Talk to Samjho",
  talkHint: "No typing needed, just speak",
  learn: "Learn Banking",
  learnHint: "Understand OTP, UPI PIN, KYC and more in simple words.",
  check: "Check a Suspicious Situation",
  checkHint: "Get guidance when someone asks for money, OTPs or sensitive information.",
  revise: "Revise What I Learned",
  reviseHint: "Revisit concepts and strengthen your understanding.",
  family: "Family Voice",
  familyHint: "Listen to a caring message recorded by your family.",
  progressTitle: "Your progress",
  progressLearned: "Concepts learned",
  progressDue: "Due for revision",
  progressOverall: "Overall progress",
  progressEmpty: "You haven't started a lesson yet.",
  trustTitle: "Your safety comes first.",
  greeting: "Namaste",
  topicsCount: "5 topics",
  inProgressLabel: "In progress",
  startRevision: "Revise now",
  allCaughtUp: "Nothing due for revision today.",
  rukoHint: "If something feels wrong, stop. Don't rush.",
  typeInstead: "Or type your question",
  typePlaceholder: "e.g. What is an OTP?",
  testModeTitle: "Developer test mode",
  testModeBody: "Simulate the date moving forward to test revision. This never changes the real date and is always clearly shown.",
  testModeAdvance: "Move 1 day ahead",
  testModeReset: "Back to the real date",
  languagesTitle: "Languages",
  languagesBody: "A language is only offered once its full learning and voice journey has been written, reviewed and tested.",
  langStatusReady: "Available (review pending)",
  langStatusPlanned: "Planned",
  langSpeechNote: "Speech service",
  trustBody: "Samjho will never ask you for your OTP, UPI PIN, CVV or password.",

  voiceTitle: "Talk to Samjho",
  stateIdle: "Tap to speak",
  stateListening: "I'm listening...",
  stateProcessing: "Understanding your question...",
  stateSpeaking: "Samjho is explaining...",
  stateError: "Couldn't hear that clearly. Please try again.",
  tapToStop: "Tap again when you're done",
  transcriptLabel: "You said",
  transcriptHint: "You can correct anything that was written wrongly.",
  getAnswer: "Get answer",
  retry: "Speak again",
  replay: "Replay",
  stop: "Ruko / Stop",
  responseLabel: "Samjho's answer",
  demoSampleTitle: "Pick a sample question",
  demoSampleNote: "Sample transcript: this is not real speech recognition.",
  demoNoAudio: "Demo: no audio was generated.",
  dontSaySecrets: "Never say your OTP, PIN or CVV out loud. Your recording goes to Sarvam or Groq to be written down before Samjho can hide any numbers.",
  redactedNote: "Numbers that looked like a code or card number were hidden.",
  checkingVoice: "Checking the voice service...",

  errMicDenied: "Microphone permission is off. Allow the microphone in your browser settings.",
  errMicUnavailable: "No microphone was found on this device.",
  errNoSpeech: "Couldn't hear that clearly. Please try again.",
  errEmptyAudio: "The recording was too short. Please speak a little longer.",
  errTimeout: "Voice is resting. You can type instead.",
  errNetwork: "There's a problem with the internet connection. Please try again.",
  errAuth: "Voice is resting. You can type instead.",
  errRateLimited: "Too many requests right now. Please try again shortly.",
  errProvider: "Voice is resting. You can type instead.",
  errPlayback: "The audio could not be played. Check your phone's volume and press Replay.",
  errBadRequest: "This request couldn't be processed.",
  errNoKey: "Voice is resting. You can type instead.",
  errTooLong: "That was a bit long. Please speak for under 30 seconds.",
  errBudget: "Voice is resting for today. You can still read and type, and lessons you already heard can play again.",
  voiceResting: "Voice is resting for a little while.",
  voiceRestingBody: "Everything still works as text. Lessons you already heard still play.",

  learnTitle: "Learn Banking",
  learnSubtitle: "Pick a topic. Every lesson uses simple words, one step at a time.",
  stepSimple: "Simple meaning",
  stepAnalogy: "Everyday example",
  stepStory: "Short story",
  stepTeachBack: "Say it in your words",
  lessonPlanTitle: "What this lesson covers",
  lessonComing: "The full lesson arrives in the next phase. For now, you can ask Samjho about this topic.",
  askAboutThis: "Ask about this",

  checkTitle: "Check a Suspicious Situation",
  checkSubtitle: "If someone asks for an OTP, PIN, money or to click a link, do this first.",
  checkStepsTitle: "What to do right now",
  checkStep1: "Don't share OTPs, UPI PINs, CVVs or passwords.",
  checkStep2: "Don't approve unexpected payment requests.",
  checkStep3: "Stop talking to the suspicious person.",
  checkStep4: "Contact your bank yourself, using the number on your passbook, card or official app.",
  reportTitle: "If you've been defrauded",
  report1930: "Call the National Cyber Crime Helpline: 1930.",
  reportPortal: "File a complaint at cybercrime.gov.in.",
  limitsNote: "Samjho can't listen to phone calls, can't verify who is calling, and isn't connected to your bank account.",
  checkerComing: "Describing your situation by voice arrives in the next phase.",

  reviseTitle: "Revise What I Learned",
  reviseSubtitle: "Topics come back on day 1, 3, 7 and 21.",
  reviseEmpty: "Learn a lesson first.",
  reviseDue: "Due today",
  reviseUpcoming: "Coming up",

  familyTitle: "Family Voice",
  familyBody: "A family member can record a short, encouraging message in their own voice.",
  familyRule1: "Genuine recordings only. Never AI voice cloning.",
  familyRule2: "The person recording must give consent.",
  familyRule3: "You can play, replace or delete it at any time.",
  familyComing: "This feature arrives in a later phase.",

  settingsTitle: "Settings & privacy",
  voiceModeTitle: "Voice mode",
  voiceModeDemo: "Demo mode: no API key is configured, so sample questions are used and no audio is generated.",
  voiceModeLive: "Live mode: your voice is sent to Sarvam or Groq to turn it into text. Sarvam speaks the answer.",
  privacyTitle: "Your information",
  privacyStored: "Your language and learning progress are saved only on this device.",
  privacyNever: "Samjho never asks for or stores OTPs, UPI PINs, CVVs, passwords or full card numbers.",
  privacySpeech: "Recordings are not saved on this device or by Samjho. The raw recording is sent to Sarvam or Groq to be turned into text; numbers are hidden only in the text that comes back.",
  deleteData: "Delete everything (on this phone)",
  deleteConfirm: "Are you sure? Your language and progress will be deleted.",
  deleteYes: "Yes, delete",
  deleteDone: "Your data was deleted.",
  cancel: "Cancel",
  todayTitle: "Today",
  todayReviseTitle: "Today's 1-minute question",
  todayReviseBody: "Time to refresh your memory. Answer by speaking.",
  todayNextTitle: "Next lesson",
  todayNextBody: "Learn it by voice in a few minutes.",
  todayDoneTitle: "All done for today",
  todayDoneBody: "Well done! Your next question will come on time.",
  checkShort: "Check a call or message",
  checkShortHint: "Tell me if something feels wrong",
  homeLede: "Ask any banking question in your own words, or check a call or message that worries you.",
  homeCheckPaste: "Paste a message",
  homeHelpTitle: "Lost money or shared an OTP?",
  homeHelpHint: "See what to do right now",
  homeHelpCallLabel: "Call 1930, the cyber fraud helpline",
  homeLearnTitle: "Keep learning",
  learnGroupBasics: "Banking basics",
  learnGroupScams: "Common scam tricks",
  familyShortHint: "A loved one's voice",
  learnShortHint: "Banking words",
  homePrivacy: "Samjho never asks for your OTP, PIN or password. Your data stays on this phone.",
  draftPill: "Draft translation",
  draftNote: "Gujarati text is still a draft. A native speaker and a banking expert will review it.",
  machinePill: "Machine translated",
  previewGroup: "Preview languages (machine translated)",
  previewSpoken: "This language is new. Ask a family member if anything is unclear.",
  machineNote: "This language is machine-translated from English and has not been checked by a native speaker. There may be mistakes. The safety rules stay the same.",
  langLoading: "Getting the language…",
  langLoadFailed: "Couldn't get this language right now. Check the internet and try again.",
  voiceTested: "Voice tested",
  voiceUntested: "Voice not tested yet",
  timelineLabel: "Review schedule (days)",
  timelineNow: "Now",
  reviseTodayTitle: "Today's 1-minute question",
  reviseTodayBody: "One small question. Answer by speaking.",
  answerByVoice: "Answer by voice",
  orTypeAnswer: "Or type your answer here",
  devOnly: "For developers",
  tellWhatHappened: "Tell me what happened",
};

// Only languages with `available: true` need an entry here.
/** Raw Gujarati draft, for the reviewer sheet. */
export const UI_GU_DRAFT = gu;
const UI = langTable("ui", localise("ui", gu, en), en);

export function getUiStrings(code: LanguageCode): UiStrings {
  const strings = UI[code];
  if (!strings) throw new Error(`No UI strings for language: ${code}`);
  return strings;
}
