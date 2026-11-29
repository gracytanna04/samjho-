// What the person typed or said in an extra language (Hindi, Tamil, …) is turned
// into English before Samjho's rules look at it: the grader and the safety check
// are written and tested in English (and Gujarati), so they decide, never a
// translation guess. Gujarati and English go straight through.
// If translation fails, the original text is used: the safety check then finds no
// known sign and says "not sure, treat it as risky", which is the safe side.
import { isExtraLang } from "@/i18n/extra/registry";
import { redactSecrets } from "@/lib/redact";

export async function toEngineText(text: string, lang: string, fetchImpl: typeof fetch = fetch): Promise<string> {
  if (!isExtraLang(lang) || !text.trim()) return text;
  const { text: safe } = redactSecrets(text); // secrets never leave the phone
  try {
    const res = await fetchImpl("/api/translate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: safe, from: lang }),
    });
    if (!res.ok) return safe;
    const data = (await res.json()) as { text?: unknown };
    return typeof data.text === "string" && data.text.trim() ? data.text : safe;
  } catch {
    return safe;
  }
}
