import { expect, it } from "vitest";
import { CONVERSATION_STRINGS } from "@/i18n/conversation";
import { askOnceMore, initialContext, respond } from "./conversation";

it.each(["en", "gu"] as const)("%s: a missing AI answer is not called 'I don't know'", (lang) => {
  const s = CONVERSATION_STRINGS[lang];
  const r = respond(initialContext(lang), { text: lang === "en" ? "how do I log in to my bank account" : "બેંકમાં લૉગિન કેવી રીતે કરું" }, { dueIds: [] });
  expect(r.openQuestion).toBe(true);
  const told = askOnceMore(r, lang);
  expect(told.turns.map((t) => t.text)).not.toContain(s.sideUnknown);
  expect(told.turns.map((t) => t.text)).toContain(s.sideMissed);
});
