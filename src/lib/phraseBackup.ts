// Progress backup protected by a 6-word recovery phrase, as plain text the
// family can keep on WhatsApp. Without the 6 words the text is unreadable.
// It holds ONLY settings (minus the family phone number) and learning
// progress: no recordings, answers, conversations or secrets.
// Encryption: AES-GCM 256 with a key from PBKDF2-SHA256 (200,000 rounds) of
// the phrase and a random salt. Runs entirely in the browser (Web Crypto).

import { buildBackup, parseBackup } from "./backup";
import type { Progress } from "./progress";
import type { Settings } from "./settings";

export const PREFIX = "SAMJHO1:";
export const WORDS = "apple banana basket bell bicycle bird blanket boat book bottle bread brick bridge broom brush bucket butter button cake camel candle carpet carrot cart chair chalk cheese cherry chest chili clock cloud coat coconut coin comb corn cotton cow crow cup curtain daisy desk diamond dog doll door dove drum duck eagle earth egg elephant engine fan feather fence field finger fire fish flag flower flute fork fox frog garden garlic gate ginger glass goat gold grape grass guava hammer hat hill honey horse house ink iron jacket jar jasmine jelly kettle key kite knee ladder lake lamp leaf lemon lily lion lock lotus mango map market melon milk mirror monkey moon mountain mouse mug nail needle nest net onion orange owl paddy paint palm pan paper parrot peach peacock pear pen pencil pepper piano pillow pine plate plum pocket pond potato pot pumpkin purse rabbit radio rain rice ring river road robin rock roof rope rose sail salt sand saree scarf school seed sheep shell ship shoe silk silver sky snake soap sock spoon square star stone stool sugar sun swan table tank tea temple tent thread tiger tomato tower town train tree truck tulip turtle umbrella valley van vase village violin wall walnut watch water wave well whale wheat wheel window wing wolf wool yard yarn zebra anchor arrow axe badge balloon bean bench berry blade bowl bulb cabin cactus canoe cap card cave cloth crown cushion dish dust fern film fruit globe glove harbor hook igloo island jug kiwi lantern locket magnet medal".split(" ");
const ROUNDS = 200_000;

function b64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64url(s: string): Uint8Array {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

/** 6 random words (48 bits) from a list of 256 simple words. */
export function newPhrase(random: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string[] {
  return Array.from(random(6), (b) => WORDS[b]);
}

/** Lower-case, single spaces, only list words. Returns null unless exactly 6 known words. */
export function normalisePhrase(input: string): string | null {
  const parts = input.toLowerCase().split(/[^a-z]+/).filter(Boolean);
  if (parts.length !== 6 || !parts.every((p) => WORDS.includes(p))) return null;
  return parts.join(" ");
}

async function keyFrom(phrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(phrase), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations: ROUNDS },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export async function encryptBackup(settings: Settings, progress: Progress, now: Date, phrase: string): Promise<string> {
  const { familyPhone: _p, familyName: _n, bankPhone: _b, ...safeSettings } = settings;
  void _p;
  void _n;
  void _b;
  const plain = new TextEncoder().encode(buildBackup(safeSettings as Settings, progress, now));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await keyFrom(phrase, salt);
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv as BufferSource }, key, plain as BufferSource));
  const out = new Uint8Array(salt.length + iv.length + cipher.length);
  out.set(salt, 0);
  out.set(iv, salt.length);
  out.set(cipher, salt.length + iv.length);
  return PREFIX + b64url(out);
}

export async function decryptBackup(text: string, phraseInput: string): Promise<ReturnType<typeof parseBackup> | "bad_phrase" | "bad_text"> {
  const phrase = normalisePhrase(phraseInput);
  if (!phrase) return "bad_phrase";
  const m = text.trim().match(/SAMJHO1:([A-Za-z0-9_-]+)/);
  if (!m) return "bad_text";
  let bytes: Uint8Array;
  try {
    bytes = fromB64url(m[1]);
  } catch {
    return "bad_text";
  }
  if (bytes.length < 16 + 12 + 17) return "bad_text";
  try {
    const key = await keyFrom(phrase, bytes.slice(0, 16));
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(16, 28) as BufferSource }, key, bytes.slice(28) as BufferSource);
    return parseBackup(new TextDecoder().decode(plain)) ?? "bad_text";
  } catch {
    return "bad_phrase";
  }
}
