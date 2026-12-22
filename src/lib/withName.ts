// Kept apart from the conversation engine so Home can greet by name without loading the whole engine.

/** "Hello! I'm Samjho…" → "Hello, Asha! I'm Samjho…" (any language: name goes before the first ! or ।). */
export function withName(line: string, name?: string): string {
  const n = name?.trim().replace(/[0-9૦-૯]/g, "").slice(0, 30).trim();
  if (!n) return line;
  const m = line.match(/^([^!।.?,]{1,40})([!।])/);
  return m ? `${m[1]}, ${n}${m[2]}${line.slice(m[0].length)}` : `${n}, ${line}`;
}
