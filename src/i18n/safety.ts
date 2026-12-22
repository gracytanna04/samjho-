// All text for the scam-safety feature, per language.
// NOTE: Gujarati text is a first draft and needs native-speaker review.

export type SafetyLang = LanguageCode;
import { localise } from "@/content/localise";
import type { LanguageCode } from "./languages";
import { langTable } from "./extra/registry";

export type SignalId =
  | "share_otp"
  | "share_pin"
  | "share_cvv_card"
  | "share_password"
  | "approve_collect_request"
  | "click_link"
  | "install_app"
  | "kyc_update"
  | "account_block_threat"
  | "urgency_pressure"
  | "impersonation"
  | "prize_refund"
  | "send_money"
  | "money_lost"
  | "qr_receive"
  | "loan_app"
  | "sim_swap"
  | "searched_number"
  | "digital_arrest"
  | "kyc_link"
  | "secrecy"
  | "money_offer"
  | "id_document";

export type StepId =
  | "no_secrets"
  | "no_approve"
  | "hang_up"
  | "no_links_apps"
  | "call_bank"
  | "report"
  | "lost_1930"
  | "lost_portal"
  | "lost_block"
  | "verify_official"
  | "receive_no_pin"
  | "call_operator"
  | "no_agency_money"
  | "official_number"
  | "loan_registered"
  | "keep_evidence"
  | "change_secret";

export type SafetyStrings = {
  title: string;
  subtitle: string;
  inputLabel: string;
  placeholder: string;
  check: string;
  examplesTitle: string;
  speak: string;
  stopRecording: string;
  listening: string;
  transcribing: string;
  voiceNeedsLive: string;
  levelHigh: string;
  levelSuspicious: string;
  levelUnclear: string;
  levelSafe: string;
  /** One big word for the verdict: the result is understood from icon + colour + this word alone. */
  verdictWord: { high: string; suspicious: string; unclear: string; safe: string };
  warningSignsTitle: string;
  whyTitle: string;
  stepsTitle: string;
  clarifyTitle: string;
  clarifyHint: string;
  reportTitle: string;
  report1930: string;
  reportPortal: string;
  uncertainty: string;
  listen: string;
  beforeTitle: string;
  ruko: string;
  rukoAria: string;
  rukoTitle: string;
  rukoBody: string;
  redactedNote: string;
  clear: string;
  /** Redesign: paste straight from the clipboard, a fold for the longer explanation, and the input hint. */
  pasteBtn: string;
  moreDetails: string;
  inputHint: string;
  orSay: string;
  rukoSub: string;
  resultTitle: string;
  tellWhatHappened: string;
  rukoScreenTitle: string;
  rukoScreenIntro: string;
  rukoStepsTitle: string;
  rukoReportBody: string;
  rukoLimits: string;
  readAloud: string;
  stopReading: string;
  checkSituation: string;
  backHome: string;
  tapToSpeak: string;
  orType: string;
  pause: string;
  resume: string;
  replay: string;
  preparingAudio: string;
  answerByVoice: string;
  spokenReporting: string;
  signals: Record<SignalId, string>;
  /**
   * Short spoken read-back of what the user reported, used for
   * "You told me that … Is that right?" before giving guidance.
   */
  signalReadback: Partial<Record<SignalId, string>>;
  steps: Record<StepId, string>;
  /** Each step in ≤ 6 words, shown big with its icon; the full sentence is spoken and read by screen readers. */
  stepsShort: Record<StepId, string>;
  why: { high: string; suspicious: string; unclear: string; safe: string; lost: string };
  clarify: { who: string; what: string; money: string };
  /** The 3 golden rules, shown and spoken after EVERY check, whatever the level. */
  goldenTitle: string;
  golden: string[];
  /** A calm answer to "What if Samjho misses a scam?" */
  missQuestion: string;
  missAnswer: string;
};

