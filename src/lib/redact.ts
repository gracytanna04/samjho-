// Hides numbers that look like secrets (OTPs, PINs, CVVs, card numbers)
// before a transcript is shown or used anywhere else.
// This is a safety net, not a guarantee: we cannot detect every secret.

// Zero digit of each Indic script we support; the next 9 code points are 1–9.
const DIGIT_ZEROS = [0x0966 /* Devanagari */, 0x09e6 /* Bengali */, 0x0a66 /* Gurmukhi */, 0x0ae6 /* Gujarati */, 0x0b66 /* Odia */, 0x0be6 /* Tamil */, 0x0c66 /* Telugu */, 0x0ce6 /* Kannada */, 0x0d66 /* Malayalam */];

/** Converts Indic digits (૧૨૩, १२३, ...) to ASCII digits (123). */
export function normaliseDigits(text: string): string {
  return text.replace(/[\u0966-\u096f\u09e6-\u09ef\u0a66-\u0a6f\u0ae6-\u0aef\u0b66-\u0b6f\u0be6-\u0bef\u0c66-\u0c6f\u0ce6-\u0cef\u0d66-\u0d6f]/g, (d) => {
    const cp = d.codePointAt(0)!;
    const zero = DIGIT_ZEROS.find((z) => cp >= z && cp <= z + 9)!;
    return String(cp - zero);
  });
}

// Public, non-secret number shapes we keep so lessons still make sense:
const AMOUNT = /^\d{1,3}(?:,\d{2,3})+(?:\.\d+)?$/; // 5,000 · 12,450 · 1,00,000
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
/** Words that mix letters and digits, 6+ characters (e.g. "Ram@1985"): could be a password. */
const PASSWORD_LIKE = /(?<![\p{L}\p{N}@._-])(?=[\p{L}\p{N}@#$%&*!._-]*\p{L})(?=[\p{L}\p{N}@#$%&*!._-]*\d)[\p{L}\p{N}@#$%&*!._-]{6,}/gu;

export type RedactionResult = { text: string; redacted: boolean };

/**
 * Replaces runs of 3 or more digits (allowing spaces/dashes between them)
 * with "•••". Short numbers like "1" or "2 lakh" are left alone,
 * but a 3-digit CVV, a 4-6 digit PIN/OTP, or a 16-digit card number are hidden.
 */
export function redactSecrets(input: string): RedactionResult {
  let redacted = false;
  // 1. Keep money amounts and dates by swapping them out first.
  const kept: string[] = [];
  const text = normaliseDigits(input).replace(/\d[\d,.-]*\d/g, (m) => {
    if (AMOUNT.test(m) || ISO_DATE.test(m)) {
      kept.push(m);
      return `\u0000${kept.length - 1}\u0000`;
    }
    return m;
  });
  // 2. Hide password-like words.
  const noPasswords = text.replace(PASSWORD_LIKE, () => {
    redacted = true;
    return "•••";
  });
  const pattern = /\d(?:[\s-]?\d){2,}/g;
  const out = noPasswords.replace(pattern, (match) => {
    // Keep well-known safe public numbers such as the 1930 helpline.
    if (match.replace(/\D/g, "") === "1930") return match;
    redacted = true;
    return "•••";
  });
  const restored = out.replace(/\u0000(\d+)\u0000/g, (_, i: string) => kept[Number(i)]);
  return { text: restored, redacted };
}
