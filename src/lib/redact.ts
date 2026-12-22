// Hides numbers that look like secrets (OTPs, PINs, CVVs, card and account
// numbers, phone numbers) and personal payment handles (UPI IDs, email
// addresses) before a transcript, a typed message or a screenshot's text is
// shown, stored or sent to any AI provider.
// This is a safety net, not a guarantee: we cannot detect every secret.

// Zero digit of each Indic script we support; the next 9 code points are 1–9.
const DIGIT_ZEROS = [0x0966 /* Devanagari */, 0x09e6 /* Bengali */, 0x0a66 /* Gurmukhi */, 0x0ae6 /* Gujarati */, 0x0b66 /* Odia */, 0x0be6 /* Tamil */, 0x0c66 /* Telugu */, 0x0ce6 /* Kannada */, 0x0d66 /* Malayalam */];

/** Converts Indic digits (૧૨૩, १२३, ...) to ASCII digits (123). */
export function normaliseDigits(text: string): string {
  return text.replace(/[\u0966-\u096f\u09e6-\u09ef\u0a66-\u0a6f\u0ae6-\u0aef\u0b66-\u0b6f\u0be6-\u0bef\u0c66-\u0c6f\u0ce6-\u0cef\u0d66-\u0d6f]/g, (d) => {
    const cp = d.codePointAt(0)!;
    const zero = DIGIT_ZEROS.find((z) => cp >= z && cp <= z + 9)!;
    return String(cp - zero);
  });
}

