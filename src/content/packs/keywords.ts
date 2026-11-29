// Shared keyword lists for rubric points. Plain data: easy to review and test.
import type { KeywordRule } from "../schema";

/** "Receiving money never needs a PIN / approval / scan." */
export const RECEIVE_NEEDS_NOTHING_GU: KeywordRule = [
  ["મેળવવા", "જરૂર નથી"], ["મેળવવા", "જરૂરી નથી"], ["મેળવવા માટે", "નહીં"], ["મેળવવા", "ક્યારેય"],
  ["મળતા પૈસા", "જરૂર નથી"], ["પૈસા લેવા", "જરૂર નથી"], ["receive", "nathi"], ["melavva", "nathi"],
];
export const RECEIVE_NEEDS_NOTHING_EN: KeywordRule = [
  ["receive", "never"], ["receive", "don't need"], ["receive", "do not need"], ["receive", "no need"],
  ["receiving", "never"], ["receiving", "don't need"], ["receiving", "no need"], ["get money", "never"],
];
