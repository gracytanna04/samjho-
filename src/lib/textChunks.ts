// Splits text into pieces at sentence boundaries so each piece stays under a
// provider's character limit. Works for English and Indic scripts.
// Sentence ends: . ! ? । ॥ (and a newline). Falls back to commas/spaces, then a hard cut.

const SENTENCE_END = /(?<=[.!?।॥])\s+|\n+/u;

export function splitForTts(text: string, maxChars: number): string[] {
  const clean = text.replace(/\s+\n/g, "\n").trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  const pieces: string[] = [];
  let current = "";
  const push = () => {
    if (current.trim()) pieces.push(current.trim());
    current = "";
  };

  for (const sentence of clean.split(SENTENCE_END).filter(Boolean)) {
    if (sentence.length > maxChars) {
      push();
      pieces.push(...splitLong(sentence, maxChars));
      continue;
    }
    const joined = current ? `${current} ${sentence}` : sentence;
    if (joined.length > maxChars) {
      push();
      current = sentence;
    } else {
      current = joined;
    }
  }
  push();
  return pieces;
}

/** A single sentence longer than the limit: break at commas, then spaces, then hard-cut. */
function splitLong(sentence: string, maxChars: number): string[] {
  const out: string[] = [];
  let rest = sentence.trim();
  while (rest.length > maxChars) {
    const window = rest.slice(0, maxChars + 1);
    let cut = Math.max(window.lastIndexOf(", "), window.lastIndexOf("، "));
    if (cut < maxChars / 3) cut = window.lastIndexOf(" ");
    if (cut < maxChars / 3) cut = maxChars;
    else cut += 1;
    out.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) out.push(rest);
  return out;
}