// Public, non-secret number shapes we keep so lessons still make sense:
const AMOUNT = /^\d{1,3}(?:,\d{2,3})+(?:\.\d+)?$/; // 5,000 · 12,450 · 1,00,000
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
/** Words that mix letters and digits, 6+ characters (e.g. "Ram@1985"): could be a password. */
const PASSWORD_LIKE = /(?<![\p{L}\p{N}@._-])(?=[\p{L}\p{N}@#$%&*!._-]*\p{L})(?=[\p{L}\p{N}@#$%&*!._-]*\d)[\p{L}\p{N}@#$%&*!._-]{6,}/gu;

/** UPI IDs and email addresses: "ramesh.p@okaxis", "name@gmail.com". The part after @ must start with a letter. */
const HANDLE = /(?<![\p{L}\p{N}._%+-])[\p{L}\p{N}._%+-]{2,}@[a-z][a-z0-9-]{1,}(?:\.[a-z0-9-]{2,})*(?![\p{L}\p{N}@])/giu;

/**
 * A password said as an ordinary word: "my password is mango", "password: sunflower", "પાસવર્ડ કેરી છે".
 * Words that only describe a password ("is wrong", "is private") are left alone.
 */
const NOT_A_PASSWORD =
  "(?:a|an|the|my|your|our|his|her|their|it|not|no|never|only|also|always|very|too|so|like|for|to|in|on|and|or|if|when|what|why|how|who|same|being|asked|needed|required|" +
  "wrong|incorrect|invalid|correct|right|private|secret|personal|safe|unsafe|strong|weak|long|short|old|new|changed|expired|forgotten|lost|gone|blocked|reset|used|saved|written|" +
  "important|different|something|anything|nothing|there|here|ok|okay|good|bad|kept|known|working|mine|yours|" +
  "ખોટો|સાચો|નવો|જૂનો|ખાનગી|ગુપ્ત|શું|મારો|તમારો|ભૂલી|બદલવો|બદલ્યો|નથી|ક્યારેય|કોઈને|આપવો|જરૂરી|મહત્વનો|galat|khoto|navo|su|shu|kya|private|bhuli|nathi|kabhi|kisi|koi|koine)";
const PASSWORD_WORD = "(?:pass\\s?word|pass\\s?code|પાસવર્ડ|पासवर्ड)";
const WORD_EDGE = "(?![\\p{L}\\p{M}\\p{N}])";
const SAID_PASSWORD = new RegExp(
  `(?<![\\p{L}\\p{M}])(${PASSWORD_WORD}\\s*(?:is|was|=|:)\\s*["'“‘]?)(?!${NOT_A_PASSWORD}${WORD_EDGE})([\\p{L}\\p{M}\\p{N}@#$%&*!_-]{3,})`,
  "giu",
);
const SAID_PASSWORD_VERB_LAST = new RegExp(
  `(?<![\\p{L}\\p{M}])(${PASSWORD_WORD}\\s+)(?!${NOT_A_PASSWORD}${WORD_EDGE})([\\p{L}\\p{M}\\p{N}@#$%&*!_-]{3,})(?=\\s+(?:છે|है|che|chhe|hai)${WORD_EDGE})`,
  "giu",
);

export type RedactionResult = { text: string; redacted: boolean };

// Digits said as words: English, romanised Hindi / Gujarati, Devanagari, Gujarati.
// A run of 4 or more of these ("four eight two nine", "chaar aath do nau", "ચાર આઠ બે નવ") is hidden.
// Words that are common on their own ("no", "che" = "is") are left out; a run of 4 makes accidents unlikely.
const DIGIT_WORDS = [
  "zero", "oh", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
  "shunya", "sunya", "ek", "do", "teen", "tin", "chaar", "char", "paanch", "panch", "chhe", "chhah", "chah", "chha", "saat", "sat", "aath", "ath", "nau", "nao",
  "be", "tran", "tren", "nav",
  "शून्य", "एक", "दो", "तीन", "चार", "पांच", "पाँच", "छह", "छः", "छे", "सात", "आठ", "नौ",
  "શૂન્ય", "એક", "બે", "ત્રણ", "ચાર", "પાંચ", "છ", "સાત", "આઠ", "નવ",
];
const DW = `(?:${DIGIT_WORDS.join("|")})`;
const SPELLED_RUN = new RegExp(`(?<![\\p{L}\\p{M}])${DW}(?:[\\s,\\-]+${DW}){3,}(?![\\p{L}\\p{M}])`, "giu");

/** Words that mark a secret: a number right next to one is never kept as an amount. */
const SECRET_NEAR = /(?:otp|o\.t\.p|pin|cvv|code|password|ઓટીપી|પિન|પીન|કોડ|ओटीपी|पिन|कोड)/i;
/** "Rs 25000", "₹25000", "INR 500" */
const AMOUNT_AFTER = /(₹|\brs\.?|\binr\b|\brupees?\b)\s?(\d[\d,]*(?:\.\d+)?)/gi;
/** "20000 rupees", "15000 રૂપિયા", "5000 रुपये" */
const AMOUNT_BEFORE = /(\d[\d,]*(?:\.\d+)?)\s?(rupees?\b|rs\b|રૂપિયા|રૂ\.?|रुपये|रुपए|रुपया)/gi;
/** "12 March 2026": a year after a month name. */
const DATE_YEAR = /\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+((?:19|20)\d{2})\b/gi;

/**
 * Replaces runs of 3 or more digits (allowing spaces/dashes between them)
 * with "•••". Short numbers like "1" or "2 lakh" are left alone,
 * but a 3-digit CVV, a 4-6 digit PIN/OTP, or a 16-digit card number are hidden.
 */
export function redactSecrets(input: string): RedactionResult {
  let redacted = false;
  // 0a. UPI IDs and email addresses.
  const noHandles = input.replace(HANDLE, () => {
    redacted = true;
    return "•••@•••";
  });
  // 0b. Spelled-out digit runs ("four eight two nine", "chaar aath do nau").
  const spelled = normaliseDigits(noHandles).replace(SPELLED_RUN, () => {
    redacted = true;
    return "•••";
  });
  // 0c. A password said as a word.
  const hidePassword = (_m: string, lead: string) => {
    redacted = true;
    return `${lead}•••`;
  };
  const unsaid = spelled.replace(SAID_PASSWORD, hidePassword).replace(SAID_PASSWORD_VERB_LAST, hidePassword);
  // 1. Keep money amounts and dates by swapping them out first.
  const kept: string[] = [];
  const keep = (m: string) => {
    kept.push(m);
    return `\u0000${kept.length - 1}\u0000`;
  };
  /** An amount is kept unless a secret word (OTP, PIN, CVV, code) is within a few words before it. */
  const nearSecret = (src: string, at: number) => SECRET_NEAR.test(src.slice(Math.max(0, at - 24), at));
  const withAmounts = unsaid
    .replace(AMOUNT_AFTER, (m, unit: string, num: string, at: number, src: string) => (nearSecret(src, at) ? m : `${unit}${m.slice(unit.length, m.length - num.length)}${keep(num)}`))
    .replace(AMOUNT_BEFORE, (m, num: string, unit: string, at: number, src: string) => (nearSecret(src, at) ? m : `${keep(num)}${m.slice(num.length, m.length - unit.length)}${unit}`))
    .replace(DATE_YEAR, (m, year: string) => m.replace(year, keep(year)));
  const text = withAmounts.replace(/\d[\d,.-]*\d/g, (m) => {
    if (AMOUNT.test(m) || ISO_DATE.test(m)) {
      kept.push(m);
      return `\u0000${kept.length - 1}\u0000`;
    }
    return m;
  });
  // 2. Hide password-like words.
  const noPasswords = text.replace(PASSWORD_LIKE, () => {
    redacted = true;
    return "•••";
  });
  const pattern = /\d(?:[\s-]?\d){2,}/g;
  const out = noPasswords.replace(pattern, (match) => {
    // Keep well-known safe public numbers such as the 1930 helpline.
    if (match.replace(/\D/g, "") === "1930") return match;
    // Toll-free business numbers (1800 / 1860) are public, and message mode needs to tell them from a private number.
    if (/^(?:1800|1860)[\s-]?\d{3}[\s-]?\d{3,4}$/.test(match)) return match;
    redacted = true;
    return "•••";
  });
  const restored = out.replace(/\u0000(\d+)\u0000/g, (_, i: string) => kept[Number(i)]);
  return { text: restored, redacted };
}
