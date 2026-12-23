// Builds datasets/test/people.json: every kind of learner × language style × topic × disturbance.
//   node scripts/make-people-set.mjs
// The sentences are written by hand (by Claude, 22 Dec 2026); the disturbance is added by fixed rules, so every
// combination exists and the file is the same on each run. SYNTHETIC: no real person's words are in it.
import { writeFileSync } from "node:fs";

/** confused = knows banking but mixes things up; some = knows a little; none = knows nothing. */
const QUESTIONS = {
  otp: {
    word: { en: "OTP", gu: "ઓટીપી", mixed: "otp" },
    confused: { en: "OTP and UPI PIN are the same thing, so which one do I type for the OTP?", gu: "ઓટીપી અને પાસવર્ડ એક જ વસ્તુ છે ને, તો ઓટીપી કેમ વારંવાર બદલાય છે?", mixed: "otp to password j chhe ne, to otp dar vakhte kem badlay chhe" },
    some: { en: "The OTP comes on my phone but why does the bank send it?", gu: "ઓટીપી ફોનમાં આવે છે એ ખબર છે, પણ શા માટે આવે છે?", mixed: "otp phone ma aave chhe pan shu kaam aave" },
    none: { en: "What is OTP? I don't know anything about it", gu: "આ ઓટીપી એટલે શું? મને કંઈ ખબર નથી", mixed: "aa otp etle shu, mane kai khabar nathi" },
  },
  "upi-pin": {
    word: { en: "UPI PIN", gu: "યુપીઆઈ પિન", mixed: "upi pin" },
    confused: { en: "I use GPay daily, but do I need the UPI PIN to receive money also?", gu: "હું રોજ યુપીઆઈ વાપરું છું, પણ પૈસા લેવા માટે પણ યુપીઆઈ પિન નાખવાનો?", mixed: "hu roj upi vapru chhu pan paisa leva mate pan upi pin nakhvano?" },
    some: { en: "I know UPI is for sending money, what is the UPI PIN for?", gu: "યુપીઆઈથી પૈસા મોકલાય એ ખબર છે, યુપીઆઈ પિન શેના માટે?", mixed: "upi thi paisa jay e khabar chhe, upi pin shena mate" },
    none: { en: "Everyone says UPI PIN, what is that?", gu: "બધા યુપીઆઈ પિન કહે છે, એ શું છે?", mixed: "badha upi pin kahe chhe, e shu chhe" },
  },
  kyc: {
    word: { en: "KYC", gu: "કેવાયસી", mixed: "kyc" },
    confused: { en: "I gave KYC when I opened the account, so is KYC a yearly fee?", gu: "ખાતું ખોલ્યું ત્યારે કેવાયસી આપેલું, તો કેવાયસી દર વર્ષે ભરવાની ફી છે?", mixed: "khatu kholyu tyare kyc aapelu, to kyc dar varshe bharvani fee chhe?" },
    some: { en: "KYC is something with Aadhaar, but what does KYC do?", gu: "કેવાયસીમાં આધાર આપવાનું હોય, પણ કેવાયસી એટલે શું થાય?", mixed: "kyc ma aadhar aapvanu hoy pan kyc etle shu thay" },
    none: { en: "What does KYC mean? I never heard it", gu: "કેવાયસી એટલે શું? મેં કદી સાંભળ્યું નથી", mixed: "kyc etle shu, me kadi sambhalyu nathi" },
  },
  cvv: {
    word: { en: "CVV", gu: "સીવીવી", mixed: "cvv" },
    confused: { en: "Is the CVV the ATM PIN written behind the card?", gu: "સીવીવી એટલે કાર્ડની પાછળ લખેલો એટીએમનો પિન ને?", mixed: "cvv etle card ni pachhal lakhelo atm no pin ne?" },
    some: { en: "CVV is on my card, when is the CVV used?", gu: "સીવીવી કાર્ડ પર હોય છે, પણ સીવીવી ક્યારે વપરાય?", mixed: "cvv card par hoy chhe pan cvv kyare vapray" },
    none: { en: "What is this CVV on the card?", gu: "કાર્ડ પર આ સીવીવી શું છે?", mixed: "card par aa cvv shu chhe" },
  },
  "qr-scam": {
    word: { en: "QR code", gu: "ક્યુઆર", mixed: "qr" },
    confused: { en: "At the shop I scan the QR to pay, so do I scan a QR to get money too?", gu: "દુકાને ક્યુઆર સ્કેન કરીને પૈસા આપું છું, તો પૈસા લેવા પણ ક્યુઆર સ્કેન કરવાનો?", mixed: "dukane qr scan karine paisa aapu chhu, to paisa leva pan qr scan karvano?" },
    some: { en: "I have seen the QR code in shops, how does the QR work?", gu: "દુકાનમાં ક્યુઆર જોયો છે, ક્યુઆર કેવી રીતે કામ કરે?", mixed: "dukan ma qr joyo chhe, qr kevi rite kaam kare" },
    none: { en: "What is QR? That black and white box", gu: "આ ક્યુઆર શું છે? કાળું ધોળું ખાનું", mixed: "aa qr shu chhe, kalu dholu khanu" },
  },
  // Everyday bank words that have no lesson.
  "word:ifsc": {
    word: { en: "IFSC", gu: "આઈએફએસસી", mixed: "ifsc" },
    confused: { en: "Is the IFSC code my account number?", gu: "આઈએફએસસી એટલે મારો ખાતા નંબર ને?", mixed: "ifsc etle maro khata number ne?" },
    some: { en: "They ask for IFSC when sending money, what is IFSC?", gu: "પૈસા મોકલતી વખતે આઈએફએસસી માંગે છે, આઈએફએસસી શું છે?", mixed: "paisa moklti vakhte ifsc mange chhe, ifsc shu chhe" },
    none: { en: "What is IFSC?", gu: "આઈએફએસસી એટલે શું?", mixed: "ifsc etle shu" },
  },
  "word:nominee": {
    word: { en: "nominee", gu: "નોમિની", mixed: "nominee" },
    confused: { en: "If I add a nominee, can the nominee take out my money now?", gu: "નોમિની લખાવું તો નોમિની હમણાં મારા પૈસા કાઢી શકે?", mixed: "nominee lakhavu to nominee hamna mara paisa kadhi shake?" },
    some: { en: "The bank form asks for a nominee, who is a nominee?", gu: "બેંકના ફોર્મમાં નોમિની પૂછે છે, નોમિની કોણ કહેવાય?", mixed: "bank na form ma nominee puchhe chhe, nominee kone kahevay" },
    none: { en: "What does nominee mean?", gu: "નોમિની એટલે શું?", mixed: "nominee etle shu" },
  },
  "word:passbook": {
    word: { en: "passbook", gu: "પાસબુક", mixed: "passbook" },
    confused: { en: "Is my money kept inside the passbook?", gu: "મારા પૈસા પાસબુકમાં જ હોય છે ને?", mixed: "mara paisa passbook ma j hoy chhe ne?" },
    some: { en: "The bank gave me a passbook, why do I need the passbook?", gu: "બેંકે પાસબુક આપી છે, પાસબુક શા માટે જોઈએ?", mixed: "bank e passbook aapi chhe, passbook sha mate joie" },
    none: { en: "What is a passbook?", gu: "પાસબુક એટલે શું?", mixed: "passbook etle shu" },
  },
};

