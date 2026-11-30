// Token-aware keyword matching for the safety engine and the teach-back grader.
//
// Why: plain substring matching made "pin" match "shopping", "install" match
// "installment" and "fir" match "first". Here text is normalised, then split
// into word tokens on Unicode whitespace and punctuation (Gujarati and
// Devanagari vowel signs stay inside their word), and lexicon entries match
// whole tokens.
//
// Matching rules for one lexicon entry:
//   - Latin-script words match a whole token exactly ("install" ≠ "installment").
//     A trailing "*" marks an explicit stem: "deactivat*" matches "deactivated".
//   - Indic-script words (Gujarati, Devanagari) match a token that STARTS with
//     them, because Gujarati/Hindi add case and verb endings to the word
//     (માંગ → માંગ્યો, ખાતા → ખાતામાંથી). A short list of known collisions is
//     excluded (ઇન્સ્ટોલમેન્ટ is "installment", પિનકોડ is "pincode").
//   - A multi-word entry matches a contiguous run of tokens.

import { normaliseText } from "./evaluate";

/** Tokens that begin with an Indic stem but mean something else. */
const PREFIX_COLLISIONS = ["ઇન્સ્ટોલમેન્ટ", "ઇન્સ્ટોલમેંટ", "પિનકોડ", "પીનકોડ", "ભરોસ", "ફીચર", "ફીલ"];

const INDIC = /[ऀ-෿]/;
const LATIN_OR_DIGIT = /[a-z0-9]/;

/** Normalise and split into word tokens. ₹ is its own token; Latin and Indic runs are split apart ("otpનો" → "otp", "નો"). */
export function tokenize(text: string): string[] {
  return normaliseText(text)
    .replace(/₹/g, " ₹ ")
    .replace(/([a-z0-9])(?=[ऀ-෿])/g, "$1 ")
    .replace(/([ऀ-෿])(?=[a-z0-9])/g, "$1 ")
    .split(/[^\p{L}\p{M}\p{N}₹]+/u)
    .filter(Boolean);
}

/** Same as tokenize, but keeps a trailing "*" stem marker on each word. */
function entryTokens(entry: string): string[] {
  return normaliseText(entry)
    .replace(/₹/g, " ₹ ")
    .split(/[^\p{L}\p{M}\p{N}₹*]+/u)
    .filter(Boolean);
}

export function tokenMatches(token: string, word: string): boolean {
  if (word.endsWith("*")) return token.startsWith(word.slice(0, -1));
  if (INDIC.test(word) && !LATIN_OR_DIGIT.test(word)) {
    return token.startsWith(word) && !PREFIX_COLLISIONS.some((c) => token.startsWith(c) && !word.startsWith(c));
  }
  return token === word;
}

const entryCache = new Map<string, string[]>();
function cachedEntry(entry: string): string[] {
  let e = entryCache.get(entry);
  if (!e) {
    e = entryTokens(entry);
    entryCache.set(entry, e);
  }
  return e;
}

/** Index of the first token where `entry` (one or more words) starts, or -1. */
export function findEntry(tokens: string[], entry: string, from = 0): number {
  const words = cachedEntry(entry);
  if (words.length === 0) return -1;
  for (let i = from; i + words.length <= tokens.length; i++) {
    if (words.every((w, j) => tokenMatches(tokens[i + j], w))) return i;
  }
  return -1;
}

export function hasEntry(tokens: string[], entry: string): boolean {
  return findEntry(tokens, entry) >= 0;
}

/** A rule: ANY alternative matches; an alternative matches when ALL its entries are present (anywhere). */
export type TokenRule = string[][];

export function matchesTokens(tokens: string[], rule: TokenRule): boolean {
  return rule.some((alt) => alt.every((entry) => hasEntry(tokens, entry)));
}

/** Every token index where any of the entries starts. */
export function entryPositions(tokens: string[], entries: string[]): number[] {
  const out: number[] = [];
  for (const e of entries) {
    let i = findEntry(tokens, e);
    while (i >= 0) {
      out.push(i);
      i = findEntry(tokens, e, i + 1);
    }
  }
  return out.sort((a, b) => a - b);
}
