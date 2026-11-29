// Fingerprint of a draft string (FNV-1a, 32-bit, hex). A reviewer's approval is
// tied to the exact draft they saw: if the draft changes later, the approval
// no longer counts until it is reviewed again. Same algorithm in
// scripts/import-review-sheet.mjs.
export function reviewHash(text: string): string {
  let h = 0x811c9dc5;
  for (const ch of text.normalize("NFC")) {
    const cp = ch.codePointAt(0)!;
    h ^= cp & 0xff;
    h = Math.imul(h, 0x01000193) >>> 0;
    if (cp > 0xff) {
      h ^= cp >>> 8;
      h = Math.imul(h, 0x01000193) >>> 0;
    }
  }
  return h.toString(16).padStart(8, "0");
}
