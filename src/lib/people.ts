// "Your people": up to three people from the learner's life (a grandson, a
// neighbour), so lessons can say "Imagine Raju, your grandson..." instead of
// "Imagine someone". Saved ONLY on this device (localStorage).
//
// RULES (tested in people.test.ts):
//  - Names never leave the phone: no API route, AI request or analytics event
//    may include them. Lessons fill them into fixed, reviewed sentences on the
//    device, so there is no AI call and no added delay.
//  - Only a short first name and a relation from a fixed list. Anything that
//    looks like a number or a secret is removed (redactSecrets) and the name
//    is length-limited.
//  - "Delete all my data" removes them (ALL_STORAGE_KEYS in settings.ts).

import { cleanName } from "./companion";
import type { KeyValueStorage } from "./settings";

export const PEOPLE_KEY = "samjho.people.v1";
export const MAX_PEOPLE = 3;
export const MAX_PERSON_NAME = 20;

export const RELATIONS = ["grandson", "granddaughter", "son", "daughter", "husband", "wife", "friend", "neighbour"] as const;
export type Relation = (typeof RELATIONS)[number];

export type Person = { name: string; relation: Relation };

export function cleanPersonName(raw: string): string {
  // Digits are never part of a first name; drop them so no number can be stored here.
  return cleanName(raw.replace(/[0-9०-९૦-૯]/g, "")).slice(0, MAX_PERSON_NAME).trim();
}

export function parsePeople(raw: string | null): Person[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const out: Person[] = [];
    for (const item of data) {
      if (!item || typeof item !== "object") continue;
      const { name, relation } = item as Record<string, unknown>;
      if (typeof name !== "string" || !RELATIONS.includes(relation as Relation)) continue;
      const clean = cleanPersonName(name);
      if (clean) out.push({ name: clean, relation: relation as Relation });
      if (out.length >= MAX_PEOPLE) break;
    }
    return out;
  } catch {
    return [];
  }
}

export function loadPeople(storage: KeyValueStorage): Person[] {
  try {
    return parsePeople(storage.getItem(PEOPLE_KEY));
  } catch {
    return [];
  }
}

export function savePeople(storage: KeyValueStorage, people: Person[]): Person[] {
  const clean = parsePeople(JSON.stringify(people));
  try {
    storage.setItem(PEOPLE_KEY, JSON.stringify(clean));
  } catch {
    // storage full or blocked: lessons fall back to "someone you know"
  }
  return clean;
}

/** Which person a lesson uses: the same lesson always gets the same person, so it feels stable. */
export function personFor(people: Person[], key: string): Person | null {
  if (!people.length) return null;
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return people[h % people.length];
}
