import type { LanguageCode } from "@/i18n/languages";

const LOCALES: Partial<Record<LanguageCode, string>> = { gu: "gu-IN", en: "en-IN", hi: "hi-IN", mr: "mr-IN" };

/** e.g. "30 નવેમ્બર" / "30 Nov" */
export function formatDate(iso: string, lang: LanguageCode): string {
  try {
    return new Intl.DateTimeFormat(LOCALES[lang] ?? "en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function daysBetween(fromIso: string | Date, toIso: string | Date): number {
  const a = typeof fromIso === "string" ? Date.parse(fromIso) : fromIso.getTime();
  const b = typeof toIso === "string" ? Date.parse(toIso) : toIso.getTime();
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}