const gu: SafetyStrings = {
  title: "કોલ કે મેસેજ તપાસો",
  subtitle: "શું થયું તે બોલો અથવા લખો. સમજો ચેતવણીના સંકેતો અને સલામત પગલાં બતાવશે.",
  inputLabel: "શું થયું?",
  placeholder: "દા.ત. કોઈએ ફોન કરીને બેંકમાંથી બોલું છું કહી OTP માંગ્યો.",
  check: "તપાસો",
  examplesTitle: "ઉદાહરણ પસંદ કરો",
  speak: "બોલીને કહો",
  stopRecording: "બોલી લીધું",
  listening: "સાંભળી રહ્યું છે...",
  transcribing: "તમારી વાત લખાઈ રહી છે...",
  voiceNeedsLive: "બોલીને કહેવા માટે લાઇવ મોડ જરૂરી છે. હમણાં લખીને કહો.",
  levelHigh: "ખૂબ જોખમી: હમણાં જ અટકો",
  levelSuspicious: "શંકાસ્પદ લાગે છે",
  levelUnclear: "મને ખાતરી નથી. તપાસ ન કરો ત્યાં સુધી તેને જોખમી ગણો",
  levelSafe: "સામાન્ય બેંકિંગ પગલું લાગે છે",
  verdictWord: { high: "ઉચ્ચ જોખમ", suspicious: "સાવધાન", unclear: "ખાતરી નથી", safe: "સામાન્ય" },
  warningSignsTitle: "ચેતવણીના સંકેતો",
  whyTitle: "આ કેમ મહત્વનું છે",
  stepsTitle: "હવે શું કરવું",
  clarifyTitle: "થોડા પ્રશ્નો",
  clarifyHint: "જવાબ તમારી વાતમાં ઉમેરવા પ્રશ્ન પર ટૅપ કરો.",
  reportTitle: "ફરિયાદ ક્યાં કરવી",
  report1930: "રાષ્ટ્રીય સાયબર ક્રાઇમ હેલ્પલાઇન 1930 પર ફોન કરો",
  reportPortal: "cybercrime.gov.in પર ફરિયાદ નોંધાવો",
  uncertainty: "સમજો ફોન કૉલ સાંભળી શકતું નથી, કૉલ કરનારની ઓળખ ચકાસી શકતું નથી અને દરેક છેતરપિંડી પકડવાની ખાતરી આપી શકતું નથી. શંકા હોય તો બેંકને જાતે ફોન કરો.",
  listen: "સાંભળો",
  beforeTitle: "કોઈ પણ સ્થિતિમાં પહેલાં આ યાદ રાખો",
  ruko: "રુકો",
  rukoAria: "RUKO રુકો: ઑડિયો બંધ કરો અને તરત સલામતી માર્ગદર્શન જુઓ",
  rukoTitle: "અટકો. ઉતાવળ ન કરો.",
  rukoBody: "કોઈ OTP, PIN, CVV કે પાસવર્ડ ન આપો. ફોન મૂકી દો. પછી પાસબુક કે કાર્ડ પરના નંબર પર બેંકને જાતે ફોન કરો.",
  redactedNote: "કોડ કે કાર્ડ નંબર જેવા લાગતા અંકો છુપાવી દીધા છે. આવા નંબર ક્યાંય ન લખો.",
  clear: "સાફ કરો",
  // Draft Gujarati (new in the redesign): needs review by a fluent speaker.
  pasteBtn: "ચોંટાડો",
  moreDetails: "વધુ સમજણ",
  inputHint: "મેસેજ અહીં ચોંટાડો, કે શું થયું તે લખો.",
  orSay: "અથવા બોલીને કહો",
  rukoSub: "રુકો",
  resultTitle: "તપાસનું પરિણામ",
  tellWhatHappened: "શું થયું તે કહો",
  rukoScreenTitle: "રુકો. તમે મુશ્કેલીમાં નથી.",
  rukoScreenIntro: "ધીમો, ઊંડો શ્વાસ લો.",
  rukoStepsTitle: "હમણાં શું કરવું",
  rukoReportBody: "પૈસા ગયા હોય કે છેતરપિંડીની શંકા હોય તો આ ફરિયાદના વિકલ્પો છે. સમજો તમારા વતી ફરિયાદ કરતું નથી અને પૈસા પાછા લાવી શકતું નથી.",
  rukoLimits: "સમજો ફોન કૉલ સાંભળી શકતું નથી, કૉલ કરનારને ચકાસી શકતું નથી અને બેંક સાથે જોડાયેલું નથી. શંકા હોય તો બેંકને જાતે ફોન કરો.",
  readAloud: "મોટેથી વાંચો",
  stopReading: "વાંચવાનું બંધ કરો",
  checkSituation: "સ્થિતિ તપાસો",
  backHome: "હોમ પર પાછા જાઓ",
  tapToSpeak: "ટૅપ કરો અને શું થયું તે બોલો",
  orType: "અથવા લખીને કહો",
  pause: "થોભો",
  resume: "ચાલુ કરો",
  replay: "ફરી સાંભળો",
  preparingAudio: "ઑડિયો તૈયાર થાય છે...",
  answerByVoice: "બોલીને જવાબ આપો",
  spokenReporting: "ફરિયાદ માટે 1930 પર ફોન કરો અથવા cybercrime.gov.in પર જાઓ.",
  signals: {
    share_otp: "કોઈ તમારો OTP માંગે છે. બેંક ક્યારેય OTP માંગતી નથી.",
    share_pin: "કોઈ તમારો PIN માંગે છે. PIN ફક્ત તમારે જ જાણવો જોઈએ.",
    share_cvv_card: "કોઈ CVV કે કાર્ડની વિગતો માંગે છે. આ ગુપ્ત માહિતી છે.",
    share_password: "કોઈ પાસવર્ડ માંગે છે. બેંક ક્યારેય પાસવર્ડ માંગતી નથી.",
    approve_collect_request: "પૈસા મેળવવા માટે મંજૂરી કે PIN માંગવામાં આવે છે. પૈસા મેળવવા PIN ક્યારેય જરૂરી નથી.",
    click_link: "લિંક પર ક્લિક કરવાનું કહે છે. ખોટી લિંક તમારી માહિતી ચોરી શકે છે.",
    install_app: "કોઈ ઍપ ઇન્સ્ટૉલ કરવા કે સ્ક્રીન શેર કરવાનું કહે છે. આથી તે તમારો ફોન જોઈ કે ચલાવી શકે છે.",
    kyc_update: "KYC અપડેટની વાત છે. સાચું KYC ફક્ત બેંકની શાખા કે સત્તાવાર ઍપથી થાય છે.",
    account_block_threat: "ખાતું બ્લૉક થવાની ધમકી આપે છે. ડરાવીને ઉતાવળ કરાવવી એ સામાન્ય યુક્તિ છે.",
    urgency_pressure: "તરત કરવાનું દબાણ કરે છે. સાચી બેંક આવી ઉતાવળ કરાવતી નથી.",
    impersonation: "પોતાને બેંક, RBI, પોલીસ કે સરકારી અધિકારી કહે છે. ફોન પર ઓળખ ચકાસી શકાતી નથી.",
    prize_refund: "ઇનામ, લૉટરી, કૅશબૅક કે રિફંડની વાત છે. આવી લાલચ સામાન્ય છેતરપિંડી છે.",
    send_money: "પૈસા મોકલવા કે ફી ભરવાનું કહે છે.",
    money_lost: "પૈસા કપાઈ ગયા હોય તેવું લાગે છે. તરત પગલાં લેવાથી પૈસા બચવાની શક્યતા વધે છે.",
    qr_receive: "પૈસા મેળવવા QR સ્કેન કરવાનું કહે છે. QR સ્કેન કરવાથી પૈસા જાય છે, આવતા નથી.",
    loan_app: "લોન ઍપ પહેલાં ફી કે તમારા કોન્ટેક્ટ અને ફોટાની પરવાનગી માંગે છે. આ ખોટી લોન ઍપની નિશાની છે.",
    sim_swap: "સિમ કે નેટવર્કની સમસ્યા છે. અચાનક નેટવર્ક જવું કે સિમનો કોડ માંગવો SIM સ્વેપની નિશાની હોઈ શકે.",
    searched_number: "નંબર ગૂગલ કે સોશિયલ મીડિયા પરથી લીધો છે. આવા કસ્ટમર કેર નંબર ખોટા હોઈ શકે.",
    digital_arrest: "પોલીસ, CBI, કસ્ટમ્સ કે પાર્સલના નામે ધરપકડની ધમકી છે. 'ડિજિટલ અરેસ્ટ' જેવું કંઈ નથી.",
    kyc_link: "KYC ના નામે લિંક આવી છે. સાચું KYC લિંકથી નહીં, શાખા કે સત્તાવાર ઍપથી થાય છે.",
    secrecy: "કોઈને ન કહેવાનું કહે છે. છેતરનારા તમને ઘરના અને બેંકથી દૂર રાખવા માંગે છે.",
    money_offer: "અજાણ્યા પૈસા આપવાની કે 'ભૂલથી મોકલેલા' પૈસા પાછા માંગવાની વાત છે. આ સામાન્ય યુક્તિ છે.",
    id_document: "ફોન કે મેસેજ પર આધાર કે PAN ની વિગત માંગે છે. તેનાથી તમારા નામે છેતરપિંડી થઈ શકે.",
  },
  signalReadback: {
    share_otp: "કોઈએ તમારો OTP માંગ્યો",
    share_pin: "કોઈએ તમારો PIN માંગ્યો",
    share_cvv_card: "કોઈએ તમારા કાર્ડની વિગત કે CVV માંગ્યા",
    share_password: "કોઈએ તમારો પાસવર્ડ માંગ્યો",
    approve_collect_request: "પૈસા મેળવવા માટે તમને રિક્વેસ્ટ મંજૂર કરવા કે PIN નાખવા કહ્યું",
    click_link: "તમને લિંક પર ક્લિક કરવા કહ્યું",
    install_app: "તમને ઍપ ઇન્સ્ટોલ કરવા કે સ્ક્રીન શેર કરવા કહ્યું",
    kyc_update: "KYC અપડેટની વાત થઈ",
    account_block_threat: "તમારું ખાતું બ્લૉક થશે એવું કહ્યું",
    urgency_pressure: "તરત કરવાનું દબાણ કર્યું",
    impersonation: "સામેવાળાએ પોતાને બેંક, પોલીસ કે સરકારી અધિકારી કહ્યા",
    prize_refund: "ઇનામ, કૅશબૅક કે રિફંડની વાત કરી",
    send_money: "તમને પૈસા મોકલવા કે ફી ભરવા કહ્યું",
    money_lost: "તમારા ખાતામાંથી પૈસા કપાઈ ગયા છે",
    qr_receive: "પૈસા મેળવવા QR સ્કેન કરવા કહ્યું",
    loan_app: "લોન ઍપે ફી કે તમારા કોન્ટેક્ટની પરવાનગી માંગી",
    sim_swap: "તમારા સિમ કે નેટવર્કમાં સમસ્યા છે, કે કોઈએ સિમનો કોડ માંગ્યો",
    searched_number: "તમે નંબર ગૂગલ કે સોશિયલ મીડિયા પરથી લીધો",
    digital_arrest: "કોઈએ પોલીસ કે CBI બનીને ધરપકડની ધમકી આપી",
    kyc_link: "KYC ના નામે લિંક આવી",
    secrecy: "તમને આ વાત કોઈને ન કહેવા કહ્યું",
    money_offer: "કોઈએ પૈસા આપવાની કે પાછા મોકલવાની વાત કરી",
    id_document: "કોઈએ તમારા આધાર કે PAN ની વિગત માંગી",
  },
  steps: {
    no_secrets: "OTP, UPI PIN, CVV કે પાસવર્ડ કોઈને ન આપો.",
    no_approve: "અણધારી પેમેન્ટ વિનંતી મંજૂર ન કરો. પૈસા મેળવવા PIN ક્યારેય જરૂરી નથી.",
    hang_up: "વાત બંધ કરો. ફોન મૂકી દો કે મેસેજનો જવાબ ન આપો.",
    no_links_apps: "અજાણી લિંક પર ક્લિક ન કરો અને અજાણી ઍપ ઇન્સ્ટૉલ ન કરો.",
    call_bank: "પાસબુક, કાર્ડ કે સત્તાવાર ઍપ પરના નંબર પર બેંકને જાતે ફોન કરો.",
    report: "છેતરપિંડીની શંકા હોય તો 1930 પર ફોન કરો અથવા cybercrime.gov.in પર ફરિયાદ કરો.",
    lost_1930: "તરત જ 1930 પર ફોન કરો. જેટલું વહેલું, એટલું સારું.",
    lost_portal: "cybercrime.gov.in પર ફરિયાદ નોંધાવો.",
    lost_block: "પાસબુક કે કાર્ડ પર છાપેલા નંબર પર બેંકને ફોન કરો. કાર્ડ અને UPI બંધ કરાવો અને ખાતું ફ્રીઝ કરાવો.",
    verify_official: "તો પણ, શંકા લાગે તો બેંકની શાખા કે સત્તાવાર નંબર પર ખાતરી કરો.",
    receive_no_pin: "પૈસા મેળવવા માટે PIN દાખલ કરવાની જરૂર નથી. PIN ફક્ત પૈસા મોકલવા માટે છે.",
    call_operator: "બીજા ફોનથી તરત તમારી મોબાઇલ કંપની અને બેંકને ફોન કરો.",
    no_agency_money: "સાચી પોલીસ કે કોઈ એજન્સી ફોન પર ધરપકડ નથી કરતી અને પૈસા નથી માંગતી. કૉલ કાપી નાખો.",
    official_number: "બેંકનો નંબર ફક્ત કાર્ડ, પાસબુક કે સત્તાવાર ઍપમાંથી લો, ગૂગલ પરથી નહીં.",
    loan_registered: "લોન ફક્ત બેંક કે RBI માં નોંધાયેલી સંસ્થા પાસેથી લો. લોન પહેલાં કોઈ ફી ન ભરો.",
    keep_evidence: "પુરાવા સાચવો: મેસેજના સ્ક્રીનશૉટ, ફોન નંબર, સમય અને રકમ. કંઈ ડિલીટ ન કરો.",
    change_secret: "બેંકની સત્તાવાર ઍપમાંથી અથવા શાખામાં જઈને તમારો PIN કે પાસવર્ડ બદલો.",
  },
  stepsShort: {
    no_secrets: "OTP (ઓટીપી), PIN (પિન), CVV (સીવીવી) કોઈને ન આપો",
    no_approve: "અજાણી પેમેન્ટ રિક્વેસ્ટ મંજૂર ન કરો",
    hang_up: "ફોન મૂકી દો, જવાબ ન આપો",
    no_links_apps: "અજાણી લિંક કે ઍપ નહીં",
    call_bank: "બેંકને જાતે ફોન કરો",
    report: "ફરિયાદ: 1930 પર ફોન કરો",
    lost_1930: "હમણાં જ 1930 પર ફોન કરો",
    lost_portal: "cybercrime.gov.in પર ફરિયાદ કરો",
    lost_block: "કાર્ડ અને UPI તરત બંધ કરાવો",
    verify_official: "શંકા હોય તો શાખામાં પૂછો",
    receive_no_pin: "પૈસા મેળવવા PIN ન જોઈએ",
    call_operator: "ઓપરેટર અને બેંકને તરત ફોન કરો",
    no_agency_money: "પોલીસ ફોન પર ધરપકડ ન કરે",
    official_number: "નંબર ફક્ત કાર્ડ કે પાસબુકમાંથી",
    loan_registered: "લોન પહેલાં કોઈ ફી નહીં",
    keep_evidence: "સ્ક્રીનશૉટ, નંબર, સમય સાચવો",
    change_secret: "PIN કે પાસવર્ડ બદલો",
  },
  why: {
    high: "આ માહિતી કે મંજૂરીથી કોઈ તમારા ખાતામાંથી પૈસા કાઢી શકે છે. એક વખત પૈસા ગયા પછી પાછા મેળવવા મુશ્કેલ છે.",
    suspicious: "આ સ્થિતિમાં છેતરપિંડીના સામાન્ય સંકેતો છે. આગળ વધતા પહેલાં બેંક સાથે જાતે ખાતરી કરો.",
    unclear: "મને કોઈ જાણીતો સંકેત ન મળ્યો, પણ એનો અર્થ 'સલામત' નથી. નવી યુક્તિઓ રોજ આવે છે, એટલે બેંકને જાતે ફોન કરીને ખાતરી કરો.",
    safe: "આ સામાન્ય બેંકિંગ પગલું લાગે છે, પણ કોઈ OTP કે PIN માંગે તો તરત અટકો.",
    lost: "જેટલી ઝડપથી ફોન કરશો, પૈસા રોકાવાની શક્યતા એટલી વધારે. તમે કંઈ ખોટું નથી કર્યું: હમણાં આ પગલાં ક્રમમાં લો.",
  },
  clarify: {
    who: "કોણે સંપર્ક કર્યો: ફોન, SMS, WhatsApp કે રૂબરૂ?",
    what: "તેઓ શું કરવાનું કહે છે: કોડ આપવો, લિંક ખોલવી, પૈસા ભરવા કે ઍપ ઇન્સ્ટૉલ કરવી?",
    money: "શું તમારા ખાતામાંથી પૈસા કપાઈ ગયા છે?",
  },
  goldenTitle: "હંમેશા યાદ રાખો",
  golden: [
    "OTP (ઓટીપી), PIN (પિન), CVV (સીવીવી) કે પાસવર્ડ ક્યારેય કોઈને ન આપો.",
    "પૈસા મેળવવા માટે ક્યારેય કંઈ ભરવું, સ્કેન કરવું કે મંજૂર કરવું પડતું નથી.",
    "ફોન મૂકી દો અને કાર્ડ કે પાસબુક પરના નંબર પર બેંકને જાતે ફોન કરો.",
  ],
  missQuestion: "સમજો છેતરપિંડી ચૂકી જાય તો?",
  missAnswer:
    "એવું થઈ શકે, કારણ કે નવી યુક્તિઓ રોજ આવે છે. એટલે સમજો ક્યારેય 'ચિંતા નહીં' એમ નથી કહેતું: કોઈ જાણીતો સંકેત ન મળે તો પણ તે 'મને ખાતરી નથી, જોખમી ગણો' કહે છે, અને દરેક વખતે ત્રણ સોનેરી નિયમો અને 1930 બતાવે છે. આ નિયમો કોઈ પણ નવી યુક્તિ સામે કામ કરે છે.",
};

