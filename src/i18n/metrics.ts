import { localise } from "@/content/localise";
import { langTable, pickStrings } from "./extra/registry";
// "My learning" page strings. Gujarati is a draft and needs native-speaker review.

export type MetricsStrings = {
  title: string;
  intro: string;
  lessons: string;
  lessonsOf: (done: number, total: number) => string;
  teachBack: string;
  teachBackHint: string;
  recall: string;
  recallHint: string;
  day: (n: number) => string;
  safety: string;
  safetyHint: string;
  notYet: string;
  privacy: string;
  link: string;
};

const gu: MetricsStrings = {
  title: "મારું શીખવું",
  intro: "તમે શું શીખ્યા અને શું યાદ રહ્યું, એની ઝલક.",
  lessons: "પૂરા થયેલા પાઠ",
  lessonsOf: (done, total) => `${total}માંથી ${done}`,
  teachBack: "તમારા શબ્દોમાં સમજાવ્યું",
  teachBackHint: "કેટલી વાર તમે પાઠ પોતાના શબ્દોમાં બરાબર સમજાવ્યો",
  recall: "યાદ રહ્યું",
  recallHint: "થોડા દિવસ પછી પૂછેલા પ્રશ્નોના સાચા જવાબ",
  day: (n) => `${n} દિવસ પછી`,
  safety: "સલામતી તપાસ",
  safetyHint: "તમે કેટલી વાર કોઈ ફોન કે સંદેશો તપાસ્યો",
  notYet: "હજી નથી",
  privacy: "આ આંકડા ફક્ત આ ફોનમાં છે. કોઈને મોકલાતા નથી. સેટિંગ્સમાંથી બધું ભૂંસી શકો છો.",
  link: "મારું શીખવું",
};

const en: MetricsStrings = {
  title: "My learning",
  intro: "A look at what you have learned and what you remembered.",
  lessons: "Lessons completed",
  lessonsOf: (done, total) => `${done} of ${total}`,
  teachBack: "Explained in your own words",
  teachBackHint: "How often you explained a lesson correctly in your own words",
  recall: "Remembered later",
  recallHint: "Right answers when Samjho asked again a few days later",
  day: (n) => `After ${n} days`,
  safety: "Safety checks",
  safetyHint: "How many times you checked a call or message",
  notYet: "Not yet",
  privacy: "These numbers stay on this phone only. They are never sent anywhere. You can delete everything in Settings.",
  link: "My learning",
};

/** Raw Gujarati draft, for the reviewer sheet. */
export const METRICS_GU_DRAFT = gu;
export const METRICS_STRINGS = langTable("metrics", localise("metrics", gu, en), en);
export const getMetricsStrings = (lang: string): MetricsStrings => pickStrings("metrics", lang, METRICS_STRINGS.gu, en);
