// Splits a long answer into short, natural chunks at sentence boundaries,
// so the first sentence can start playing while the rest is being generated.

const SENTENCE_END = /(?<=[.!?।\n])\s+/u;

export function splitIntoChunks(text: string, maxChars = 280): string[] {
  const sentences = text
    .split(SENTENCE_END)
    .map((s) => s.trim())
    .filter(Boolean);
  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    // A single very long sentence is split at commas, then hard-wrapped.
    const pieces = sentence.length > maxChars ? splitLong(sentence, maxChars) : [sentence];
    for (const piece of pieces) {
      if (!current) current = piece;
      // The very first chunk is just the first sentence: it is generated fastest, so Samjho
      // starts speaking sooner while the rest is prepared.
      else if (chunks.length > 0 && (current + " " + piece).length <= maxChars) current += " " + piece;
      else {
        chunks.push(current);
        current = piece;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function splitLong(sentence: string, maxChars: number): string[] {
  const parts = sentence.split(/(?<=,)\s+/u);
  const out: string[] = [];
  for (const part of parts) {
    if (part.length <= maxChars) out.push(part);
    else for (let i = 0; i < part.length; i += maxChars) out.push(part.slice(i, i + maxChars));
  }
  return out;
}