const en: SafetyStrings = {
  title: "Check a call or message",
  subtitle: "Say or type what happened. Samjho will show warning signs and safe next steps.",
  inputLabel: "What happened?",
  placeholder: "e.g. Someone called saying they are from my bank and asked for my OTP.",
  check: "Check",
  examplesTitle: "Try an example",
  speak: "Describe by voice",
  stopRecording: "Done speaking",
  listening: "Listening...",
  transcribing: "Writing down what you said...",
  voiceNeedsLive: "Describing by voice needs live mode. Please type for now.",
  levelHigh: "High risk: stop now",
  levelSuspicious: "Looks suspicious",
  levelUnclear: "I'm not sure. Treat it as risky until you check",
  levelSafe: "No warning signs I know of",
  verdictWord: { high: "STOP", suspicious: "CAREFUL", unclear: "UNSURE", safe: "NORMAL" },
  warningSignsTitle: "Warning signs",
  whyTitle: "Why it matters",
  stepsTitle: "What to do now",
  clarifyTitle: "A few questions",
  clarifyHint: "Tap a question to add your answer to the description.",
  reportTitle: "Where to report",
  report1930: "Call the National Cyber Crime Helpline: 1930",
  reportPortal: "File a complaint at cybercrime.gov.in",
  uncertainty: "Samjho can't listen to calls, can't verify who is calling, and can't guarantee it will spot every scam. If in doubt, call your bank yourself.",
  listen: "Listen",
  beforeTitle: "In any situation, remember this first",
  ruko: "RUKO",
  rukoAria: "RUKO Stop: stop audio and see immediate safety guidance",
  rukoTitle: "Stop. Don't rush.",
  rukoBody: "Don't share any OTP, PIN, CVV or password. Hang up. Then call your bank yourself using the number on your passbook or card.",
  redactedNote: "Numbers that looked like a code or card number were hidden. Never type such numbers anywhere.",
  clear: "Clear",
  pasteBtn: "Paste",
  moreDetails: "More details",
  inputHint: "Paste the message here, or write what happened.",
  orSay: "or say it",
  rukoSub: "Stop",
  resultTitle: "Check result",
  tellWhatHappened: "Tell me what happened",
  rukoScreenTitle: "Stop. You're not in trouble.",
  rukoScreenIntro: "Take a slow, deep breath.",
  rukoStepsTitle: "What to do right now",
  rukoReportBody: "If money was taken or you suspect fraud, these are your reporting options. Samjho does not report for you and cannot reverse transactions.",
  rukoLimits: "Samjho can't listen to calls, can't verify callers and is not connected to any bank. If in doubt, call your bank yourself.",
  readAloud: "Read aloud",
  stopReading: "Stop reading",
  checkSituation: "Check a situation",
  backHome: "Back home",
  tapToSpeak: "Tap and say what happened",
  orType: "or type it",
  pause: "Pause",
  resume: "Resume",
  replay: "Replay",
  preparingAudio: "Preparing audio...",
  answerByVoice: "Answer by voice",
  spokenReporting: "To report, call 1930 or visit cybercrime.gov.in.",
  signals: {
    share_otp: "Someone is asking for your OTP. Banks never ask for your OTP.",
    share_pin: "Someone is asking for your PIN. Only you should ever know your PIN.",
    share_cvv_card: "Someone is asking for your CVV or card details. This is secret information.",
    share_password: "Someone is asking for a password. Banks never ask for passwords.",
    approve_collect_request: "You are asked to approve a request or enter a PIN to receive money. You never need a PIN to receive money.",
    click_link: "You are asked to click a link. Fake links can steal your details.",
    install_app: "You are asked to install an app or share your screen. This can let them see or control your phone.",
    kyc_update: "This is about a KYC update. Genuine KYC happens only through your bank branch or official app.",
    account_block_threat: "They threaten that your account will be blocked. Scaring you into hurrying is a common trick.",
    urgency_pressure: "They are pressuring you to act immediately. Real banks don't rush you like this.",
    impersonation: "They claim to be from a bank, RBI, police or the government. You can't verify identity over the phone.",
    prize_refund: "It mentions a prize, lottery, cashback or refund. Such offers are a common lure.",
    send_money: "You are asked to send money or pay a fee.",
    money_lost: "It sounds like money has already been taken. Acting quickly improves the chance of recovery.",
    qr_receive: "You are asked to scan a QR code to receive money. Scanning a QR sends money out, never in.",
    loan_app: "A loan app wants a fee first or access to your contacts and photos. These are signs of a fake loan app.",
    sim_swap: "There is a SIM or network problem. Sudden loss of network or a request for a SIM code can mean a SIM swap.",
    searched_number: "The number came from Google or social media. Customer care numbers found there can be fake.",
    digital_arrest: "They threaten arrest in the name of police, CBI, customs or a parcel. There is no such thing as a 'digital arrest'.",
    kyc_link: "A link was sent in the name of KYC. Real KYC is done at the branch or in the official app, not through a link.",
    secrecy: "They ask you to keep it secret. Scammers want to keep you away from your family and your bank.",
    money_offer: "Someone offers you money, or asks you to send back money 'sent by mistake'. This is a common trick.",
    id_document: "Someone wants your Aadhaar or PAN details over a call or message. These can be misused in your name.",
  },
  signalReadback: {
    share_otp: "someone asked you for an OTP",
    share_pin: "someone asked you for your PIN",
    share_cvv_card: "someone asked for your card details or CVV",
    share_password: "someone asked for your password",
    approve_collect_request: "you were asked to approve a request or enter a PIN to receive money",
    click_link: "you were asked to click a link",
    install_app: "you were asked to install an app or share your screen",
    kyc_update: "it was about a KYC update",
    account_block_threat: "they said your account will be blocked",
    urgency_pressure: "they pressured you to act right away",
    impersonation: "they said they were from a bank, the police or the government",
    prize_refund: "they talked about a prize, cashback or refund",
    send_money: "you were asked to send money or pay a fee",
    money_lost: "money has already gone from your account",
    qr_receive: "you were asked to scan a QR code to receive money",
    loan_app: "a loan app asked for a fee or access to your contacts",
    sim_swap: "your SIM or network stopped working, or someone asked for a SIM code",
    searched_number: "you got the number from Google or social media",
    digital_arrest: "someone posing as police or CBI threatened to arrest you",
    kyc_link: "a link came in the name of KYC",
    secrecy: "they told you not to tell anyone",
    money_offer: "someone offered you money or asked you to send money back",
    id_document: "someone asked for your Aadhaar or PAN details",
  },
  steps: {
    no_secrets: "Don't share OTPs, UPI PINs, CVVs or passwords with anyone.",
    no_approve: "Don't approve unexpected payment requests. You never need a PIN to receive money.",
    hang_up: "Stop the conversation. Hang up or don't reply to the message.",
    no_links_apps: "Don't click unknown links and don't install unknown apps.",
    call_bank: "Call your bank yourself using the number on your passbook, card or official app.",
    report: "If you suspect fraud, call 1930 or file a complaint at cybercrime.gov.in.",
    lost_1930: "Call 1930 right away. The sooner, the better.",
    lost_portal: "File a complaint at cybercrime.gov.in.",
    lost_block: "Call your bank on the number printed on your passbook or card. Ask them to block your card and UPI and freeze the account.",
    verify_official: "Even so, if anything feels wrong, confirm at your branch or on the official number.",
    receive_no_pin: "You don't need to enter a PIN to receive money. A PIN is only for sending money.",
    call_operator: "From another phone, call your mobile operator and your bank right away.",
    no_agency_money: "Real police or agencies don't arrest anyone over a call or ask for money. Cut the call.",
    official_number: "Take your bank's number only from your card, passbook or official app, not from Google.",
    loan_registered: "Borrow only from a bank or an RBI-registered lender. Never pay a fee before the loan.",
    keep_evidence: "Keep the evidence: screenshots of messages, the phone numbers, the times and amounts. Don't delete anything.",
    change_secret: "Change your PIN or password from your bank's official app or at the branch.",
  },
  stepsShort: {
    no_secrets: "Never share OTP, PIN, CVV",
    no_approve: "Don't approve payment requests",
    hang_up: "Hang up. Don't reply.",
    no_links_apps: "No unknown links or apps",
    call_bank: "Call your bank yourself",
    report: "Report: call 1930",
    lost_1930: "Call 1930 right now",
    lost_portal: "Complain at cybercrime.gov.in",
    lost_block: "Block card and UPI now",
    verify_official: "Still unsure? Ask your branch",
    receive_no_pin: "No PIN to receive money",
    call_operator: "Call operator and bank now",
    no_agency_money: "Police never arrest by phone",
    official_number: "Bank number: card or passbook",
    loan_registered: "No fee before a loan",
    keep_evidence: "Keep screenshots, numbers, times",
    change_secret: "Change your PIN or password",
  },
  why: {
    high: "With this information or approval, someone can take money from your account. Once money is gone it is hard to get back.",
    suspicious: "This situation has common signs of fraud. Check with your bank yourself before doing anything.",
    unclear: "I didn't find a known warning sign, but that does not mean it is safe. New tricks appear every day, so check with your bank yourself.",
    safe: "I found no warning signs I know of. That is not a promise it is safe: stop immediately if anyone asks for an OTP or PIN.",
    lost: "The faster you call, the better the chance the money can be stopped. You have done nothing wrong: take these steps now, in this order.",
  },
  clarify: {
    who: "Who contacted you: a call, SMS, WhatsApp or in person?",
    what: "What are they asking you to do: share a code, click a link, pay, or install an app?",
    money: "Has any money already been taken from your account?",
  },
  goldenTitle: "Always remember",
  golden: [
    "Never share an OTP, PIN, CVV or password with anyone.",
    "You never have to pay, scan or approve anything to receive money.",
    "Hang up and call your bank yourself on the number on your card or passbook.",
  ],
  missQuestion: "What if Samjho misses a scam?",
  missAnswer:
    "It can happen, because new tricks appear every day. That is why Samjho never says 'don't worry': if it finds no known warning sign it says 'I'm not sure, treat it as risky', and it always shows the 3 golden rules and 1930. Those rules protect you against any new trick too.",
};

