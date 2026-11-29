// Builds the optional, user-shared learning summary for a family member.
// It ONLY contains concept titles, counts and dates. Never transcripts,
// answers, misconceptions, recordings or conversations.

export type ReportInput = {
  learned: { id: string; title: string; learnedAt: string; nextReviewAt: string }[];
  dueCount: number;
};

export type ReportLanguage = "gu" | "en";

const TEXT = {
  en: {
    heading: "Samjho learning summary",
    date: "Date",
    learned: "Concepts learned",
    none: "No concepts learned yet.",
    due: "Due for revision now",
    next: "Next revision",
    milestones: "Milestones",
    first: "Completed first lesson",
    three: "Learned 3 concepts",
    all: "Learned all 5 starting concepts",
    privacy: "This summary contains no conversations, answers or recordings. It was shared by choice.",
  },
  gu: {
    heading: "સમજો શીખવાનો સારાંશ",
    date: "તારીખ",
    learned: "શીખેલા વિષયો",
    none: "હજી કોઈ વિષય શીખ્યા નથી.",
    due: "હમણાં યાદ કરવાના",
    next: "આગલી પુનરાવર્તન તારીખ",
    milestones: "સિદ્ધિઓ",
    first: "પહેલો પાઠ પૂરો કર્યો",
    three: "3 વિષયો શીખ્યા",
    all: "શરૂઆતના બધા 5 વિષયો શીખ્યા",
    privacy: "આ સારાંશમાં કોઈ વાતચીત, જવાબ કે રેકોર્ડિંગ નથી. તે મરજીથી શેર કરવામાં આવ્યો છે.",
  },
} as const;

function formatDate(iso: string, lang: ReportLanguage): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(lang === "gu" ? "gu-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric" });
}

export function buildFamilyReport(input: ReportInput, lang: ReportLanguage, now: Date): string {
  const t = TEXT[lang];
  const lines: string[] = [t.heading, `${t.date}: ${formatDate(now.toISOString(), lang)}`, ""];

  lines.push(`${t.learned}: ${input.learned.length}`);
  if (input.learned.length === 0) lines.push(`- ${t.none}`);
  for (const c of input.learned) lines.push(`- ${c.title}`);
  lines.push("");

  lines.push(`${t.due}: ${Math.max(0, input.dueCount)}`);
  const upcoming = input.learned
    .map((c) => c.nextReviewAt)
    .filter((d) => !Number.isNaN(Date.parse(d)) && Date.parse(d) > now.getTime())
    .sort();
  if (upcoming.length) lines.push(`${t.next}: ${formatDate(upcoming[0], lang)}`);

  const milestones: string[] = [];
  if (input.learned.length >= 1) milestones.push(t.first);
  if (input.learned.length >= 3) milestones.push(t.three);
  if (input.learned.length >= 5) milestones.push(t.all);
  if (milestones.length) {
    lines.push("", `${t.milestones}:`);
    for (const m of milestones) lines.push(`- ${m}`);
  }

  lines.push("", t.privacy);
  return lines.join("\n");
}
