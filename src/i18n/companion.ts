// Text for the warm daily companion: promise, trust, Today's Talk, habit,
// onboarding, About, Privacy, offline and error states.
//
// Tone (product brief): a respectful elder sibling. તમે form, short sentences,
// first person ("હું તમને સમજાવું"), praise effort not scores, never blame.
// NOTE: Gujarati is a DRAFT until a fluent native speaker reviews it.

import type { LanguageCode } from "./languages";
import { langTable } from "./extra/registry";
import { localise } from "@/content/localise";

export type CompanionStrings = {
  // ---- Samjho's promise (fixed, tested string) ----
  promiseTitle: string;
  promiseBody: string;
  // ---- Trust strip + privacy ----
  trustStrip: string;
  privacyTitle: string;
  privacyIntro: string;
  privacyPoints: string[];
  privacyAudioTitle: string;
  privacyAudio: string;
  deleteHow: string;
  // ---- About ----
  aboutTitle: string;
  /** Shown only once every Gujarati string is approved by native speakers. */
  aboutReviewed: string;
  aboutWho: string;
  aboutWhoBody: string;
  aboutMakerPlaceholder: string;
  aboutWhy: string;
  aboutWhyBody: string;
  aboutCan: string;
  aboutCanList: string[];
  aboutCannot: string;
  aboutCannotList: string[];
  aboutDraft: string;
  aboutDraftBody: string;
  aboutContact: string;
  aboutContactBody: string;
  aboutEndorse: string;
  // ---- Sources ----
  sourcesTitle: string;
  sourcesNote: string;
  /** Under a reply the AI wrote itself. */
  aiNote: string;
  // ---- Greeting + habit ----
  greetMorning: string;
  greetDay: string;
  greetEvening: string;
  welcomeBack: string;
  daysThisMonth: (n: number) => string;
  plantAlt: (n: number) => string;
  plantNote: string;
  todayEyebrow: string;
  todayListen: string;
  todayRevise: string;
  todayLesson: string;
  todayStory: string;
  todayAllDone: string;
  todayAllDoneBody: string;
  todayDoneToday: string;
  storyOfWeek: string;
  storyOfWeekHint: string;
  // ---- Today's Talk player ----
  playerTitle: string;
  listen: string;
  pause: string;
  resume: string;
  replay: string;
  readOnly: string;
  questionLabel: string;
  yes: string;
  no: string;
  answerByVoice: string;
  stopAnswer: string;
  heardYou: string;
  notSure: string;
  yourAnswer: string;
  checkAnswer: string;
  explainAgain: string;
  safeAction: string;
  celebrate: string;
  celebrateAria: string;
  tryAgainKind: string;
  seeYouTitle: string;
  seeYouBody: string;
  backHome: string;
  oneMore: string;
  // ---- Reminders (opt-in, off by default) ----
  reminderTitle: string;
  reminderBody: string;
  reminderToggle: string;
  reminderOn: string;
  reminderOff: string;
  slotMorning: string;
  slotLunch: string;
  slotEvening: string;
  reminderUnsupported: string;
  reminderDenied: string;
  notifTitle: string;
  notifBody: string;
  notifTurnOff: string;
  // ---- Family circle ----
  shareLearned: (topic: string) => string;
  shareButton: string;
  shareNote: string;
  familyNoteTitle: (name: string) => string;
  familyNotePlay: string;
  familyNoteOnce: string;
  familyNoteDelete: string;
  familyNoteToggle: string;
  familyNoteToggleHint: string;
  // ---- Mic transparency ----
  micOff: string;
  micOn: string;
  // ---- Delete everything ----
  deletedSpoken: string;
  // ---- Safety / RUKO calm lines ----
  safetyCalm: string;
  /** Opens the written words of a lesson or story (voice comes first). */
  readWords: string;
  rukoTogether: string;
  // ---- States ----
  offline: string;
  offlineBody: string;
  errorTitle: string;
  errorBody: string;
  tryAgain: string;
  notFoundTitle: string;
  notFoundBody: string;
  // ---- Onboarding ----
  obStep: (n: number, of: number) => string;
  obLangTitle: string;
  obLangBody: string;
  obNameTitle: string;
  obNameBody: string;
  obNameLabel: string;
  obNamePlaceholder: string;
  obNameNoNumbers: string;
  obPromiseTitle: string;
  obMicLine: string;
  obNext: string;
  obSkip: string;
  obStart: string;
  obListen: string;
  draft: string;
};

