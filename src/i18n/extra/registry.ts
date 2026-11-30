// Languages beyond Gujarati and English ("extra" languages).
//
// Each extra language is a bundle of PARTIAL overrides for every string file,
// lesson pack and story, machine-translated from English by Sarvam through our
// server (/api/i18n). Anything not (yet) translated falls back to English, never
// to Gujarati. Bundles load on demand, so a Tamil speaker never downloads Bengali,
// and Home stays fast for everyone.
//
// Every extra language is a machine-translated DRAFT that no native speaker has
// reviewed: the UI always labels it so.

import type { ConceptPack } from "@/content/schema";
import type { ConceptId, ConceptText } from "@/content/concepts";
import type { LanguageCode } from "../languages";

export const EXTRA_LANGS = ["hi", "mr", "bn", "ta", "te", "kn", "pa", "ml", "od"] as const;
export type ExtraLang = (typeof EXTRA_LANGS)[number];

/** Deep partial: objects recurse; arrays and functions are replaced whole. */
export type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly unknown[]
    ? T
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T;

export type StoryTextOverride = { title?: string; lines?: string[]; [k: string]: unknown };

export type LangBundle = {
  /** String files by prefix ("ui", "companion", "safety", ...). */
  strings: Record<string, unknown>;
  /** Concept titles/summaries/voice answers. */
  concepts?: Partial<Record<ConceptId, Partial<ConceptText>>>;
  /** Full lesson packs written in this language (keywords included). */
  packs?: Partial<Record<ConceptId, ConceptPack>>;
  /** Story text by story id. */
  stories?: Record<string, Record<string, unknown>>;
  /** Plain extra data: safety examples, demo questions, unknown answer… */
  misc?: Record<string, unknown>;
};

const bundles: Partial<Record<ExtraLang, LangBundle>> = {};
const listeners = new Set<() => void>();
let version = 0;

export function isExtraLang(code: string): code is ExtraLang {
  return (EXTRA_LANGS as readonly string[]).includes(code);
}

const bump = () => {
  version++;
  listeners.forEach((l) => l());
};
const loading = new Map<string, Promise<void>>();

/**
 * Loads a language's text once (machine-translated by Sarvam through our server,
 * see src/i18n/extra/remote.ts). Rejects if the app text can't be fetched, so the
 * caller can stay in the current language instead of showing a half-English screen.
 */
export function loadLanguage(code: LanguageCode): Promise<void> {
  if (!isExtraLang(code) || bundles[code]) return Promise.resolve();
  const key = `core:${code}`;
  if (!loading.has(key)) {
    const p = import("./remote")
      .then((m) => m.fetchCoreBundle(code))
      .then((b) => {
        bundles[code] = b;
        bump();
        // Fetch every lesson and story right away (they are frozen on the server, so this is
        // free and fast), so a lesson never starts in English while its translation is on the way.
        void import("./sources").then((m) => {
          for (const id of m.PACK_IDS) requestPart(code, `pack:${id}`);
          for (const id of m.STORY_IDS) requestPart(code, `story:${id}`);
        });
      })
      .finally(() => loading.delete(key));
    loading.set(key, p);
  }
  return loading.get(key)!;
}

/** Fetches one lesson or story in an extra language in the background (English shows meanwhile). */
export function requestPart(code: string, part: `pack:${string}` | `story:${string}`): void {
  if (typeof window === "undefined" || !isExtraLang(code) || !bundles[code]) return;
  const key = `${code}:${part}`;
  if (loading.has(key) || requested.has(key)) return;
  requested.add(key);
  const p = import("./remote")
    .then((m) => m.fetchPart(code, part, bundles[code]!))
    .then(() => bump())
    .catch(() => {
      requested.delete(key);
    })
    .finally(() => loading.delete(key));
  loading.set(key, p);
}
const requested = new Set<string>();

/** For tests and the server: register a bundle directly. */
export function registerBundle(code: ExtraLang, bundle: LangBundle): void {
  bundles[code] = bundle;
  bump();
}

export function bundleFor(code: string): LangBundle | undefined {
  return isExtraLang(code) ? bundles[code] : undefined;
}

export function isLoaded(code: string): boolean {
  return !isExtraLang(code) || !!bundles[code];
}

export function subscribeBundles(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export const bundlesVersion = () => version;

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** English base with the override laid on top (objects merge, everything else replaces). */
export function deepMerge<T>(base: T, over: unknown): T {
  if (over === undefined || over === null) return base;
  if (!isPlainObject(base) || !isPlainObject(over)) return over as T;
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(over)) out[k] = deepMerge((base as Record<string, unknown>)[k], v);
  return out as T;
}

const cache = new Map<string, unknown>();

/** Strings of one file for an extra language: English with the bundle's lines on top. */
export function extraStrings<T>(prefix: string, code: string, en: T): T {
  const b = bundleFor(code);
  if (!b) return en;
  const key = `${code}:${prefix}:${version}`;
  if (!cache.has(key)) cache.set(key, deepMerge(en, b.strings[prefix]));
  return cache.get(key) as T;
}

/** The core path an extra language must cover before it is offered. */
export const CORE_PREFIXES = ["ui", "companion", "elder", "safety", "talk", "conversation", "learning", "safety.followup"] as const;
export const CORE_PACK: ConceptId = "otp";

/** The strings of one file for any app language. */
export function pickStrings<T>(prefix: string, lang: string, gu: T, en: T): T {
  if (lang === "en") return en;
  if (lang === "gu") return gu;
  return extraStrings(prefix, lang, en);
}

/**
 * A table indexed by app language: table.gu / table.en are the given objects,
 * table.ta (etc.) is English with the Tamil bundle on top. Lets existing code
 * keep writing STRINGS[lang] for every language.
 */
export function langTable<T>(prefix: string, gu: T, en: T): Record<LanguageCode, T> {
  const base = { gu, en } as Record<string, T>;
  return new Proxy(base, {
    get: (t, k) => (typeof k === "string" && (k === "gu" || k === "en" || isExtraLang(k)) ? pickStrings(prefix, k, t.gu, t.en) : undefined),
    has: (_t, k) => typeof k === "string" && (k === "gu" || k === "en" || isExtraLang(k)),
  }) as Record<LanguageCode, T>;
}

/** Per-language text of one item (a concept, a story): extra languages read their bundle, else English. */
export function itemTextTable<T>(text: { gu: T; en: T }, extra: (b: LangBundle, code: ExtraLang) => unknown): Record<LanguageCode, T> {
  return new Proxy(text as Record<string, T>, {
    get: (t, k) => {
      if (k === "gu" || k === "en") return t[k];
      if (typeof k !== "string" || !isExtraLang(k)) return undefined;
      const b = bundleFor(k);
      return b ? deepMerge(t.en, extra(b, k)) : t.en;
    },
  }) as Record<LanguageCode, T>;
}
