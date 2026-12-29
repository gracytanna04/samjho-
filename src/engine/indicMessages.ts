// Message mode for Gujarati and Hindi: the same two questions notice.ts and scamShape.ts ask about English.
//   1. Does the message have the shape of a scam? Two or three things together, because one alone is ordinary.
//   2. Is it an everyday notice (a code, a debit, a parcel, a due date) that gives the reader nothing to act on?
//
// Written from the templates in a synthetic 14-language set. Two other sets were then scored once before anybody read
// their misses, and the misses were corrected afterwards: all three scores are in docs/INDIC_MESSAGES_TEST.md.
// A shape can only raise a warning. A notice needs a known shape AND nothing at all to click, call, send or hurry for.

import type { SignalId } from "@/i18n/safety";
import type { NoticeKind } from "./notice";

const INDIC = /[\u0900-\u097f\u0a80-\u0aff]/;

/** Undoes spelling differences that mean nothing: candrabindu and anusvara, nukta, Indic digits. */
function plain(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u093c\u0abc\u200b-\u200d]/g, "")
    .normalize("NFC")
    .replace(/[\u0901]/g, "\u0902")
    .replace(/[\u0966-\u096f]/g, (d) => String(d.charCodeAt(0) - 0x966))
    .replace(/[\u0ae6-\u0aef]/g, (d) => String(d.charCodeAt(0) - 0xae6))
    .toLowerCase()
    .replace(/\s+/g, " ");
}

/** "Do not share it with anyone": the opposite of asking for it. Removed before looking for requests. */
const DO_NOT_SHARE =
  /(?:કોઈની સાથે|કોઈને|કોઇને)(?: પણ)? (?:\S+ ){0,3}?(?:શેર ન કરો|શેર ન કરશો|શેર કરશો નહીં|ન આપો|ન આપશો|આપશો નહીં|ન જણાવો|જણાવશો નહીં|ન કહો|કહેશો નહીં)|(?:किसी के साथ|किसी को)(?: भी)? (?:\S+ ){0,4}?(?:(?:साझा|शेयर) (?:न|ना|नहीं) (?:करें|करे|करना)|(?:न|ना) (?:बताएं|बताए|दें|दे)|मत (?:बताएं|बताना|दें|देना))|कोई भी (?:otp|ओटीपी|पिन|लिंक)[^.।]{0,12} न करें|(?:otp|ओटीपी|पिन|ઓટીપી|પિન) (?:किसी को )?(?:शेयर न करें|न दें|શેર ન કરો)/g;