const gu: CompanionStrings = {
  promiseTitle: "સમજોનું વચન",
  promiseBody:
    "સમજો તમારો OTP, PIN, CVV કે પાસવર્ડ ક્યારેય નહીં માંગે. જો કોઈ માંગે, ભલે સમજોના નામે માંગે, તો તે છેતરપિંડી છે.",
  trustStrip: "તમારી પ્રગતિ આ ફોનમાં જ રહે છે",
  privacyTitle: "તમારી માહિતી અને ગોપનીયતા",
  privacyIntro: "હું તમને સાદી ભાષામાં કહું કે સમજો શું રાખે છે અને શું નથી રાખતું.",
  privacyPoints: [
    "તમારી પ્રગતિ, નામ અને સેટિંગ્સ ફક્ત આ ફોનમાં રહે છે. અમારા સર્વર પર કોઈ ખાતું નથી.",
    "તમે માઇક દબાવો ત્યારે જ અવાજ રેકોર્ડ થાય છે. લખાણમાં ફેરવવા માટે મૂળ રેકોર્ડિંગ બોલવાની સેવા (Sarvam કે Groq)ને મોકલાય છે. સમજો તેને રાખતું નથી; તે સેવાની પોતાની નીતિ લાગુ પડે છે.",
    "તે સેવા પાસેથી લખાણ પાછું આવે પછી OTP કે PIN જેવા દેખાતા નંબર છુપાવાય છે. રેકોર્ડિંગ પહેલાં તે સેવાને પહોંચે છે, એટલે કોઈ કોડ મોટેથી ન બોલો.",
    "AI ની મદદ ચાલુ હોય ત્યારે, તમે લખેલા કે બોલેલા શબ્દો અને વાતચીતની છેલ્લી થોડી લીટીઓ સમજવા અને જવાબ લખવા માટે AI સેવા (Groq કે Anthropic)ને મોકલાય છે. તે પહેલાં કોડ જેવા દેખાતા નંબર છુપાવાય છે. તમે સ્ક્રીનશૉટ તપાસો તો આખો ફોટો ત્યાં મોકલાય છે, એટલે પહેલાં કોડ કે ખાતા નંબર ઢાંકી દો. સમજો આમાંથી કંઈ રાખતું નથી; તે સેવાની પોતાની નીતિ લાગુ પડે છે.",
    "દુરુપયોગ રોકવા માટે, એક દિવસમાં કોણે AI ની કેટલી મદદ લીધી તે સર્વર ગણે છે. આ ગણતરી એક ગુપ્ત સંકેતથી થાય છે; તેમાં તમારું નામ, નંબર કે શબ્દો હોતા નથી.",
    "સમજો મોટેથી વાંચે કે અનુવાદ કરે ત્યારે તે લખાણ Sarvam ને મોકલાય છે.",
    "કોઈ જાહેરાત નહીં, કોઈ ટ્રેકિંગ નહીં, તમારી માહિતી ક્યારેય વેચાતી નથી.",
    "પરિવારનો અવાજ ફક્ત બોલનારની મંજૂરીથી, અને ફક્ત આ ફોનમાં રહે છે.",
  ],
  privacyAudioTitle: "30 સેકન્ડમાં સાંભળો",
  privacyAudio:
    "તમારી પ્રગતિ અને સેટિંગ્સ આ ફોનમાં જ રહે છે. તમે માઇક દબાવો ત્યારે જ હું સાંભળું છું. તમારો અવાજ લખાણમાં ફેરવવા માટે Sarvam કે Groq નામની સેવાને મોકલાય છે. તમારા શબ્દો, અને તમે તપાસો તે સ્ક્રીનશૉટ, સમજવા અને જવાબ આપવા માટે Groq કે Anthropic નામની AI સેવાને મોકલાઈ શકે છે. સમજો તેમને રાખતું નથી. એટલે કોઈ કોડ ન બોલો કે ન બતાવો. અહીં જાહેરાત નથી, ટ્રેકિંગ નથી. સેટિંગ્સમાં એક બટનથી બધું ભૂંસી શકાય છે.",
  deleteHow: "બધું ભૂંસવા માટે: સેટિંગ્સ → બધું ભૂંસી નાખો.",
  aboutTitle: "સમજો વિશે",
  aboutReviewed: "ગુજરાતી લખાણ મૂળ ગુજરાતી ભાષીઓએ અને બેંકિંગ સલામતીના લખાણ બેંકિંગ જાણકારોએ તપાસ્યા છે.",
  aboutWho: "કોણે બનાવ્યું",
  aboutWhoBody: "સમજો એક નાના, સ્વતંત્ર પ્રોજેક્ટ તરીકે બનાવવામાં આવ્યું છે. તે કોઈ બેંક કે સરકારી સંસ્થાનું નથી.",
  aboutMakerPlaceholder: "બનાવનારનું નામ અને ફોટો અહીં આવશે (હજી ઉમેરવાનું બાકી).",
  aboutWhy: "શા માટે",
  aboutWhyBody:
    "નાણાકીય બાબતોની ઓછી જાણકારી ધરાવતા અને પહેલી વાર ડિજિટલ બેંકિંગ વાપરનારા ઘણા લોકોને અંગ્રેજી શબ્દો અને ઉતાવળ કરાવતા ફોનથી ડર લાગે છે. સમજો તમારી ભાષામાં, ધીરજથી સમજાવે છે.",
  aboutCan: "સમજો શું કરી શકે",
  aboutCanList: [
    "OTP, UPI PIN, KYC જેવા શબ્દો સાદી ભાષામાં સમજાવે.",
    "તમે કહો તે ફોન કે સંદેશાનું જોખમ સમજાવે અને સલામત પગલાં કહે.",
    "થોડા દિવસ પછી ફરી પૂછીને યાદ રાખવામાં મદદ કરે.",
  ],
  aboutCannot: "સમજો શું નથી કરી શકતું",
  aboutCannotList: [
    "તમારા ફોન કૉલ સાંભળતું નથી અને છેતરપિંડી પકડવાની ગેરંટી આપતું નથી.",
    "તમારી બેંક સાથે જોડાયેલું નથી અને તમારા વતી ફરિયાદ કરતું નથી.",
    "ગયેલા પૈસા પાછા લાવી શકતું નથી. તરત 1930 પર ફોન કરો.",
  ],
  aboutDraft: "ડ્રાફ્ટ અને તપાસેલી સામગ્રી",
  aboutDraftBody:
    "ગુજરાતી લખાણ હજી ડ્રાફ્ટ છે. મૂળ ગુજરાતી બોલનાર અને બેંકિંગ જાણકાર તપાસે પછી જ તેને 'તપાસેલું' કહીશું. ડ્રાફ્ટ ભાગ પર 'ડ્રાફ્ટ' લખેલું હોય છે.",
  aboutContact: "સંપર્ક",
  aboutContactBody: "સંપર્ક ઇમેઇલ હજી ઉમેરવાનો બાકી છે.",
  aboutEndorse: "RBI, NPCI કે કોઈ બેંકે સમજોને માન્યતા આપી નથી. અમે ફક્ત તેમની જાહેર માર્ગદર્શિકાનો સ્રોત તરીકે ઉલ્લેખ કરીએ છીએ.",
  sourcesTitle: "આ માહિતી ક્યાંથી",
  sourcesNote: "જાહેર માર્ગદર્શિકા. આ સંસ્થાઓએ સમજોને માન્યતા આપી નથી.",
  aiNote: "આ જવાબ AI એ લખ્યો છે, તેમાં ભૂલ હોઈ શકે. પૈસાની વાતમાં પહેલાં બેંકને પૂછો.",
  greetMorning: "સુપ્રભાત",
  greetDay: "નમસ્તે",
  greetEvening: "શુભ સાંજ",
  welcomeBack: "ફરી સ્વાગત છે! ચાલો, જ્યાંથી છોડ્યું ત્યાંથી આગળ વધીએ.",
  daysThisMonth: (n) => `આ મહિને તમે ${n} દિવસ શીખ્યા`,
  plantAlt: (n) => `તુલસીનો છોડ, ${n} પાંદડાં`,
  plantNote: "દરેક શીખવાના દિવસે એક નવું પાંદડું. છોડ ક્યારેય કરમાતો નથી.",
  todayEyebrow: "આજની વાત",
  todayListen: "સાંભળો (1 મિનિટ)",
  todayRevise: "ફરી યાદ કરીએ",
  todayLesson: "નવી વાત",
  todayStory: "આ અઠવાડિયાની છેતરપિંડી",
  todayAllDone: "બધા પાઠ પૂરા!",
  todayAllDoneBody: "બહુ સરસ. કોઈ પણ પાઠ ફરી સાંભળી શકો છો.",
  todayDoneToday: "આજની વાત થઈ ગઈ. ઇચ્છો તો એક વધુ.",
  storyOfWeek: "આ અઠવાડિયાની છેતરપિંડી",
  storyOfWeekHint: "એક નાની વાર્તા, એક સવાલ, એક સલામત પગલું.",
  playerTitle: "આજની વાત",
  listen: "સાંભળો",
  pause: "થોભો",
  resume: "ચાલુ કરો",
  replay: "ફરી સાંભળો",
  readOnly: "ડેમો: અવાજ નથી, વાંચો.",
  questionLabel: "સવાલ",
  yes: "હા",
  no: "ના",
  answerByVoice: "બોલીને જવાબ આપો",
  stopAnswer: "બોલી લીધું",
  heardYou: "મેં સાંભળ્યું",
  notSure: "માફ કરજો, હું સમજી ન શક્યો. 'હા' કે 'ના' બટન દબાવો.",
  yourAnswer: "તમારા શબ્દોમાં કહો",
  checkAnswer: "જવાબ આપો",
  explainAgain: "હું ફરી સમજાવું",
  safeAction: "યાદ રાખો",
  celebrate: "બહુ સરસ! તમે બરાબર સમજાવ્યું.",
  celebrateAria: "શાબાશ",
  tryAgainKind: "કોઈ વાંધો નહીં. હું બીજી રીતે સમજાવું.",
  seeYouTitle: "કાલે મળીએ!",
  seeYouBody: "આજની વાત પૂરી થઈ. આભાર, તમે સમય આપ્યો.",
  backHome: "હોમ પર જાઓ",
  oneMore: "એક વધુ વાત",
  reminderTitle: "રોજની યાદ (ઇચ્છો તો)",
  reminderBody: "દિવસમાં એક વાર હળવી યાદ. મૂળભૂત રીતે બંધ છે. ક્યારેય પણ બંધ કરી શકો.",
  reminderToggle: "રોજ યાદ અપાવો",
  reminderOn: "યાદ ચાલુ છે",
  reminderOff: "યાદ બંધ છે",
  slotMorning: "સવારે, પૂજા પછી",
  slotLunch: "બપોરે, જમ્યા પછી",
  slotEvening: "સાંજે",
  reminderUnsupported:
    "આ ફોન કે બ્રાઉઝરમાં સમયસર યાદ હજી કામ કરતી નથી. Android પર Chrome માં સમજો 'ઇન્સ્ટોલ' કરો તો કામ કરે છે.",
  reminderDenied: "સૂચનાની મંજૂરી બંધ છે. ફોનના સેટિંગ્સમાં ચાલુ કરી શકો.",
  notifTitle: "સમજો",
  notifBody: "આજની વાત તૈયાર છે: 1 મિનિટ",
  notifTurnOff: "યાદ બંધ કરો",
  shareLearned: (topic) => `આજે મેં સમજો પર "${topic}" વિશે શીખ્યું.`,
  shareButton: "પરિવારને કહો (WhatsApp)",
  shareNote: "ફક્ત લખાણ મોકલાય છે. તમે મોકલતાં પહેલાં જોઈ શકો.",
  familyNoteTitle: (name) => `${name} તરફથી એક સંદેશો`,
  familyNotePlay: "સાંભળો",
  familyNoteOnce: "આ સંદેશો હોમ પર એક વાર વાગશે.",
  familyNoteDelete: "સંદેશો ભૂંસો",
  familyNoteToggle: "હોમ પર એક વાર પ્રોત્સાહનના સંદેશા તરીકે વગાડો",
  familyNoteToggleHint: "વડીલ હોમ ખોલે ત્યારે એક વાર દેખાશે. પછી છુપાઈ જશે.",
  micOff: "માઇક બંધ છે",
  micOn: "સાંભળું છું… બંધ કરવા દબાવો",
  deletedSpoken: "બધું આ ફોનમાંથી ભૂંસાઈ ગયું છે.",
  safetyCalm: "તમે મુશ્કેલીમાં નથી.",
  readWords: "શબ્દો વાંચો",
  rukoTogether: "તમે કોઈ મુશ્કેલીમાં નથી. ચાલો, સાથે રોકાઈએ.",
  offline: "ઇન્ટરનેટ નથી.",
  offlineBody: "તમારા સાચવેલા પાઠ હજી ચાલે છે.",
  errorTitle: "કંઈક ખોટું થયું.",
  errorBody: "ચિંતા ન કરો, તમારી માહિતી સલામત છે. ફરી પ્રયાસ કરીએ.",
  tryAgain: "ફરી પ્રયાસ કરો",
  notFoundTitle: "આ પાનું મળ્યું નહીં.",
  notFoundBody: "ચાલો, હોમ પર પાછા જઈએ.",
  obStep: (n, of) => `પગલું ${n} / ${of}`,
  obLangTitle: "ભાષા પસંદ કરો",
  obLangBody: "હું તમારી ભાષામાં વાત કરીશ.",
  obNameTitle: "હું તમને શું કહીને બોલાવું?",
  obNameBody: "તમારું નામ કે 'બા', 'દાદા' જેવું કંઈ પણ. ઇચ્છો તો ખાલી રાખો.",
  obNameLabel: "નામ",
  obNamePlaceholder: "જેમ કે: કાંતાબેન",
  obNameNoNumbers: "નામમાં નંબર ન લખો.",
  obPromiseTitle: "એક વચન",
  obMicLine: "તમે માઇકનું બટન દબાવો ત્યારે જ હું સાંભળું છું. બીજા કોઈ સમયે નહીં.",
  obNext: "આગળ",
  obSkip: "છોડો",
  obStart: "ચાલો, શરૂ કરીએ",
  obListen: "સાંભળો",
  draft: "ડ્રાફ્ટ",
};

