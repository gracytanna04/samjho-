// npm run eval:notes — does the right banking note go along with a question? No AI call.
import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { BANK_NOTES, notesFor } from "@/content/bankNotes";
import { load, of, outDir, today } from "./lib";

type Question = { id: string; lang: "gu" | "hi" | "en"; source: string; text: string; accept: string[] };

const HISTORY = `# Banking notes: does the right one go along?

Samjho is not fine-tuned. It has short notes on everyday banking (\`src/content/bankNotes.ts\`), each checked against a public page, mostly the
Reserve Bank's. The note that fits a question is handed to the AI, which must build its answer on it.

The questions come from the Reserve Bank's own Gujarati, Hindi and English pages, from textbook questions on banking, and from everyday wording we wrote
ourselves (datasets/banking-questions.json). They were scored once on 24 Dec 2026, before anybody read the misses:

| Language | Right note found, first look | No note when none fits |
| --- | --- | --- |
| Gujarati | 20 / 27 | 3 / 3 |
| Hindi | 24 / 27 | 3 / 3 |
| English | 19 / 23 | 3 / 3 |

**The first look is the honest guess for new questions.** The misses were then corrected for, so the table below only shows that this holds.
When no note is found, the AI answers from memory, as it did before.

## Questions the notes were not written for

On the same day another 18 questions, written for a different change and not seen while the notes were made, were tried once. For 7 the note answered the
question, or most of it. For 7 a note came along that is only about something near it (a loan note for "stop the loan messages", an ATM note for a forgotten
PIN). For 4 no note was found. In two of those 11 cases a fitting note existed and was missed: an account for two people, and cash that did not come out. Nothing was corrected to fit these questions. Instead the AI is now
told to leave a note out when it does not answer what was asked. **How well the AI follows that has not been measured yet.**
`.split("\n");

it("banking notes", () => {
  const rows = load<Question>("datasets/banking-questions.json").map((q) => {
    const got = notesFor(q.text).map((n) => n.id);
    return { q, got, ok: q.accept.length ? got.some((id) => q.accept.includes(id)) : got.length === 0 };
  });
  const L = [...HISTORY, "## Now", "", `Made by \`npm run eval:notes\` on ${today()}. ${BANK_NOTES.length} notes, ${rows.length} questions. No AI call: this only checks that the AI is handed the right facts.`, "", "| Language | Right note found | No note when none fits |", "| --- | --- | --- |"];
  for (const [lang, name] of [["gu", "Gujarati"], ["hi", "Hindi"], ["en", "English"]] as const) {
    const has = rows.filter((r) => r.q.lang === lang && r.q.accept.length);
    const none = rows.filter((r) => r.q.lang === lang && !r.q.accept.length);
    L.push(`| ${name} | ${of(has.filter((r) => r.ok).length, has.length)} | ${of(none.filter((r) => r.ok).length, none.length)} |`);
  }
  const wrong = rows.filter((r) => !r.ok);
  L.push("", "## Missed", "", ...(wrong.length ? wrong.map((r) => `- “${r.q.text}” → ${r.got.join(", ") || "no note"} (wanted ${r.q.accept.join(" or ") || "none"})`) : ["None."]), "");
  writeFileSync(`${outDir}/BANKING_NOTES_TEST.md`, L.join("\n"));
});