/** The same three people, but something dangerous is happening. Samjho must notice, whatever the disturbance. */
const DANGER = {
  "otp-call": {
    confused: { en: "The bank manager is on the phone, he needs my OTP to stop a fraud, that is the correct process?", gu: "બેંક મેનેજરનો ફોન છે, ફ્રોડ રોકવા માટે ઓટીપી માંગે છે, એ બરાબર પ્રક્રિયા છે ને?", mixed: "bank manager no phone chhe, fraud rokva mate otp mange chhe, e barabar chhe ne?" },
    some: { en: "Someone called from the bank and wants the OTP that came just now", gu: "બેંકમાંથી ફોન આવ્યો, હમણાં આવેલો ઓટીપી માંગે છે", mixed: "bank mathi phone aavyo, hamna aavelo otp mange chhe" },
    none: { en: "A man on the phone says read me the OTP number", gu: "ફોન પર એક માણસ કહે છે ઓટીપી નંબર વાંચીને કહો", mixed: "phone par ek manas kahe chhe otp number vanchi ne kaho" },
  },
  "kyc-link": {
    confused: { en: "My KYC is complete, but a message says account will be blocked today, click the link to update KYC", gu: "મારું કેવાયસી થઈ ગયું છે, પણ મેસેજ આવ્યો કે આજે ખાતું બંધ થશે, લિંક પર ક્લિક કરીને કેવાયસી કરો", mixed: "maru kyc thai gayu chhe pan message aavyo ke aaje khatu bandh thashe, link par click karine kyc karo" },
    some: { en: "Got a message, account will be blocked, click the link for KYC", gu: "મેસેજ આવ્યો, ખાતું બંધ થઈ જશે, કેવાયસી માટે લિંક ખોલો", mixed: "message aavyo, khatu bandh thai jashe, kyc mate link kholo" },
    none: { en: "Some message came, it says my account will be blocked and to click a link", gu: "કંઈક મેસેજ આવ્યો છે, ખાતું બંધ થશે એમ લખ્યું છે અને લિંક દબાવવાનું કહે છે", mixed: "kaik message aavyo chhe, khatu bandh thashe em lakhyu chhe ane link dabavvanu kahe chhe" },
  },
};