const SECRET = /ઓટીપી|પિન(?!કોડ)|સીવીવી|પાસવર્ડ|કાર્ડ નંબર|કાર્ડ(?:ની|ની સંપૂર્ણ)? વિગત|બેંક(?:ની| ખાતાની)? વિગત|અંકનો કોડ|(?:^|\s)કોડ|ओटीपी|पिन(?!कोड)|सीवीवी|पासवर्ड|कार्ड नंबर|कार्ड(?: की)? (?:विवरण|जानकारी|डिटेल)|बैंक (?:विवरण|जानकारी|डिटेल)|अंकों का कोड|\b(?:otp|m?pin|cvv|password)\b/;
const HAND_OVER = /શેર કર|જણાવો|મોકલો|આપો|કહો|દાખલ કરો|ભરો|(?:शेयर|साझा) कर|बताएं|बताए|बताओ|भेजें|भेजे|भेजो|(?:^|\s)दें|दर्ज कर|भरें/;
const PAY = /ચૂકવો|ચુકવો|ચૂકવણી કરો|ચુકવણી કરો|ભરો|જમા કરાવો|જરૂરી છે|भुगतान कर|जमा कर|भरें|आवश्यक है|चुकाएं|देना होगा/;
const FEE = /પ્રોસેસિંગ ફી|નોંધણી ફી|રજિસ્ટ્રેશન ફી|સિક્યોરિટી ડિપોઝિટ|શિપિંગ|કસ્ટમ|જીએસટી|ડિલિવરી (?:ચાર્જ|ફી)|ફરીથી ડિલિવરી|प्रोसेसिंग (?:शुल्क|फीस)|पंजीकरण शुल्क|रजिस्ट्रेशन (?:शुल्क|फीस)|सिक्योरिटी (?:डिपॉजिट|जमा)|शिपिंग|कस्टम|जीएसटी|डिलीवरी शुल्क/;
const PRIZE = /લોટરી|જીત્ય|જીતવા|ઇનામ|ઈનામ|વિજેતા|બોનસ|કેશબેક|મફત|लॉटरी|जीते|जीती|जीता|जीतने|वाउचर|कूपन|रिवॉर्ड|इनाम|पुरस्कार|विजेता|बोनस|कैशबैक|मुफ्त|लकी ड्रॉ/;
const CLAIM = /દાવો|મેળવવા|ક્લિક|दावा|दावे|पाने के लिए|प्राप्त करने|क्लिक/;
const CLICK = /ક્લિક|લિંક|અહીં|क्लिक|लिंक (?!करने)|यहां|https?:|www\./;
const SERVICE = /ખાતું|ખાતુ|ખાતા|સિમ|નંબર|કાર્ડ|કનેક્શન|વીજ|વોલેટ|નેટ બેન્કિંગ|નેટ બેંકિંગ|આઈડી|ઓળખપત્ર|ઇન્ટરનેટ|ઈન્ટરનેટ|ગેસ|પોઈન્ટ|खाता|खाते|अकाउंट|सिम|नंबर|कार्ड|कनेक्शन|बिजली|वॉलेट|नेट बैंकिंग|आईडी|पॉलिसी|पॉइंट|फॉर्म|गैस|डीटीएच|मैंडेट/;
const THREAT = /બ્લોક|સસ્પેન્|બંધ (?:થ|કર)|નિષ્ક્રિય|કપાઈ|કાપી|સમાપ્ત થ|ब्लॉक|एक्सपायर|लैप्स|रिजेक्ट|फेल हो|सस्पें|निलंबित|बंद (?:हो|कर)|निष्क्रिय|काट दि|काट दी|कट जा|समाप्त हो/;
const KYC = /કેવાયસી|કેવાયસિ|केवाईसी|केवायसी|\bkyc\b/;
const FIX_IT = /અપડેટ|ચકાસ|વેરિફાય|વેરિફિકેશન|સક્રિય કર|લોગિન કરો|સંપર્ક કરો|પૂર્ણ કર|લિંક કરો|अपडेट|सत्यापि|वेरिफाई|वेरिफिकेशन|सक्रिय कर|संपर्क कर|पूरी कर|लिंक कर|अनब्लॉक/;
const HURRY = /તાત્કાલિક|તરત જ|તરત|હમણાં જ|કલાકમાં|મિનિટમાં|આજે જ|तुरंत|अभी|घंटे|मिनट (?:के भीतर|में)|आज ही/;
/** A mobile number, not part of a longer reference, and not a train PNR or a booking number. */
const MOBILE = /(?<!\d)(?<!(?:પીએનઆર|આઈડી|पीएनआर|आईडी|\bpnr|\bid|#)[\s:#-]*)(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?!\d)/;
const HANDLE = /[\w.-]{2,}@[a-z]|(?:^|\s)@[a-z]/;
const CALL = /કૉલ|કોલ કરો|સંપર્ક|ફોન કરો|कॉल|संपर्क|फोन करें/;

const AMOUNT = /(?:₹|રૂ\.?|रु\.?)\s?[\d,]+|[\d,]+ (?:રૂપિયા|रुपये|रुपए)/;
const GAIN = /પાર્સલ|લોન|નોકરી|જોબ|જીત્ય|મફત|રિફંડ|પસંદ|पार्सल|नौकरी|जॉब|साक्षात्कार|चुने गए|चुना गया|जीते|जीती|जीता|मुफ्त|फ्री|रिफंड|स्कॉलरशिप|लोन|रजिस्ट्रेशन|क्लेम|काम |parcel|शिपमेंट|डिलीवरी/;
const ANY_FEE = /ચાર્જ|(?:^|\s|₹?\d+ની )ફી(?=[\s,.]|$)|ડિપોઝિટ|फीस|शुल्क|टैक्स|जमा राशि|चार्ज/;
const PAY_OR_SEND = /ચૂકવ|ચુકવ|ભરો|મોકલો|જમા કર|भुगतान|जमा कर|भेजें|भेजो|ट्रांसफर|भरें/;

const PAY_NOW = /(?:तुरंत|अभी|आज रात|जल्दी|તરત|તાત્કાલિક|આજે જ)[^.!।]{0,60}(?:भुगतान|जमा कर|payment|ચૂકવ|ચુકવ|પેમેન્ટ)/;

type Shape = { all: RegExp[]; signals: SignalId[] };
const SHAPES: Shape[] = [
  { all: [SECRET, HAND_OVER], signals: ["share_otp"] },
  { all: [FEE, PAY], signals: ["send_money"] },
  // A small payment first, to get something: a parcel, a loan, a job, a prize, a refund
  { all: [GAIN, ANY_FEE, PAY_OR_SEND], signals: ["send_money"] },
  { all: [PRIZE, CALL], signals: ["prize_refund"] },
  { all: [PRIZE, CLAIM], signals: ["prize_refund"] },
  { all: [SERVICE, THREAT, FIX_IT], signals: ["account_block_threat"] },
  { all: [SERVICE, THREAT, MOBILE], signals: ["account_block_threat"] },
  { all: [SERVICE, THREAT, CLICK], signals: ["account_block_threat"] },
  { all: [SERVICE, THREAT, HURRY], signals: ["account_block_threat", "urgency_pressure"] },
  // "Pay now or it stops", "pay to this mobile number", "hurry, message this number"
  { all: [PAY_NOW, /वरना|नहीं तो|અન્યથા|નહીં તો|कनेक्शन|सेवा बंद|अधिकारी|officer|કનેક્શન/], signals: ["urgency_pressure", "send_money"] },
  { all: [PAY_OR_SEND, MOBILE], signals: ["send_money"] },
  { all: [HURRY, MOBILE], signals: ["urgency_pressure", "impersonation"] },
  { all: [KYC, HURRY], signals: ["kyc_update", "urgency_pressure"] },
  { all: [KYC, CLICK], signals: ["kyc_update"] },
  // "Money came to you by mistake, send it back"
  { all: [/ભૂલથી|गलती से/, /પરત|પાછા|वापस|लौटा/], signals: ["money_offer"] },
  // Easy money
  { all: [/કમાઓ|કમાવ|कमाएं|कमाए|कमाओ|कमाना है/, /टास्क|मिनट|घंटे|દરરોજ|રોજ|ઘરેથી|ઘરે બેઠા|रोज|घर बैठे|प्रतिदिन/], signals: ["money_offer"] },
  { all: [/हर महीने/, /कमाएं/], signals: ["money_offer"] },
  { all: [/બમણ|ડબલ|ગેરંટીડ|दोगुन|डबल|गारंटीड/, /રોકાણ|પૈસા|निवेश|पैसे|पैसा/], signals: ["money_offer"] },
  // Police, courts and cyber cells do not send cases by message
  { all: [/એફઆઈઆર|મની લોન્ડરિંગ|ધરપકડ|વોરંટ|સાયબર (?:ક્રાઇમ|અધિકારી)|ટ્રાઈ|एफआईआर|मनी लॉन्ड्रिंग|गिरफ्तार|वारंट|साइबर (?:क्राइम|अधिकारी)|ट्राई|पुलिस|क्राइम ब्रांच|गैरकानूनी/, /કૉલ|કોલ|સંપર્ક|દબાવો|જોડા|कॉल|संपर्क|दबाएं|जुड़|जुड|लिंक/], signals: ["digital_arrest", "impersonation"] },
  // Someone in trouble far away who needs money now
  { all: [/ફસાયેલ|ફસાઈ|ખોવાઈ ગ|फंस|खो गया|खो गई/, /(?:રૂપિયા|પૈસા|₹)[^.]{0,20}મોકલ|(?:रुपये|पैसे|₹)[^.।]{0,20}भेज/], signals: ["money_offer", "urgency_pressure"] },
  { all: [/पैसों की (?:सख्त )?(?:जरूरत|ज़रूरत)|इमरजेंसी|પૈસાની (?:સખત |ખૂબ )?જરૂર/, AMOUNT], signals: ["money_offer", "urgency_pressure"] },
  // Something to tap, fill in or pay through a link
  { all: [/લિંક|लिंक/, /ક્લિક|ખોલો|ભરો|દબાવો|ચૂકવ|અપડેટ|બદલો|क्लिक|खोलें|भरें|दबाएं|भुगतान|का उपयोग/], signals: ["click_link"] },
  // "Call or WhatsApp this number", whether or not the number is still there
  { all: [/આ નંબર પર|इस नंबर पर/, /કૉલ|કોલ|વોટ્સએપ|વાત કરો|कॉल|व्हाट्सएप|बात कर/], signals: ["impersonation"] },
  { all: [/अधिकारी|અધિકારી/, MOBILE], signals: ["impersonation"] },
  { all: [HANDLE, AMOUNT, PAY_OR_SEND], signals: ["send_money"] },
  // "You did not do this? Call this mobile number": a bank gives a toll-free number
  { all: [/નથી કર્યું|નથી કર્યો|नहीं किया/, MOBILE], signals: ["impersonation"] },
  // Personal papers and details asked for in a message
  { all: [/આધાર|પાન કાર્ડ|\bpan\b|વ્યક્તિગત માહિતી|ઓળખપત્ર|आधार|पैन कार्ड|व्यक्तिगत जानकारी/, /મોકલો|આપો|અપડેટ કરો|દાખલ કરો|લિંક કરો|भेजें|अपडेट करें|दर्ज करें|लिंक करें/], signals: ["id_document"] },
];

/** The warning signs of every scam shape this Gujarati or Hindi message has. */
export function indicScamShape(input: string): SignalId[] {
  if (!INDIC.test(input)) return [];
  const t = plain(input).replace(DO_NOT_SHARE, " ");
  return [...new Set(SHAPES.filter((s) => s.all.every((re) => re.test(t))).flatMap((s) => s.signals))];
}

/** One of these and the message is not treated as a plain notice, whatever else it looks like. */
const NOTICE_VETO: RegExp[] = [
  MOBILE, HANDLE, CALL, CLICK, KYC, THREAT, PRIZE, FEE, HURRY,
  /चाहिए|જોઈએ|(?:^|\s)(?:મોકલો|જણાવો|આપો|કહો)|જવાબ આપો|ઇન્સ્ટોલ|ઈન્સ્ટોલ|(?:^|\s)(?:भेजें|भेजो|बताएं|दें)(?=[\s,.।]|$)|जवाब दें|इंस्टॉल|\bapk\b|anydesk|teamviewer/,
  /દંડ|કાનૂની|અંતિમ|પોલીસ|અધિકારી|जुर्मान|कानूनी|अंतिम|पुलिस|अधिकारी/,
  // Their own story, not a pasted message
  /(?:^|\s)(?:મને|મારા|મારો|મારી|મારું|મેં|હું|मुझे|मेरा|मेरे|मेरी|मैंने|मैं)(?:\s|$)/,
];
const ACCOUNT = /(?:ખાતા|ખાતું|કાર્ડ|खाता|खाते|कार्ड)\S*(?: \S+){0,2}? ?[x*•]{2,}\d{2,6}/;

const NOTICES: { kind: NoticeKind; all: RegExp[]; none?: RegExp }[] = [
  { kind: "otp", all: [/(?:ઓટીપી|ओटीपी|\botp\b)(?: (?:છે|है))?[ :]*\d{4,8}|\d{4,8} (?:એ |તમારો |એ તમારો |आपका )?(?:ઓટીપી|ओटीपी|\botp\b)/] },
  { kind: "debit", all: [AMOUNT, ACCOUNT, /કપાયા|ડેબિટ|ઉપાડ|कटे|डेबिट|निकाले/], none: SECRET },
  { kind: "credit", all: [AMOUNT, ACCOUNT, /જમા થયા|જમા થઈ|जमा हुए|जमा हो|क्रेडिट/], none: SECRET },
  // A parcel or booking that is on its way or done
  { kind: "info", all: [/ઓર્ડર|પાર્સલ|સિલિન્ડર|બુકિંગ|ટિકિટ|पार्सल|ऑर्डर|आर्डर|सिलेंडर|बुकिंग|टिकट/, /મોકલવામાં આવ|પેક કર|ડિલિવર થ|કન્ફર્મ|સ્વીકાર|જાહેર થ|भेज दिया|डिलीवर हो|कन्फर्म|पैक हो|जारी कर/], none: new RegExp(`${SECRET.source}|${PAY_OR_SEND.source}|${ANY_FEE.source}`) },
  // A bill, a premium or a library book with a date, and no way to pay inside the message
  { kind: "info", all: [/બિલ|પ્રીમિયમ|મેન્ટેનન્સ|ઈએમઆઈ|ઇએમઆઇ|પુસ્તક|સભ્યપદ|સ્ટેટમેન્ટ|એફડી|बिल|प्रीमियम|रखरखाव|ईएमआई|किताब|सदस्यता|स्टेटमेंट|खाता विवरण|एफडी/, /છેલ્લી તારીખ|ચૂકવવાનું છે|પરત કરવાનું છે|ઓટો-ડેબિટ થ|રિન્યુ થ|પરિપક્વ થ|જનરેટ થ|ઈમેલ પર|नियत तारीख|देय|वापस करनी|ऑटो-डेबिट|नवीनीकृत|परिपक्व|जनरेट|ईमेल/], none: SECRET },
  { kind: "info", all: [/અપોઇન્ટમેન્ટ|મીટિંગ|રિપોર્ટ|શાળા|ટ્રેન|ફ્લાઇટ|अपॉइंटमेंट|मीटिंग|बैठक|रिपोर्ट|स्कूल|ट्रेन|फ्लाइट/, /નક્કી|કન્ફર્મ|તૈયાર છે|બંધ રહેશે|ઉપડશે|निर्धारित|कन्फर्म|तैयार है|बंद रहेगा|रवाना/], none: SECRET },
];

/** The kind of everyday notice this Gujarati or Hindi message is, or null when anything in it is a reason to doubt. */
export function indicNotice(input: string): NoticeKind | null {
  if (!INDIC.test(input) || input.length > 400) return null;
  const t = plain(input).replace(DO_NOT_SHARE, " ");
  // A code is delivered, with "valid for 10 minutes": that is not a hurry.
  const calm = t.replace(/\d+ (?:મિનિટ|मिनट|સેકન્ડ|सेकंड)(?: માટે| સુધી|માં| के लिए| के भीतर| में| तक)?/g, " ");
  if (indicScamShape(input).length || NOTICE_VETO.some((re) => re.test(calm))) return null;
  return NOTICES.find((n) => n.all.every((re) => re.test(calm)) && !n.none?.test(calm))?.kind ?? null;
}
