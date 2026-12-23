// Makes datasets/phone-messages/bank-wordings.csv, the part of the phone messages set that is safe to keep in a public project.
//   Download https://www.kaggle.com/datasets/dshah1612/sms-data (CC0) and unzip it outside this project.
//   node scripts/make-phone-wordings.mjs <folder>/SMS-Data.csv
//
// The original holds people's own messages. What goes in the file:
//   - every digit becomes 0; links, email addresses and UPI IDs become [link], [email] and [upi id]
//   - a word found on fewer than MIN_WORD phones becomes [hidden]: names, shops and places are rare, a bank's own words are not
//   - common first names and surnames become [hidden] too
//   - a wording is kept only when at least MIN_PHONES different phones received it
// Banks that are still locked (see scripts/lib/phoneBanks.mjs) are left out, so nobody tunes the rules on them.

import { readFileSync, writeFileSync } from "node:fs";
import { parseCsv } from "./lib/csv.mjs";
import { bankOf, half, kindOf } from "./lib/phoneBanks.mjs";

const MIN_WORD = 8;
const MIN_PHONES = 3;
const NAMES = new Set(
  "kumar singh ram ravi sharma md raj priya khan shaikh ali devi das yadav verma gupta patel shah amit rahul rohit suresh ramesh mohammed mohammad mohd ahmed prasad rao reddy nair pal lal sanjay vijay ajay anil sunil deepak vikas manoj rajesh mukesh santosh ganesh krishna shiva lakshmi laxmi babu begum bai ansari alam roy ghosh jain mishra pandey tiwari chauhan thakur kaur suraj sachin arjun karthik kiran prakash ashok vinod naveen mohan gopal hari sai siva venkat arun".split(" "),
);
const WORD = /[^\W\d_]+/gu;

const file = process.argv[2];
if (!file) throw new Error("Usage: node scripts/make-phone-wordings.mjs <folder>/SMS-Data.csv");
const rows = parseCsv(readFileSync(file, "utf8"));

const phonesOfWord = new Map();
for (const r of rows) {
  for (const w of new Set((r.text ?? "").toLowerCase().match(WORD) ?? [])) {
    if (!phonesOfWord.has(w)) phonesOfWord.set(w, new Set());
    phonesOfWord.get(w).add(r.phoneNumber);
  }
}
const isCommon = (w) => (phonesOfWord.get(w.toLowerCase())?.size ?? 0) >= MIN_WORD && !NAMES.has(w.toLowerCase());

function hide(text) {
  return text
    .replace(/\s+/g, " ")
    .replace(/https?:\/\/\S+|www\.\S+|\b[\w-]+(?:\.[\w-]+)+\/\S+/gi, "[link]")
    .replace(/\S+@\S+\.(?:com|in)\b/gi, "[email]")
    .replace(/[\w.-]+@[a-z]+/gi, "[upi id]")
    .replace(/\[(?:link|email|upi id)\]|[\p{L}\p{M}]+/gu, (w) => (w.startsWith("[") || /^x+$/i.test(w) || isCommon(w) ? w : "[hidden]"))
    .replace(/(?:[*xX.]*\d[\d*xX]*)+/g, (n) => n.replace(/\d+/g, "0"))
    .replace(/0([- ]?)(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)(?=[-\s0.,])/gi, "0$1[month]")
    .replace(/\[hidden\](?: [A-Z]\b)+/g, "[hidden]")
    .replace(/\[hidden\](?:[\s.,&'/-]*\[hidden\])+/g, "[hidden]")
    .trim();
}

const wordings = new Map();
for (const r of rows) {
  const bank = bankOf(r.senderAddress);
  if (!bank || half(bank) === "locked" || (r.text ?? "").trim().length < 30) continue;
  const wording = hide(r.text);
  const key = `${bank}|${wording.toLowerCase()}`;
  if (!wordings.has(key)) wordings.set(key, { bank, kind: kindOf(r.text), wording, phones: new Set() });
  wordings.get(key).phones.add(r.phoneNumber);
}
const kept = [...wordings.values()].filter((w) => w.phones.size >= MIN_PHONES).sort((a, b) => a.bank.localeCompare(b.bank) || b.phones.size - a.phones.size || a.wording.localeCompare(b.wording));

const cell = (v) => `"${String(v).replace(/"/g, '""')}"`;
const lines = [["Bank", "About", "Wording", "Phones"], ...kept.map((w) => [w.bank, w.kind, w.wording, w.phones.size])].map((r) => r.map(cell).join(","));
writeFileSync("datasets/phone-messages/bank-wordings.csv", `\uFEFF${lines.join("\r\n")}\r\n`);
console.log(`${kept.length} wordings from ${new Set(kept.map((w) => w.bank)).size} banks (of ${wordings.size} before the ${MIN_PHONES}-phone rule)`);