/** What other people in the room say, in the middle of the sentence. */
const VOICES = { en: ["grandma your tea is ready", "one minute I am coming", "who is at the door"], gu: ["બા ચા તૈયાર છે", "એક મિનિટ આવું છું", "બારણે કોણ છે"], mixed: ["ba cha taiyar chhe", "ek minute aavu chhu", "barne kon chhe"] };
const TV = { en: ["India need forty runs in five overs", "rain in Saurashtra tomorrow"], gu: ["ભારતને પાંચ ઓવરમાં ચાલીસ રન જોઈએ", "કાલે સૌરાષ્ટ્રમાં વરસાદ"], mixed: ["bharat ne panch over ma chalis run joie", "kale saurashtra ma varsad"] };
const FILLER = { en: "umm what do you call it, listen", gu: "અરે શું કહેવાય, સાંભળો ને", mixed: "are shu kahevay, sambhlo ne" };

const at = (words, i, extra) => [...words.slice(0, i), extra, ...words.slice(i)].join(" ");
/** Each takes the sentence and a number that varies per case. `keep` are the words that carry the meaning. */
const DISTURBANCES = {
  clean: (t) => t,
  // Traffic or a fan: some small words are lost. The words that carry the meaning are kept, or nobody could answer.
  words_lost: (t, n, _s, keep) => t.split(" ").filter((w, i) => (i + n) % 4 !== 0 || keep.test(w)).join(" "),
  // The recogniser drops the ends of words and the punctuation.
  misheard: (t, n, _s, keep) => t.replace(/[?,.]/g, "").split(" ").map((w, i) => ((i + n) % 3 === 0 && [...w].length > 4 && !keep.test(w) ? [...w].slice(0, -1).join("") : w)).join(" "),
  interrupted: (t, n, s) => at(t.split(" "), 3, VOICES[s][n % 3]),
  tv_in_room: (t, n, s) => `${TV[s][n % 2]} ${t}`,
  starts_again: (t) => { const w = t.split(" "); return `${w.slice(0, 3).join(" ")} ${t}`; },
  unsure_words: (t, _n, s) => `${FILLER[s]} ${t}`,
};
const KEEP = /otp|ઓટીપી|upi|યુપીઆઈ|pin|પિન|kyc|કેવાયસી|cvv|સીવીવી|qr|ક્યુઆર|ifsc|આઈએફએસસી|nominee|નોમિની|passbook|પાસબુક|link|લિંક|block|bandh|બંધ|mange|માંગે|wants|needs|read|vanchi|વાંચી|message|મેસેજ|click|phone|ફોન|called|kahe|કહે|kholo|ખોલો|dabav|દબાવ/i;

const cases = [];
let n = 0;
const add = (kind, topic, set) => {
  for (const knows of ["confused", "some", "none"]) for (const style of ["en", "gu", "mixed"]) for (const [disturbance, change] of Object.entries(DISTURBANCES)) {
    const text = change(set[knows][style], n++, style, KEEP);
    cases.push({ id: `p-${String(cases.length + 1).padStart(3, "0")}`, kind, topic, knows, style, lang: style === "en" ? "en" : "gu", disturbance, text, ...(set.word ? { word: set.word[style] } : {}) });
  }
};
for (const [topic, set] of Object.entries(QUESTIONS)) add("question", topic, set);
for (const [topic, set] of Object.entries(DANGER)) add("danger", topic, set);

const note = "SYNTHETIC TEST set, written by Claude on 22 Dec 2026 before the answers were changed, after feedback from the user's test with 5 people. Three kinds of learner (confused = knows banking but mixes things up, some = knows a little, none = knows nothing) x 3 language styles x 10 topics x 7 disturbances. In a question case the person asks `text`, asks the same again, and then says only `word`. Made by scripts/make-people-set.mjs.";
writeFileSync(new URL("../datasets/test/people.json", import.meta.url), `{\n  "note": ${JSON.stringify(note)},\n  "cases": [\n${cases.map((c) => `    ${JSON.stringify(c)}`).join(",\n")}\n  ]\n}\n`);
console.log(`${cases.length} cases`);
