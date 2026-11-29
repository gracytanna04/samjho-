// Hides numbers that look like secrets (OTPs, PINs, CVVs, card numbers)
// before a transcript is shown or used anywhere else.
// This is a safety net, not a guarantee: we cannot detect every secret.

const GUJARATI_DIGITS = "૦૧૨૩૪૫૬૭૮૯";

/** Converts Gujarati digits (૧૨૩) to ASCII digits (123). */
export function normaliseDigits(text: string): string {
  return text.replace(/[૦-૯]/g, (d) => String(GUJARATI_DIGITS.indexOf(d)));
}

export type RedactionResult = { text: string; redacted: boolean };

/**
 * Replaces runs of 3 or more digits (allowing spaces/dashes between them)
 * with "•••". Short numbers like "1" or "2 lakh" are left alone,
 * but a 3-digit CVV, a 4-6 digit PIN/OTP, or a 16-digit card number are hidden.
 */
export function redactSecrets(input: string): RedactionResult {
  const text = normaliseDigits(input);
  const pattern = /\d(?:[\s-]?\d){2,}/g;
  let redacted = false;
  const out = text.replace(pattern, (match) => {
    // Keep well-known safe public numbers such as the 1930 helpline.
    if (match.replace(/\D/g, "") === "1930") return match;
    redacted = true;
    return "•••";
  });
  return { text: out, redacted };
}