/** Raw Gujarati draft, for the reviewer sheet. */
export const SAFETY_GU_DRAFT = gu;
export const SAFETY_STRINGS: Record<SafetyLang, SafetyStrings> = langTable("safety", localise("safety", gu, en), en);

const SAFETY_EXAMPLES_DRAFT: Record<"gu" | "en", string[]> = {
  gu: [
    "કોઈએ ફોન કરીને બેંકમાંથી બોલું છું કહી OTP માંગ્યો.",
    "SMS આવ્યો કે આજે KYC અપડેટ નહીં કરો તો ખાતું બ્લૉક થશે, સાથે લિંક છે.",
    "પૈસા મેળવવા માટે UPI PIN નાખવાનું કહે છે.",
    "કસ્ટમર કેરવાળા AnyDesk ઍપ ઇન્સ્ટૉલ કરવાનું કહે છે.",
    "લૉટરી જીત્યા છો, ઇનામ માટે ફી ભરો એવો ફોન આવ્યો.",
    "મારા દીકરાએ UPI થી પૈસા મોકલ્યા, શું મારે PIN નાખવો પડે?",
  ],
  en: [
    "Someone called saying they're from my bank and asked for my OTP.",
    "I got an SMS saying my account will be blocked today unless I update KYC through a link.",
    "They asked me to enter my UPI PIN to receive money.",
    "Customer care asked me to install the AnyDesk app.",
    "A caller said I won a lottery and must pay a fee to get the prize.",
    "My son sent me money via UPI. Do I need to enter my PIN?",
  ],
};
/** Example situations. Strict build: Gujarati only once every example is approved. */
export const SAFETY_EXAMPLES: Record<SafetyLang, string[]> = langTable(
  "safety.examples",
  localise("safety.examples", SAFETY_EXAMPLES_DRAFT.gu, SAFETY_EXAMPLES_DRAFT.en),
  SAFETY_EXAMPLES_DRAFT.en,
);
export const SAFETY_EXAMPLES_GU_DRAFT = SAFETY_EXAMPLES_DRAFT.gu;

