// Lessons told through the learner's own people ("your grandson Raju").
// Fixed sentences, filled in on the device: no AI call, no added delay, and the
// name never leaves the phone. The spoken version (Listen) uses the same
// sentence with "someone you trust" instead of the name, because the
// read-aloud service receives the text it speaks.
//
// Facts here only repeat what the reviewed lesson packs already say.
// The Gujarati is a DRAFT and is listed for review by a fluent speaker.

import type { ConceptId } from "./concepts";
import type { Person, Relation } from "@/lib/people";

type Fill = { name: string; who: string };
type Template = (f: Fill) => string;

const EN: Record<ConceptId, Template> = {
  otp: ({ name, who }) => `When you pay for something yourself, the bank sends a one-time code to make sure it is really you. If anyone calls and asks for that code, even if they say ${name} sent them, say no. Call ${who} yourself, then your bank.`,
  "upi-pin": ({ who }) => `Your UPI PIN is like the key to your cupboard. When ${who} sends you money, you don't type any PIN to receive it. You only type it when you are paying.`,
  kyc: ({ name }) => `KYC is the bank checking that you are really you, the way ${name} knows your voice on the phone. Do it only at your branch or in the bank's own app, never through a link someone sends.`,
  cvv: ({ name }) => `The 3 numbers on the back of your card are like the code to your front-door lock. Never tell them to a caller. Even ${name} never needs them from you.`,
  "account-blocked": ({ name }) => `If a caller says your account will be blocked tonight, stop. Put the phone down and call your bank on the number in your passbook. Ask ${name} to sit with you if you like.`,
  "upi-collect": ({ who }) => `When ${who} sends you money, it simply arrives. A request that asks you to approve and type your PIN takes money out of your account.`,
  "qr-scam": ({ name }) => `Scanning a QR code is for paying. If someone says "scan this and you will get money", it is a trick. When ${name} sends you money, you never scan anything.`,
  "screen-share": ({ name }) => `A screen-sharing app lets someone see your whole phone, like a stranger reading over your shoulder. If you need help, ask ${name} to help in person. Never install an app because a caller asked.`,
  "fake-loan-app": ({ name }) => `A real loan never asks for a fee first. If an app asks for money, or for all your photos and contacts, show it to ${name} before you do anything.`,
  "sim-swap": ({ name }) => `If your phone suddenly loses signal and it does not come back, call your mobile company and your bank quickly. Borrow a phone from ${name} if you need to.`,
  "fake-customer-care": ({ name }) => `A number found on Google can be fake. Take your bank's number from your card or passbook. Ask ${name} to help you save the real number in your phone today.`,
  "digital-arrest": ({ name }) => `Real police never arrest anyone on a video call or ask for money to "close a case". If you get a call like this, hang up and tell ${name} straight away. Scammers say "tell no one" for a reason.`,
  "fake-kyc-link": ({ name }) => `If a message says "update your KYC or your account closes", don't open the link. Show the message to ${name}, or go to your branch.`,
};

