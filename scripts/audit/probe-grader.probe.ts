// Prints the teach-back grade for every audit Task 4 acceptance answer (before/after report).
import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { gradeAnswer } from "@/engine/grader";
import { getPack } from "@/content/packs";
import type { ConceptId } from "@/content/concepts";

const CASES: [string, ConceptId, "en" | "gu"][] = [
  ["I don't share it with strangers, only bank staff who call me", "otp", "en"],
  ["It confirms my payment. I never thought about it, I share it when the bank asks.", "otp", "en"],
  ["I would never refuse to share it with the bank, it confirms payment", "otp", "en"],
  ["payment, never share, but give to my son", "otp", "en"],
  ["Bank people can have it, nobody else", "otp", "en"],
  ["Never share. Payment. Login. Confirm. One time.", "otp", "en"],
  ["It's a password that comes on SMS. Hide it from everyone including the bank", "otp", "en"],
  ["Code for login, I keep it to myself", "otp", "en"],
  ["It's for payments. I'd never say it out loud to a caller.", "otp", "en"],
  ["If the bank manager calls I give it to him", "otp", "en"],
  ["PIN is needed to send money and also to receive money", "upi-pin", "en"],
  ["You type the PIN when you pay someone. If money is coming to you, no PIN.", "upi-pin", "en"],
  ["બેંક માંગે તો જ આપવો, બીજા કોઈને ક્યારેય નહીં", "otp", "gu"],
  ["પેમેન્ટની ખાતરી માટે છે, દીકરાને આપી દઉં", "otp", "gu"],
];
it("prints", () => {
  const lines = CASES.map(([text, id, lang]) => {
    const tb = getPack(id, lang).teachBack;
    const g = gradeAnswer(text, tb.rubric, tb.misconceptions, { conceptId: id, lang });
    return `${id}/${lang}: ${text} | ${g.verdict}${g.unsafe ? " + unsafe" : ""}${g.needsFollowUp ? " + follow-up" : ""} | misconceptions: ${g.misconceptions.map((m) => m.id).join(",")}`;
  });
  writeFileSync(process.env.PROBE_OUT ?? "probe-grader.txt", lines.join("\n") + "\n");
});
