// Turns a strings object into "leaves" (path → text) and back. Used to send the
// English app text to the translator and to rebuild a translated copy that has
// exactly the English shape. Function strings (e.g. (n) => `Step ${n}`) travel
// as templates with {1}, {2}, {3} and are rebuilt into functions.

export type Leaves = Record<string, string>;

export function renderTemplate(v: unknown): string | null {
  if (typeof v === "string") return v;
  if (typeof v === "function") {
    try {
      const out = (v as (...a: unknown[]) => unknown)("{1}", "{2}", "{3}");
      return typeof out === "string" ? out : null;
    } catch {
      return null;
    }
  }
  return null;
}

export function flattenLeaves(obj: unknown, prefix = ""): Leaves {
  const out: Leaves = {};
  const walk = (v: unknown, path: string) => {
    if (typeof v === "string" || typeof v === "function") {
      const t = renderTemplate(v);
      if (t !== null && t.trim()) out[path] = t;
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, path ? `${path}.${i}` : String(i)));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k);
  };
  walk(obj, prefix);
  return out;
}

/** Placeholders a template uses, e.g. ["{1}", "{2}"]. */
export const placeholders = (t: string) => (t.match(/\{[1-3]\}/g) ?? []).sort();

/** A translation keeps every placeholder of its English template. */
export function keepsPlaceholders(english: string, translated: string): boolean {
  return placeholders(english).join() === placeholders(translated).join();
}

function fromTemplate(tpl: string) {
  return (...args: unknown[]) => tpl.replace(/\{([1-3])\}/g, (_, i: string) => String(args[Number(i) - 1] ?? ""));
}

/** English object with every translated leaf swapped in (same shape, functions rebuilt). */
export function applyLeaves<T>(en: T, leaves: Leaves, prefix = ""): T {
  const walk = (v: unknown, path: string): unknown => {
    if (typeof v === "string") return leaves[path] ?? v;
    if (typeof v === "function") {
      const tr = leaves[path];
      return tr && keepsPlaceholders(renderTemplate(v) ?? "", tr) ? fromTemplate(tr) : v;
    }
    if (Array.isArray(v)) return v.map((x, i) => walk(x, path ? `${path}.${i}` : String(i)));
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, path ? `${path}.${k}` : k)]));
    return v;
  };
  return walk(en, prefix) as T;
}

/** Short stable hash (FNV-1a, base 36) of a text: frozen/locked lines remember which English they came from. */
export function hashText(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}
