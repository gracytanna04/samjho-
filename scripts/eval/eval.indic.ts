// npm run eval:indic — Gujarati and Hindi messages made by other people. Rules only, no AI call.
import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { decideHybrid } from "@/engine/hybrid";
import { load, of, outDir, today } from "./lib";

type Message = { id: string; set: "suite" | "audited"; lang: "gu" | "hi"; label: "scam" | "safe"; text: string };

// What was measured on 24 Dec 2026 and cannot be measured again: the first look at messages the rules had never seen.
const HISTORY = `# Gujarati and Hindi messages

**All of these messages are synthetic.** They were written by programs and by other people, not received on real phones, and no fluent
Gujarati speaker has checked our rules yet. So this shows whether the rules understand the two languages, not how often Samjho is right for real people.

Samjho was not fine-tuned on them. The rules in \`src/engine/indicMessages.ts\` were written by reading the big set only.

"Warned" means a red or amber answer. A scam that is not warned about gets "I am not sure", unless it is counted as "called normal".

## Before the new rules, and the first look at each unseen set

| Messages | Scams warned about, before | First look | Genuine messages warned about, before | First look |
| --- | --- | --- | --- | --- |
| Gujarati, big set (the rules were written from it) | 491 / 500 | not unseen | 95 / 500 | not unseen |
| Hindi, big set (the rules were written from it) | 299 / 500 | not unseen | 17 / 500 | not unseen |
| Gujarati, test suite | 40 / 50 | 42 / 50 | 2 / 50 | 2 / 50 |
| Hindi, test suite | 17 / 50 | 28 / 50 | 0 / 50 | 0 / 50 |
| Hindi, audited set (looked at after the suite had been corrected for) | 63 / 87 | 69 / 87 | 18 / 80 | 19 / 80 |

**The first-look columns are the honest guess for new messages.** At the first look one Gujarati scam in the suite and one Hindi scam in the
audited set were called normal. Then every miss was read and corrected for, so the table below only shows that those corrections hold.
On the big sets the corrected rules warn about 500 of 500 scams and no genuine message in either language.

The suite and the audited set are in \`datasets/indic-messages.json\`, with their licences. The big set (1,000 messages in each language) is not in this project:
huggingface.co/datasets/anmolshrivastav/scam_ham_india_14_languages.
`.split("\n");

it("Gujarati and Hindi messages", () => {
  // Hindi messages are checked with the screen in English: the rules read the message, not the setting.
  const rows = load<Message>("datasets/indic-messages.json").map((m) => ({ m, verdict: decideHybrid({ text: m.text, lang: m.lang === "gu" ? "gu" : "en" }).verdict as string }));
  const warned = (v: string) => /^(?:stop|caution)$/i.test(v);
  const L = [...HISTORY, "## Now", "", `Made by \`npm run eval:indic\` on ${today()}. Rules only, no AI.`, "", "| Messages | Scams warned about | Scams called normal | Genuine messages warned about |", "| --- | --- | --- | --- |"];
  for (const [set, lang, name] of [["suite", "gu", "Gujarati, test suite"], ["suite", "hi", "Hindi, test suite"], ["audited", "hi", "Hindi, audited set"]] as const) {
    const of_ = (label: string) => rows.filter((r) => r.m.set === set && r.m.lang === lang && r.m.label === label);
    const scams = of_("scam"), safe = of_("safe");
    L.push(`| ${name} | ${of(scams.filter((r) => warned(r.verdict)).length, scams.length)} | ${scams.filter((r) => /normal|safe/i.test(r.verdict)).length} | ${of(safe.filter((r) => warned(r.verdict)).length, safe.length)} |`);
  }
  writeFileSync(`${outDir}/INDIC_MESSAGES_TEST.md`, L.join("\n") + "\n");
});
