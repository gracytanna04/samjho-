// The SAFETY CORE: lines that must never reach a person as an unchecked machine translation.
// Samjho's promise, RUKO, the check verdicts and safe steps, 1930 / cybercrime.gov.in and the
// 3 golden rules. In a preview language these come only from LOCKED, person-checked text
// (src/i18n/extra/locked.json); if a line has no locked version it is shown in English, plus
// the locked Hindi line when there is one. Never from live or frozen machine translation.

/** Never translated, never changed: every translated line must keep each one it had in English. */
export const GLOSSARY = ["OTP", "UPI", "PIN", "CVV", "KYC", "ATM", "1930", "cybercrime.gov.in", "RUKO", "Samjho"] as const;

const SAFETY_PATHS: Record<string, RegExp> = {
  "str:safety": new RegExp(
    "^(" +
      [
        "level\\w+", "verdictWord\\..+", "why\\..+", "steps\\..+", "stepsShort\\..+", "signals\\..+", "signalReadback\\..+", "golden.*", "report.*",
        "ruko", "rukoAria", "rukoTitle", "rukoBody", "rukoScreenTitle", "rukoScreenIntro", "rukoStepsTitle",
        "rukoReportBody", "rukoLimits", "uncertainty", "redactedNote", "spokenReporting", "miss\\w+",
        "warningSignsTitle", "stepsTitle", "beforeTitle",
      ].join("|") +
      ")$",
  ),
  "str:ui": /^(trustBody|privacyNever|homePrivacy)$/,
  misc: /^unsafeCorrection$/,
};
const PACK_SAFETY = /safety_note_/;
const SECRET = /\b(OTP|PIN|CVV|password|passwords)\b/i;
const NEVER = /\b(never|don't|do not)\b/i;

/** Is this line part of the safety core? `en` is its English text. */
export function isSafetyCritical(part: string, path: string, en: string): boolean {
  if (SAFETY_PATHS[part]?.test(path)) return true;
  // anywhere, lessons included: a line that gives the reporting route
  if (/1930|cybercrime\.gov\.in/.test(en)) return true;
  if (part.startsWith("pack:")) return PACK_SAFETY.test(path);
  if (part.startsWith("story:") || part === "concepts") return false;
  // other app text with a "never share" rule
  return SECRET.test(en) && NEVER.test(en);
}

function count(text: string, term: string): number {
  const re = new RegExp(`(?<![A-Za-z0-9])${term.replace(/\./g, "\\.")}(?![A-Za-z0-9])`, "g");
  return (text.match(re) ?? []).length;
}

/** Glossary terms the translation lost or changed (empty = all kept). */
export function lostGlossary(en: string, t: string): string[] {
  return GLOSSARY.filter((g) => count(en, g) > 0 && count(t, g) < count(en, g));
}

/** Lines whose language is a preview language get this when no locked version exists. */
export function safetyFallback(en: string, hindiLocked: string | undefined): string {
  return hindiLocked && hindiLocked !== en ? `${en} / ${hindiLocked}` : en;
}
