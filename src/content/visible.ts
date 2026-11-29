// Lessons that may be shown in a language (see contentGate.ts).
import { CONCEPTS, type ConceptId } from "./concepts";
import { packAllowed } from "./contentGate";

export function visibleConcepts(lang: string) {
  return CONCEPTS.filter((c) => packAllowed(c.id, lang));
}

export function isConceptVisible(id: ConceptId, lang: string): boolean {
  return packAllowed(id, lang);
}
