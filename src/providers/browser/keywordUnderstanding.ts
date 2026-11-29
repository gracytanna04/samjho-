import type { LanguageCode } from "@/i18n/languages";
import { detectConcept } from "@/lib/intent";
import type { Intent, LanguageUnderstandingProvider } from "../types";

/** Deterministic, keyword-based understanding. Runs fully in the browser. */
export class KeywordUnderstanding implements LanguageUnderstandingProvider {
  readonly name = "keyword-rules";
  readonly isDemo = false;

  async detectIntent(text: string, _language: LanguageCode): Promise<Intent> {
    void _language;
    return detectConcept(text);
  }
}
