// Deterministic link checker. No AI: fixed rules that flag links which are
// common in Indian banking scams. Runs on the raw text on the device (or on
// the server for screenshot text) BEFORE redaction, because redaction can hide
// parts of a link. Only hostnames and reason codes leave this module.
//
// It never says a link is safe. A link with no flags is still a link someone
// sent you: Samjho always says "do not tap links in messages; open the bank's
// own app instead".

export type LinkReason =
  | "shortener" // bit.ly, tinyurl…: hides where it really goes
  | "ip_address" // http://103.21.4.9/login
  | "odd_tld" // .xyz, .top, .apk…: cheap domains scammers favour
  | "bank_lookalike" // "sbi-kyc-update.com": a bank's name inside someone else's domain
  | "punycode" // xn--: letters that only look like Latin ones
  | "userinfo" // https://sbi.co.in@evil.example: the real host is after the @
  | "apk" // a link straight to an Android app file
  | "messaging_link" // wa.me / t.me: moves you to a private chat
  | "not_https"; // http:// for a page that asks for details

export type LinkFinding = { host: string; reasons: LinkReason[] };

const SHORTENERS = new Set([
  "bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "cutt.ly", "rb.gy", "ow.ly", "shorturl.at", "tiny.cc", "rebrand.ly",
  "s.id", "v.gd", "shorte.st", "bitly.com", "short.gy", "t.ly", "lnkd.in", "surl.li", "u.to",
]);
const ODD_TLDS = new Set([
  "xyz", "top", "click", "link", "live", "buzz", "online", "site", "icu", "rest", "shop", "store", "fun", "monster", "cyou",
  "cfd", "sbs", "lol", "work", "info", "tk", "ml", "ga", "cf", "gq", "apk", "zip", "mov", "support", "help", "loan", "win", "bid",
]);
/** Bank and payment brand words often put inside fake domains. */
const BRANDS = [
  "sbi", "onlinesbi", "hdfc", "icici", "axis", "kotak", "pnb", "bob", "bankofbaroda", "canara", "unionbank", "yesbank", "idfc",
  "indusind", "rbi", "npci", "paytm", "phonepe", "gpay", "googlepay", "bhim", "upi", "kyc", "aadhaar", "uidai", "incometax",
  "epfo", "pension", "electricity", "dgvcl", "mgvcl", "pgvcl", "ugvcl", "torrentpower", "indiapost", "speedpost",
];
/**
 * Official domains we recognise, so "onlinesbi.sbi" is not flagged as a lookalike.
 * Recognising a domain is NOT the same as saying a message is safe: anyone can paste a real bank link
 * into a scam message. Samjho still advises opening the bank's own app instead of tapping links.
 */
const OFFICIAL_SUFFIXES = [
  "sbi", "onlinesbi.sbi", "sbi.co.in", "hdfcbank.com", "hdfc.bank.in", "icicibank.com", "axisbank.com", "kotak.com", "pnbindia.in", "sbicard.com",
  "bankofbaroda.in", "canarabank.com", "unionbankofindia.co.in", "yesbank.in", "idfcfirstbank.com", "indusind.com", "rbi.org.in",
  "npci.org.in", "paytm.com", "phonepe.com", "pay.google.com", "bhimupi.org.in", "uidai.gov.in", "incometax.gov.in", "epfindia.gov.in",
  "indiapost.gov.in", "gov.in", "nic.in", "bank.in", "amazon.in", "cybercrime.gov.in",
  // Short addresses that these companies own; other people cannot make links on them. On 93 real phones (docs/PHONE_MESSAGES_TEST.md)
  // they came from the registered sender name of the same company. Banks' own old short addresses (hdfcbk.io, axbk.in) are left out
  // on purpose: since October 2025 the RBI wants every bank on .bank.in, so somebody else may own the old ones one day.
  "paytm.me", "p-y.tm", "pytm.biz", "airtel.in",
];