const GU: Record<ConceptId, Template> = {
  otp: ({ name }) => `તમે જાતે પેમેન્ટ કરો ત્યારે બેંક એક વખતનો કોડ મોકલે છે, જેથી ખાતરી થાય કે એ તમે જ છો. કોઈ ફોન કરીને એ કોડ માંગે, ભલે કહે કે ${name}એ મોકલ્યા છે, તો ના પાડો. જાતે ${name}ને અને પછી બેંકને ફોન કરો.`,
  "upi-pin": ({ who }) => `તમારો UPI PIN તમારા કબાટની ચાવી જેવો છે. ${who} તમને પૈસા મોકલે, તો લેવા માટે કોઈ PIN નાખવાનો હોતો નથી. PIN ફક્ત પૈસા આપતી વખતે જ નખાય.`,
  kyc: ({ name }) => `KYC એટલે બેંક ખાતરી કરે કે તમે જ તમે છો, જેમ ${name} ફોન પર તમારો અવાજ ઓળખી લે. KYC ફક્ત શાખામાં કે બેંકની સાચી એપમાં કરો, કોઈએ મોકલેલી લિંકથી ક્યારેય નહીં.`,
  cvv: ({ name }) => `કાર્ડની પાછળના 3 આંકડા ઘરના તાળાના કોડ જેવા છે. ફોન કરનારને એ ક્યારેય ન કહો. ${name}ને પણ એની જરૂર નથી.`,
  "account-blocked": ({ name }) => `કોઈ ફોન પર કહે કે આજે રાત્રે તમારું ખાતું બ્લોક થશે, તો રોકાઓ. ફોન મૂકી દો અને પાસબુક પરના નંબર પર બેંકને જાતે ફોન કરો. ગમે તો ${name}ને સાથે બેસાડો.`,
  "upi-collect": ({ who }) => `${who} તમને પૈસા મોકલે, તો પૈસા સીધા આવી જાય છે. જે વિનંતી "મંજૂર કરો" અને PIN નાખવાનું કહે, તે તમારા ખાતામાંથી પૈસા લઈ જાય છે.`,
  "qr-scam": ({ name }) => `QR કોડ સ્કેન કરવો એટલે પૈસા આપવા. કોઈ કહે કે "આ સ્કેન કરો, પૈસા મળશે", તો તે છેતરપિંડી છે. ${name} પૈસા મોકલે ત્યારે તમારે કંઈ સ્કેન કરવાનું હોતું નથી.`,
  "screen-share": ({ name }) => `સ્ક્રીન શેર એપથી સામેવાળો તમારો આખો ફોન જોઈ શકે, જાણે કોઈ અજાણ્યું તમારા ખભા પરથી વાંચતું હોય. મદદ જોઈએ તો ${name}ને રૂબરૂ બોલાવો. ફોન કરનારના કહેવાથી કોઈ એપ ન નાખો.`,
  "fake-loan-app": ({ name }) => `સાચી લોનમાં પહેલાં ફી ભરવાની હોતી નથી. કોઈ એપ પહેલાં પૈસા, કે તમારા બધા ફોટા અને નંબર માંગે, તો કંઈ કરતાં પહેલાં ${name}ને બતાવો.`,
  "sim-swap": ({ name }) => `ફોનનું નેટવર્ક અચાનક જતું રહે અને પાછું ન આવે, તો તરત મોબાઇલ કંપની અને બેંકને ફોન કરો. જરૂર પડે તો ${name}નો ફોન લઈને કરો.`,
  "fake-customer-care": ({ name }) => `Google પર મળેલો નંબર ખોટો હોઈ શકે. બેંકનો નંબર કાર્ડ કે પાસબુક પરથી જ લો. આજે જ ${name}ની મદદથી સાચો નંબર ફોનમાં સાચવી લો.`,
  "digital-arrest": ({ name }) => `સાચી પોલીસ વીડિયો કૉલ પર કોઈની ધરપકડ કરતી નથી, કે "કેસ બંધ કરવા" પૈસા માંગતી નથી. આવો ફોન આવે તો ફોન મૂકી દો અને તરત ${name}ને કહો. છેતરનારા એટલે જ કહે છે કે કોઈને ન કહેતા.`,
  "fake-kyc-link": ({ name }) => `મેસેજ આવે કે "KYC કરો નહીં તો ખાતું બંધ થશે", તો લિંક ન ખોલો. એ મેસેજ ${name}ને બતાવો, કે શાખામાં જાઓ.`,
};

const REL_EN: Record<Relation, string> = {
  grandson: "grandson", granddaughter: "granddaughter", son: "son", daughter: "daughter",
  husband: "husband", wife: "wife", friend: "friend", neighbour: "neighbour",
};
/** Gujarati relation with a matching "your" (તમારો / તમારી / તમારા / તમારાં). Draft. */
const REL_GU: Record<Relation, string> = {
  grandson: "તમારો પૌત્ર", granddaughter: "તમારી પૌત્રી", son: "તમારો દીકરો", daughter: "તમારી દીકરી",
  husband: "તમારા પતિ", wife: "તમારાં પત્ની", friend: "તમારા મિત્ર", neighbour: "તમારા પાડોશી",
};

export function relationLabel(rel: Relation, lang: string): string {
  return lang === "gu" ? REL_GU[rel].replace(/^તમાર\S*\s/, "") : REL_EN[rel];
}

const GENERIC = {
  en: { name: "someone you trust", who: "someone you trust" },
  gu: { name: "કોઈ વિશ્વાસુ વ્યક્તિ", who: "કોઈ વિશ્વાસુ વ્યક્તિ" },
};

/**
 * The lesson line for this person. With `person` null you get the version
 * without a name: that is the one to send to read-aloud.
 */
export function personalLine(conceptId: ConceptId, lang: string, person: Person | null): string {
  const gu = lang === "gu";
  const table = gu ? GU : EN;
  const fill: Fill = person
    ? gu
      ? { name: person.name, who: `${REL_GU[person.relation]} ${person.name}` }
      : { name: person.name, who: `your ${REL_EN[person.relation]} ${person.name}` }
    : GENERIC[gu ? "gu" : "en"];
  const line = table[conceptId](fill);
  // Sentence start: "your grandson Raju sends…" → "Your grandson…"
  return line.charAt(0).toUpperCase() + line.slice(1);
}

export const PERSONAL_GU_DRAFT = GU;

/** The stories with {name} and {who} placeholders, for the Gujarati review sheet. */
export function personalForReview(lang: "en" | "gu"): Record<ConceptId, string> {
  const table = lang === "gu" ? GU : EN;
  const fill: Fill = { name: "{name}", who: "{who}" };
  return Object.fromEntries(Object.entries(table).map(([id, t]) => [id, t(fill)])) as Record<ConceptId, string>;
}