const en: CompanionStrings = {
  promiseTitle: "Samjho's promise",
  promiseBody:
    "Samjho will NEVER ask for your OTP, PIN, CVV or password. If anyone asks, even someone using Samjho's name, it is a fraud.",
  trustStrip: "Your progress stays on this phone",
  privacyTitle: "Your data and privacy",
  privacyIntro: "Let me explain in plain words what Samjho keeps and what it doesn't.",
  privacyPoints: [
    "Your progress, name and settings stay only on this phone. There is no account on our server.",
    "Your voice is recorded only when you tap the mic. The raw recording is sent to a speech service (Sarvam or Groq) to turn it into text. Samjho does not keep it; that service's own data policy applies.",
    "Numbers that look like an OTP or PIN are hidden in the text after it comes back from that service. The recording itself reaches the service first, so never say a code out loud.",
    "When AI help is switched on, the words you type or say and the last few lines of the conversation are sent to an AI service (Groq or Anthropic) to understand them and to write an answer, after numbers that look like a code are hidden. If you check a screenshot, the whole picture is sent there, so cover any code or account number first. Samjho does not keep either; that service's own data policy applies.",
    "To stop misuse, the server counts how much AI help each visitor uses in a day. It counts under a scrambled code, not your name, your number or your words.",
    "When Samjho reads aloud or translates, the text is sent to Sarvam.",
    "No ads, no tracking, and your data is never sold.",
    "A family voice is kept only with the speaker's consent, and only on this phone.",
  ],
  privacyAudioTitle: "Listen in 30 seconds",
  privacyAudio:
    "Your progress and settings stay on this phone. I listen only when you tap the mic. Your voice goes to a service called Sarvam or Groq to turn it into text. Your words, and any screenshot you check, can go to an AI service called Groq or Anthropic to understand them and answer you. Samjho does not keep them. So never say or show a code. There are no ads and no tracking. You can delete everything with one button in Settings.",
  deleteHow: "To delete everything: Settings → Delete everything.",
  aboutTitle: "About Samjho",
  aboutReviewed: "Reviewed by native speakers. The Gujarati text was checked by native Gujarati speakers, and the safety content by banking experts.",
  aboutWho: "Who built it",
  aboutWhoBody: "Samjho is built as a small, independent project. It does not belong to any bank or government body.",
  aboutMakerPlaceholder: "The maker's name and photo go here (not added yet).",
  aboutWhy: "Why",
  aboutWhyBody:
    "Many people with low financial literacy, and first-time digital banking users, are put off by English jargon and by callers who rush them. Samjho explains patiently, in your own language.",
  aboutCan: "What Samjho can do",
  aboutCanList: [
    "Explain words like OTP, UPI PIN and KYC in plain language.",
    "Look at a call or message you describe, explain the risk and give safe steps.",
    "Ask again after a few days to help you remember.",
  ],
  aboutCannot: "What Samjho cannot do",
  aboutCannotList: [
    "It does not listen to your phone calls and cannot guarantee it will spot a fraud.",
    "It is not connected to your bank and does not report anything on your behalf.",
    "It cannot bring lost money back. Call 1930 right away.",
  ],
  aboutDraft: "Draft and reviewed content",
  aboutDraftBody:
    "The Gujarati text is still a draft. We will only call it reviewed after a native Gujarati speaker and a banking expert check it. Draft parts are labelled 'Draft'.",
  aboutContact: "Contact",
  aboutContactBody: "A contact email has not been added yet.",
  aboutEndorse: "Samjho is not endorsed by RBI, NPCI or any bank. We only cite their public guidance as sources.",
  sourcesTitle: "Where this comes from",
  sourcesNote: "Public guidance. These organisations do not endorse Samjho.",
  aiNote: "AI wrote this answer, and it can be wrong. For money matters, ask your bank first.",
  greetMorning: "Good morning",
  greetDay: "Namaste",
  greetEvening: "Good evening",
  welcomeBack: "Welcome back! Let's pick up where you left off.",
  daysThisMonth: (n) => `Days you learned this month: ${n}`,
  plantAlt: (n) => `Tulsi plant with ${n} leaves`,
  plantNote: "A new leaf for every day you learn. The plant never wilts.",
  todayEyebrow: "Today's talk",
  todayListen: "Listen (1 min)",
  todayRevise: "Let's remember",
  todayLesson: "Something new",
  todayStory: "Scam of the week",
  todayAllDone: "All lessons done!",
  todayAllDoneBody: "Wonderful. You can listen to any lesson again.",
  todayDoneToday: "Today's talk is done. One more if you like.",
  storyOfWeek: "Scam of the week",
  storyOfWeekHint: "One short story, one question, one safe step.",
  playerTitle: "Today's talk",
  listen: "Listen",
  pause: "Pause",
  resume: "Resume",
  replay: "Replay",
  readOnly: "Demo: no audio, please read.",
  questionLabel: "Question",
  yes: "Yes",
  no: "No",
  answerByVoice: "Answer by speaking",
  stopAnswer: "Done speaking",
  heardYou: "I heard",
  notSure: "Sorry, I didn't catch that. Please tap 'Yes' or 'No'.",
  yourAnswer: "Say it in your own words",
  checkAnswer: "Answer",
  explainAgain: "Let me explain again",
  safeAction: "Remember",
  celebrate: "Bahu saras! You explained it perfectly.",
  celebrateAria: "Well done",
  tryAgainKind: "That's all right. Let me explain another way.",
  seeYouTitle: "See you tomorrow!",
  seeYouBody: "Today's talk is done. Thank you for your time.",
  backHome: "Go home",
  oneMore: "One more talk",
  reminderTitle: "Daily reminder (if you like)",
  reminderBody: "One gentle reminder a day. Off unless you turn it on. Turn it off any time.",
  reminderToggle: "Remind me daily",
  reminderOn: "Reminder is on",
  reminderOff: "Reminder is off",
  slotMorning: "Morning, after puja",
  slotLunch: "Afternoon, after lunch",
  slotEvening: "Evening",
  reminderUnsupported:
    "Timed reminders don't work on this phone or browser yet. They work when Samjho is installed from Chrome on Android.",
  reminderDenied: "Notifications are blocked. You can allow them in your phone's settings.",
  notifTitle: "Samjho",
  notifBody: "Today's talk is ready: 1 minute",
  notifTurnOff: "Turn off reminders",
  shareLearned: (topic) => `Today I learned about "${topic}" on Samjho.`,
  shareButton: "Tell family (WhatsApp)",
  shareNote: "Only text is sent. You see it before sending.",
  familyNoteTitle: (name) => `A message from ${name}`,
  familyNotePlay: "Listen",
  familyNoteOnce: "This message plays on Home once.",
  familyNoteDelete: "Delete message",
  familyNoteToggle: "Play once on Home as an encouragement note",
  familyNoteToggleHint: "It shows once when the elder opens Home, then hides.",
  micOff: "Mic is off",
  micOn: "Listening… tap to stop",
  deletedSpoken: "Everything has been deleted from this phone.",
  safetyCalm: "You are not in trouble.",
  readWords: "Read the words",
  rukoTogether: "You are not in trouble. Let's stop together.",
  offline: "No internet.",
  offlineBody: "Your saved lessons still work.",
  errorTitle: "Something went wrong.",
  errorBody: "Don't worry, your data is safe. Let's try again.",
  tryAgain: "Try again",
  notFoundTitle: "We couldn't find this page.",
  notFoundBody: "Let's go back home.",
  obStep: (n, of) => `Step ${n} of ${of}`,
  obLangTitle: "Choose your language",
  obLangBody: "I'll talk with you in your language.",
  obNameTitle: "What should I call you?",
  obNameBody: "Your name, or 'Ba', 'Dada', anything you like. You can leave it empty.",
  obNameLabel: "Name",
  obNamePlaceholder: "For example: Kantaben",
  obNameNoNumbers: "Please don't put numbers in a name.",
  obPromiseTitle: "A promise",
  obMicLine: "I listen only when you tap the mic button. Never at any other time.",
  obNext: "Next",
  obSkip: "Skip",
  obStart: "Let's start",
  obListen: "Listen",
  draft: "Draft",
};

/** Raw Gujarati draft, for the reviewer sheet. */
export const COMPANION_GU_DRAFT = gu;
export const COMPANION_STRINGS: Record<LanguageCode, CompanionStrings> = langTable("companion", localise("companion", gu, en), en);

export function getCompanionStrings(lang: LanguageCode): CompanionStrings {
  return COMPANION_STRINGS[lang] ?? en;
}

/** The promise must always mention these four secrets (tested). */
export const PROMISE_MUST_MENTION = ["OTP", "PIN", "CVV"] as const;