/** Endings that a web address written without "https://" or "www." may have. Anything else after a dot is the next sentence. */
const WEB_ENDINGS = new Set([
  ...ODD_TLDS, "com", "in", "net", "org", "co", "io", "me", "to", "cc", "app", "biz", "ly", "gl", "gd", "tv", "ai", "ru", "cn", "pw", "su", "ws", "us", "uk", "eu", "im",
  "st", "la", "pk", "bd", "np", "ng", "tm", "dev", "mobi", "pro", "vip", "club", "world", "life", "today", "space", "website", "web", "tech", "asia", "cloud", "digital",
  "finance", "money", "group", "page", "one", "run", "ink", "art", "name", "download", "now", "bank", "example",
]);

// A URL with a scheme, or "www.", or a bare domain with a known-looking ending followed by a path.
const URL_RE = /\b(?:https?:\/\/[^\s<>"'()]+|www\.[^\s<>"'()]+|(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s<>"'()]*)?)/gi;

/** Bank alerts often leave out the space after a full stop ("credited.IMPS", "EMI.Avl Bal", "A/c No.XXXX1111"). None of these is a web ending. */
const RUN_ON = /\.(?:avl|avb|aval|bal|current|final|not|if|imps|neft|rtgs|upi|ref|x{2,}|the|this|do|never|pls|please|available|helpline|register|npci|rzp|utr|otps?)$/i;
/** "Avl Bal Rs. 1,248.78.To dispute": an amount and the next word. */
const AMOUNT_THEN_WORD = /^\d{1,3}\.\d{2}\.[a-z]+$/i;
/** "1:25:10 PM.info :UPI", "By.ECOM EXPRESS", "Ref.No:2129": a time, "by" or "ref", then the next word. */
const TIME_THEN_WORD = /^(?:am|pm|by|ref)\.[a-z]+$/i;
/** "12:57:53.EMPID", "18000000000.Bandhan": a number, then a word that is not a common web ending. */
const NUMBER_THEN_WORD = /^\d+\.(?!(?:com|in|net|org|co|io|me|to|cc|app|biz)$)([a-z]+)$/i;

/** "on 25-APR-22.Thank you": a date, then the next word. */
const DATE_THEN_WORD = /^\d{1,2}-(?:[a-z]{3}|\d{2})-\d{2,4}\.[a-z]+$/i;

function isRunOn(raw: string): boolean {
  const word = raw.match(NUMBER_THEN_WORD)?.[1].toLowerCase();
  return RUN_ON.test(raw) || AMOUNT_THEN_WORD.test(raw) || TIME_THEN_WORD.test(raw) || DATE_THEN_WORD.test(raw) || (word !== undefined && !ODD_TLDS.has(word));
}

/** "secure.Now visit", "guidelines.Pls": two plain words with a full stop between them. Never when a bank's name, a digit or a hyphen is in it. */
function isTwoSentences(raw: string): boolean {
  const m = raw.match(/^([a-z]+)\.([a-z]+)$/i);
  if (!m || BRANDS.some((b) => m[1].toLowerCase().includes(b))) return false;
  return /^[A-Z][a-z]+$/.test(m[2]) || !WEB_ENDINGS.has(m[2].toLowerCase());
}

function isOfficial(host: string): boolean {
  return OFFICIAL_SUFFIXES.some((s) => host === s || host.endsWith(`.${s}`));
}

/** What the pattern picked up after the address: a full stop, or a signature ("yonosbi.com.-SBI" is signed SBI). */
const trimUrl = (raw: string) => raw.replace(/\.-[a-z]+$/i, "").replace(/[.,;:!?)]+$/, "");

/** Finds links in text and lists the warning signs of each. Max 10 links. */
export function checkLinks(text: string): LinkFinding[] {
  const out: LinkFinding[] = [];
  const seen = new Set<string>();
  for (const m of text.matchAll(URL_RE)) {
    const raw = trimUrl(m[0]);
    // Skip things like "Rs.500" or "e.g" that are not domains.
    if (!/^(https?:\/\/|www\.)/i.test(raw) && !/\.[a-z]{2,}(\/|$)/i.test(raw)) continue;
    const bare = !/^(?:https?:\/\/|www\.)/i.test(raw) && !raw.includes("/");
    // A UPI ID such as "shop.one@axl" is not a link; what comes after the @ is still checked on its own.
    if (bare && (isRunOn(raw) || isTwoSentences(raw) || text[m.index + m[0].length] === "@")) continue;
    // "statement has been sent to name@gmail.com": the reader's own mailbox, not a link
    if (bare && /^(?:gmail|yahoo|outlook|hotmail|rediffmail)\.com$/i.test(raw) && /\bsent to \S+@$/i.test(text.slice(Math.max(0, m.index - 80), m.index))) continue;
    const finding = analyseUrl(raw);
    if (!finding || seen.has(finding.host + finding.reasons.join())) continue;
    seen.add(finding.host + finding.reasons.join());
    out.push(finding);
    if (out.length >= 10) break;
  }
  return out;
}

