// Message mode: does this text have the shape of a scam message people have really reported?
//
// The rules in safety.ts look for words. Real scams bend the words ("Elecricity", "Bloc,ked", "Y0NO") or use
// none of the usual ones ("Your 98XX is selected for Rs 5000. Register now"). These shapes were learned from the
// STUDY half of datasets/real/public-scams-india.json. Never read the locked half to add one: it is the honest test.
//
// Every shape needs two or three things together, because each one alone is ordinary: banks do write "credited",
// "approved" and "bill". datasets/genuine-lookalikes.json holds the genuine messages these must not touch.
// A shape can only raise a warning. The shapes here are English; Gujarati and Hindi ones are in indicMessages.ts.

import type { SignalId } from "@/i18n/safety";
import { indicScamShape } from "./indicMessages";

/** Undoes common disguises: accents, 0 for o, | for i, and marks put inside a word ("dis-connected", "Bloc,ked"). */
function plain(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/®/g, "r")
    .replace(/(?<=[a-z])0(?=[a-z])/g, "o")
    .replace(/(?<=[a-z])\|(?=[a-z])/g, "i")
    .replace(/(?<=[a-z])['’-](?=[a-z])/g, "")
    .replace(/\b(bloc|blo),\s?(c?ked)\b/g, "$1$2")
    .replace(/[_\s]+/g, " ");
}

type Shape = { all: RegExp[]; signals: SignalId[] };

const ACT_NOW = /\b(?:check|register|apply|claim|download|withdraw it)\b(?=.{0,12}(?:\bnow\b|$))|\bview balance\b|\bverify (?:your|few|ur) (?:details|mobile)/;
const BIG_MONEY = /\b(?:million|billion|crore|lakhs?|dollars?|usd|gbp|pounds)\b|\d ?(?:lakh|crore)|[£$] ?\d/;
const REACH_ME = /\bcontact (?:me|us)\b|\bemail\b|\bcontact\W*$|\bme (?:now )?:|\bsend(?: \w+)?\W{1,3}(?:your )?name\b|\bget back to me\b/;

const SHAPES: Shape[] = [
  // "Your electricity will be disconnected, your bill was not updated, call the officer"
  {
    all: [/\b(?:el[a-z]{0,4}[ct][rl][a-z]*|power|light)\b/, /\bdiscon\w*|\bcut\b|\boff\b|\bnot updated?\b/, /\bnot updated?\b|\bwasnt updated?\b|\bprevious month\b|^(?!.*\b(?:maintenance|repairs?)\b).*\b(?:officer?|oficier)\b/, /\b(?:call|contact|officer|oficier|bill)\b/],
    signals: ["impersonation", "account_block_threat"],
  },
  // "Your SIM documents are pending, service will stop, call us"
  {
    all: [/\bsi ?m\b/, /\b(?:documents?|kyc|aadhaa?r)\b/, /\b(?:pending|expired?|blocked)\b/, /\b(?:call|contact|stopped|on hold)\b/],
    signals: ["impersonation", "account_block_threat"],
  },
  // "Your account has been suspande", "A/C will beblocked": the threat, misspelled
  { all: [/\b(?:account|a\/ ?c|yono|net ?banking)\b/, /\b(?:be ?blocked|bloked|suspand\w*|suspending|suspened)\b/], signals: ["account_block_threat"] },
  { all: [/\baccount\b|\ba\/ ?c\b|\bbank\b|\bnet ?banking\b|\bdear\b/, /\bup ?-?date (?:your |ur )?pan ?(?:card|no|number)\b/], signals: ["id_document"] },
  // "Your number is selected for Rs 5000. Register now", "Your A/C can be credited. Check now"
  {
    all: [
      /\bselected (?:for|under)\b|\bcan be credited\b|\bcredited (?:to|for|in)\b|\breceived payment of\b|\bis (?:generated|approved)\b|\bhas been (?:generated|approved)\b|\bunder approved\b|\bget amount credited\b|\bfor lucky ones\b|\bto your rummy\b/,
      /\b(?:rs|inr|loan|yojana|account|a\/ ?c|card|application|crore|lakh)\b/,
      ACT_NOW,
    ],
    signals: ["prize_refund"],
  },
  { all: [/\bcredited\b/, /\bbonus account\b/], signals: ["prize_refund"] },
  // "Your loan request is accepted, check your loan amount", "yojana loan is sanctioned, verify your number"
  { all: [/\bloan\b/, /\b(?:accepted|sanctioned|generated|selected)\b/, /\bcheck (?:your )?loan\b|\bverify your\b|\bapply now\b/], signals: ["money_offer"] },
  // "I want to transfer 2.5 million to you for charity, contact me"
  { all: [BIG_MONEY, /\btransf?er\b|\btranser\b|\bcharity\b|\bdonation\b/, /\bto (?:you|u)\b|\bmy fund\b|\bpoor\b/, /\bcontact\b|\bme (?:now )?:|\bemail\b/], signals: ["money_offer"] },
  // "Your mobile number has won 3 crore, send your name and address"
  { all: [/\b(?:has won|emerged? winner|you are (?:a )?winner|is awarded|selected (?:to receive|in|for)|lucky)\b/, /\bclaims?\b|\bsend\b.{0,12}\bname\b|\bregistration\b|\bcash payment\b/], signals: ["prize_refund", "send_money"] },
  // "I am a foreign investor and need your service, email me"
  { all: [/\binvest in india\b|\bpartner (?:for|with)\b|\bbusiness deal\b/, REACH_ME], signals: ["money_offer"] },
  // "Work from home, 20,000 a day"
  { all: [/\bpart ?time\b|\bhome based\b|\bj\.? ?o\.? ?b\b/, /\b(?:rs|rupees|salary)\b/, /\/ ?day\b|\bper day\b|\bdaily\b|\bno fees\b|\bno time limit\b/], signals: ["money_offer"] },
  { all: [/\bbitcoin\b|\busdt\b|\bcrypto\w*\b/, /\bdiscount\b|\bprofit\b/], signals: ["money_offer"] },
  // "A lawyer has been appointed, you may be imprisoned over your loan"
  { all: [/\bimprisonment\b|\blegal (?:case|proceedings)\b|\blawyer\b/, /\bdues\b|\bloan\b|\bcontract\b/, /\bagainst you\b|\bis going for\b|\bappointed\b/], signals: ["digital_arrest"] },
  // "Out for delivery. Please verify few details now"
  { all: [/\b(?:verify|confirm|enter) (?:few|some|your|ur) (?:bank |card |account )?details\b/, /\bnow\b|\bapplication\b|\bdelivery\b|\bselected\b/], signals: ["id_document"] },
];

/** The warning signs of every reported scam shape this message has. Empty when it has none. */
export function detectScamShape(input: string): SignalId[] {
  const t = plain(input);
  return [...new Set([...SHAPES.filter((s) => s.all.every((re) => re.test(t))).flatMap((s) => s.signals), ...indicScamShape(input)])];
}
