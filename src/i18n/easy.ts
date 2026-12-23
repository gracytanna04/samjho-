// Help for people who are new to phones and to banking words: a visible way
// home, a spoken tour of the Home screen, and a picture guide to copying a
// message. The Gujarati is a DRAFT for review by a fluent speaker.

import type { LanguageCode } from "./languages";

export type EasyStrings = {
  /** Visible label beside the logo on every screen except Home. */
  homeLabel: string;
  /** Button in Samjho's speech bubble on Home. */
  tourBtn: string;
  /** Spoken tour of Home (no names: this text goes to the read-aloud service). */
  tourSpoken: string;
  copyHelpTitle: string;
  copySteps: [string, string, string];
  copyOr: string;
};

const en: EasyStrings = {
  homeLabel: "Home",
  tourBtn: "Hear what I can do",
  tourSpoken:
    "Here is what you can do. The big yellow button: talk to me, and ask anything about banking. The pink box: check a call or message that worries you. The green box: learn banking words, one at a time. If you feel worried, press the red RUKO button at the bottom.",
  copyHelpTitle: "How do I copy a message?",
  copySteps: [
    "Open the message. Press and hold it with your finger.",
    "Tap Copy.",
    "Come back here. Tap Paste, or press and hold the box and tap Paste.",
  ],
  copyOr: "Hard to do? Just tell me what happened in your own words.",
};

const gu: EasyStrings = {
  homeLabel: "હોમ",
  tourBtn: "હું શું કરી શકું, સાંભળો",
  tourSpoken:
    "તમે આ કરી શકો છો. મોટું પીળું બટન: મારી સાથે વાત કરો અને બેંક વિશે કંઈ પણ પૂછો. ગુલાબી ખાનું: ચિંતા કરાવતો ફોન કે મેસેજ તપાસો. લીલું ખાનું: બેંકના શબ્દો એક પછી એક શીખો. ચિંતા થાય તો નીચેનું લાલ RUKO બટન દબાવો.",
  copyHelpTitle: "મેસેજ કૉપી કેવી રીતે કરું?",
  copySteps: [
    "મેસેજ ખોલો. તેના પર આંગળી દબાવી રાખો.",
    "કૉપી દબાવો.",
    "અહીં પાછા આવો. પેસ્ટ દબાવો, અથવા ખાના પર આંગળી દબાવી રાખી પેસ્ટ દબાવો.",
  ],
  copyOr: "અઘરું લાગે છે? જે થયું તે તમારા શબ્દોમાં કહો.",
};

export const EASY_STRINGS = { en, gu };
export const EASY_GU_DRAFT = gu;

export function getEasyStrings(lang: LanguageCode | string): EasyStrings {
  return lang === "gu" ? gu : en;
}