export function analyseUrl(raw: string): LinkFinding | null {
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `http://${raw}`;
  const reasons = new Set<LinkReason>();
  // "https://sbi.co.in@evil.example/…": everything before @ is ignored by the browser.
  const authority = withScheme.replace(/^https?:\/\//i, "").split(/[/?#]/)[0];
  if (authority.includes("@")) reasons.add("userinfo");
  // Browsers refuse some deliberately broken hostnames (e.g. invalid "xn--" labels); read the host by hand then.
  let url: { hostname: string; protocol: string; pathname: string };
  try {
    url = new URL(withScheme);
  } catch {
    const hostPart = authority.split("@").pop()?.split(":")[0] ?? "";
    if (!/^[a-z0-9.-]+$/i.test(hostPart)) return null;
    url = { hostname: hostPart, protocol: withScheme.slice(0, 5).toLowerCase() === "https" ? "https:" : "http:", pathname: withScheme.replace(/^https?:\/\/[^/]*/i, "") || "/" };
  }
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!host.includes(".")) return null;
  if (/^https?:\/\//i.test(raw) && url.protocol === "http:" && !isOfficial(host)) reasons.add("not_https");
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) reasons.add("ip_address");
  if (SHORTENERS.has(host)) reasons.add("shortener");
  if (host.split(".").some((part) => part.startsWith("xn--"))) reasons.add("punycode");
  const tld = host.split(".").pop() ?? "";
  if (ODD_TLDS.has(tld)) reasons.add("odd_tld");
  if (/\.apk(\?|#|$)/i.test(url.pathname)) reasons.add("apk");
  if (host === "wa.me" || host === "t.me" || host === "chat.whatsapp.com" || host === "telegram.me") reasons.add("messaging_link");
  if (!isOfficial(host)) {
    const labels = host.split(/[.-]/);
    if (BRANDS.some((b) => labels.includes(b) || (b.length >= 4 && host.replace(/[.-]/g, "").includes(b)))) reasons.add("bank_lookalike");
  }
  return { host, reasons: [...reasons] };
}

/** A recognised official address with no warning sign at all. Not a promise: see OFFICIAL_SUFFIXES. */
export function isPlainOfficialLink(l: LinkFinding): boolean {
  return l.reasons.length === 0 && isOfficial(l.host);
}

/** Takes recognised official addresses out of a text, with the "click here" that points at them, so that the rest can be read by itself. */
export function withoutOfficialLinks(text: string): string {
  let found = false;
  const rest = text.replace(URL_RE, (raw) => {
    const link = analyseUrl(trimUrl(raw));
    if (!link || !isPlainOfficialLink(link)) return raw;
    found = true;
    return "\u0000";
  });
  if (!found) return text;
  return rest
    .replace(/(?:\b(?:please |kindly |pls )?click(?: here| on| the| this| below| link)*\s*[:@-]?\s*)?\u0000/gi, " ")
    // "click the link to download the document": what it is for stays in the text and is still judged
    .replace(/\b(?:please |kindly |pls )?click (?:on )?(?:the |this |below )*link(?= to (?:download|view|see|open)\b)/gi, "");
}

/** A link with any of these is a strong warning sign on its own. */
export const STRONG_LINK_REASONS: LinkReason[] = ["ip_address", "bank_lookalike", "punycode", "userinfo", "apk"];

export function hasStrongLinkSign(findings: LinkFinding[]): boolean {
  return findings.some((f) => f.reasons.some((r) => STRONG_LINK_REASONS.includes(r)));
}
