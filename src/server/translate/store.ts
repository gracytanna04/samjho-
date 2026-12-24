import "server-only";

// What the server may show in a preview language, without calling Sarvam:
//  - frozen.json: machine translations already paid for and QA-passed (never safety lines)
//  - locked.json: safety lines checked and signed off by a person who reads the language
//  - drafts.json: hand-written drafts for everyday lines the paid run has not covered yet
//    (never safety lines: the route checks for those before it looks here). Still a draft
//    that a fluent reader should check, like every preview-language line.
// Both keep a hash of the English each line came from; if the English changes, the line is ignored.

import frozenJson from "@/i18n/extra/frozen.json";
import lockedJson from "@/i18n/extra/locked.json";
import draftsJson from "@/i18n/extra/drafts.json";
import { hashText } from "@/i18n/extra/leaves";
import { EXTRA_LANGS } from "@/i18n/extra/registry";

export type StoredLine = { h: string; t: string };
export type LockedLine = StoredLine & { checkedBy: string; date: string };
type Table<L> = Record<string, Record<string, Record<string, L>>>;

let frozen = frozenJson as Table<StoredLine>;
let locked = lockedJson as Table<LockedLine>;
const drafts = draftsJson as Table<StoredLine>;

/** Tests only. */
export function setStoreForTests(f: Table<StoredLine>, l: Table<LockedLine>) {
  frozen = f;
  locked = l;
}

const pick = <L extends StoredLine>(table: Table<L>, lang: string, part: string, path: string, en: string) => {
  const line = table[lang]?.[part]?.[path];
  return line && line.h === hashText(en) ? line.t : undefined;
};

export const frozenLine = (lang: string, part: string, path: string, en: string) =>
  pick(frozen, lang, part, path, en) ?? pick(drafts, lang, part, path, en);
export const lockedLine = (lang: string, part: string, path: string, en: string) => pick(locked, lang, part, path, en);

/** Preview languages that can be offered: their main app text has been frozen. */
export function previewLanguages(): string[] {
  return EXTRA_LANGS.filter((l) => Object.keys(frozen[l]?.["str:ui"] ?? {}).length > 0);
}

/** Per language: how many safety lines are locked (for the status page and the report). */
export function lockedCounts(): Record<string, number> {
  return Object.fromEntries(Object.entries(locked).map(([l, parts]) => [l, Object.values(parts).reduce((n, p) => n + Object.keys(p).length, 0)]));
}
