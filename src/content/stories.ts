// "Scam of the week": a small, curated, STATIC pack of seasonal stories.
// No live news scraping. Each story = 1 short story, 1 yes/no question, 1 safe action,
// with public sources. Same review workflow as lessons (reviewStatus).
//
// NOTE: Gujarati is a DRAFT and must be reviewed by a fluent native speaker.
// The stories are illustrative examples, not real people or real cases.

import type { LanguageCode } from "@/i18n/languages";
import { itemTextTable, requestPart } from "@/i18n/extra/registry";
import { withReviewed } from "./reviewOverrides";
import { GU_CLEARANCE, gateMode } from "./contentGate";
import type { ReviewStatus } from "./schema";
import type { SourceId } from "./sources";

export type StoryLang = "gu" | "en";

export type StoryText = {
  title: string;
  /** 3–5 short sentences; read aloud in under a minute. */
  story: string;
  /** A yes/no question about what the person in the story should do. */
  question: string;
  /** Shown and spoken after a right answer. Praise effort, never blame. */
  rightFeedback: string;
  /** Shown after a wrong answer: kind, no blame ("Many careful people…"). */
  wrongFeedback: string;
  /** The one safe action to remember. */
  safeAction: string;
};

export type Story = {
  id: string;
  /** Months (1–12) when the story is in season. Empty = any time of year. */
  months: number[];
  /** The safe answer to the question. */
  answer: "yes" | "no";
  sources: SourceId[];
  reviewStatus: ReviewStatus;
  text: Record<LanguageCode, StoryText>;
};
type StorySource = Omit<Story, "text"> & { text: Record<StoryLang, StoryText> };

/** Raw drafts (the reviewer sheet reads these). Use STORIES, which applies approved text. */
export const STORIES_DRAFT: StorySource[] = [
  {
    id: "diwali-offer",
    months: [10, 11],
    answer: "no",
    sources: ["rbi_kehta_hai", "cybercrime"],
    reviewStatus: "draft",
    text: {
      gu: {
        title: "દિવાળીની 'મફત ભેટ'",
        story:
          "દિવાળી પહેલાં મીનાબેનને WhatsApp પર સંદેશો આવ્યો: 'દિવાળી ભેટ! ₹5,000નું ઇનામ મેળવવા આ લિંક ખોલો.' લિંક ખોલતાં જ બેંકની વિગતો અને OTP માંગ્યા. સંદેશો એક ઓળખીતા ગ્રુપમાંથી આવ્યો હતો, એટલે સાચો લાગ્યો.",
        question: "શું મીનાબેને લિંકમાં OTP નાખવો જોઈએ?",
        rightFeedback: "બહુ સરસ! સાચી વાત. મફત ભેટ માટે ક્યારેય OTP કે બેંક વિગત આપવી પડતી નથી.",
        wrongFeedback: "ઘણા સમજદાર લોકોને પણ આવા સંદેશા આવે છે. યાદ રાખો: ભેટ માટે OTP માંગે, તો તે છેતરપિંડી છે.",
        safeAction: "ઇનામ કે ભેટની લિંક ન ખોલો. OTP કોઈને ન આપો. સંદેશો ડિલીટ કરો.",
      },
      en: {
        title: "The Diwali 'free gift'",
        story:
          "Before Diwali, Meenaben got a WhatsApp message: 'Diwali gift! Open this link to claim ₹5,000.' The link asked for her bank details and OTP. It came from a group she knew, so it looked real.",
        question: "Should Meenaben type her OTP into the link?",
        rightFeedback: "Well done! You're right. A real gift never needs your OTP or bank details.",
        wrongFeedback: "Many careful people get messages like this. Remember: if a gift asks for an OTP, it is a fraud.",
        safeAction: "Don't open prize or gift links. Never share your OTP. Delete the message.",
      },
    },
  },
  {
    id: "navratri-tickets",
    months: [9, 10],
    answer: "no",
    sources: ["npci", "cybercrime"],
    reviewStatus: "draft",
    text: {
      gu: {
        title: "નવરાત્રિના ગરબા પાસ",
        story:
          "રમેશભાઈ પૌત્રી માટે ગરબાના પાસ શોધતા હતા. એક માણસે ફોન કરીને કહ્યું: 'પાસ સસ્તામાં આપું. પૈસા લેવા માટે તમારા UPIમાં વિનંતી મોકલું છું, PIN નાખો એટલે પૈસા આવશે.'",
        question: "શું પૈસા મેળવવા માટે રમેશભાઈએ UPI PIN નાખવો જોઈએ?",
        rightFeedback: "બહુ સરસ! પૈસા મેળવવા માટે ક્યારેય PIN નાખવો પડતો નથી.",
        wrongFeedback: "આ ભૂલ ઘણા લોકો કરે છે, ચિંતા ન કરો. PIN નાખો એટલે પૈસા જાય છે, આવતા નથી.",
        safeAction: "પૈસા મેળવવા PIN ક્યારેય નહીં. પાસ ફક્ત સત્તાવાર જગ્યાએથી ખરીદો.",
      },
      en: {
        title: "Navratri garba passes",
        story:
          "Rameshbhai was looking for garba passes for his granddaughter. A man called and said: 'I'll sell them cheap. I'm sending a request to your UPI so you can receive a refund; just enter your PIN.'",
        question: "Should Rameshbhai enter his UPI PIN to receive money?",
        rightFeedback: "Well done! You never need a PIN to receive money.",
        wrongFeedback: "Many people make this mistake, don't worry. Entering a PIN sends money; it never brings money in.",
        safeAction: "Never enter a PIN to receive money. Buy passes only from the official seller.",
      },
    },
  },
  {
    id: "tax-refund-sms",
    months: [7, 8, 9],
    answer: "no",
    sources: ["cybercrime", "rbi_kehta_hai"],
    reviewStatus: "draft",
    text: {
      gu: {
        title: "ટેક્સ રિફંડનો SMS",
        story:
          "હસમુખભાઈને SMS આવ્યો: 'તમારું ₹12,450 ઇન્કમ ટેક્સ રિફંડ તૈયાર છે. આજે જ આ લિંક પર બેંક વિગત અપડેટ કરો.' લિંક સરકારી જેવી દેખાતી હતી, પણ નામમાં નાનો ફેરફાર હતો.",
        question: "શું હસમુખભાઈએ SMSની લિંક પર બેંક વિગતો ભરવી જોઈએ?",
        rightFeedback: "બહુ સરસ! રિફંડ જાતે બેંકમાં આવે છે. SMSની લિંક પર વિગતો ભરવાની જરૂર નથી.",
        wrongFeedback: "આવા SMS બહુ સાચા લાગે છે, ઘણા લોકો ભરમાઈ જાય છે. સરકારી વેબસાઇટ જાતે ટાઇપ કરીને જ ખોલો.",
        safeAction: "SMSની લિંક ન ખોલો. રિફંડ તપાસવા સત્તાવાર વેબસાઇટ જાતે ખોલો.",
      },
      en: {
        title: "The tax refund SMS",
        story:
          "Hasmukhbhai got an SMS: 'Your income tax refund of ₹12,450 is ready. Update your bank details at this link today.' The link looked official, but the name was slightly different.",
        question: "Should Hasmukhbhai fill in his bank details at the SMS link?",
        rightFeedback: "Well done! Refunds come to your bank by themselves. No SMS link is needed.",
        wrongFeedback: "These messages look very real, and many people believe them. Always type the official website yourself.",
        safeAction: "Don't open SMS links. To check a refund, open the official website yourself.",
      },
    },
  },
  {
    id: "electricity-cutoff",
    months: [],
    answer: "yes",
    sources: ["cybercrime", "rbi_kehta_hai"],
    reviewStatus: "draft",
    text: {
      gu: {
        title: "આજે રાત્રે વીજળી કપાશે?",
        story:
          "કાંતાબેનને સંદેશો આવ્યો: 'તમારું વીજળી બિલ બાકી છે. આજે રાત્રે 9 વાગે કનેક્શન કપાશે. તરત આ નંબર પર ફોન કરો.' બિલ તો તેમણે ગયા અઠવાડિયે ભરી દીધું હતું.",
        question: "શું કાંતાબેને પોતાના જૂના બિલ પર છાપેલા સત્તાવાર નંબર પર જાતે ફોન કરીને તપાસવું જોઈએ?",
        rightFeedback: "બહુ સરસ! સંદેશાના નંબર પર નહીં, બિલ પર છાપેલા સત્તાવાર નંબર પર જાતે ફોન કરો.",
        wrongFeedback: "ઉતાવળ કરાવે એવા સંદેશામાં ગભરાઈ જવું સ્વાભાવિક છે. સૌથી સલામત: બિલ પર છાપેલો નંબર જાતે ડાયલ કરો.",
        safeAction: "સંદેશાના નંબર પર ફોન ન કરો. બિલ પર છાપેલો સત્તાવાર નંબર જાતે ડાયલ કરો.",
      },
      en: {
        title: "Power cut tonight?",
        story:
          "Kantaben got a message: 'Your electricity bill is unpaid. Your connection will be cut at 9 pm tonight. Call this number now.' She had paid the bill last week.",
        question: "Should Kantaben check by calling the official number printed on her old bill herself?",
        rightFeedback: "Well done! Not the number in the message: call the official number printed on your bill yourself.",
        wrongFeedback: "It's natural to panic when a message rushes you. The safest step: dial the number printed on your bill yourself.",
        safeAction: "Don't call the number in the message. Dial the official number on your bill yourself.",
      },
    },
  },
  {
    id: "parcel-customs",
    months: [],
    answer: "no",
    sources: ["cybercrime", "helpline_1930"],
    reviewStatus: "draft",
    text: {
      gu: {
        title: "પાર્સલમાં 'ગેરકાયદે વસ્તુ'",
        story:
          "એક માણસે પોતાને પોલીસ અધિકારી કહીને વીડિયો કૉલ કર્યો: 'તમારા નામે પાર્સલમાં ગેરકાયદે વસ્તુ મળી છે. તપાસ પૂરી થાય ત્યાં સુધી પૈસા આ ખાતામાં જમા કરાવો, નહીં તો ધરપકડ થશે.'",
        question: "શું તપાસ માટે આ ખાતામાં પૈસા મોકલવા જોઈએ?",
        rightFeedback: "બહુ સરસ! સાચી પોલીસ ક્યારેય વીડિયો કૉલ પર પૈસા માંગતી નથી.",
        wrongFeedback: "ડર લાગે એવો કૉલ હોય ત્યારે કોઈ પણ ગભરાઈ જાય. યાદ રાખો: 'ડિજિટલ ધરપકડ' જેવું કંઈ હોતું નથી. ફોન મૂકી દો.",
        safeAction: "ફોન મૂકી દો. પૈસા ન મોકલો. 1930 પર ફોન કરો.",
      },
      en: {
        title: "The 'illegal parcel'",
        story:
          "A man on a video call said he was a police officer: 'A parcel in your name had illegal items. Deposit money in this account until the inquiry ends, or you will be arrested.'",
        question: "Should she send money to this account for the inquiry?",
        rightFeedback: "Well done! Real police never ask for money on a video call.",
        wrongFeedback: "Anyone would be scared by a call like this. Remember: there is no such thing as a 'digital arrest'. Hang up.",
        safeAction: "Hang up. Don't send money. Call 1930.",
      },
    },
  },
];

// Strict build: a story shows in Gujarati only once every story line is approved; otherwise English.
export const STORIES: Story[] = STORIES_DRAFT.map((st) => ({
  ...st,
  text: itemTextTable(
    { en: st.text.en, gu: gateMode() === "strict" && GU_CLEARANCE.files?.stories !== true ? st.text.en : withReviewed(`stories.${st.id}`, st.text.gu) },
    (b, code) => {
      const s = b.stories?.[st.id];
      if (!s) requestPart(code, `story:${st.id}`);
      return s;
    },
  ),
}));

/** ISO-like week number, used to rotate the story once a week. */
export function weekNumber(d: Date): number {
  const start = new Date(d.getFullYear(), 0, 1);
  return Math.floor((d.getTime() - start.getTime()) / (7 * 24 * 60 * 60 * 1000));
}

/**
 * This week's story: in-season stories first (seasonal ones before all-year ones),
 * rotating weekly, skipping ones already finished. Returns null only if every story is done.
 */
export function storyOfTheWeek(now: Date, done: string[] = []): Story | null {
  const month = now.getMonth() + 1;
  const seasonal = STORIES.filter((s) => s.months.includes(month));
  const anyTime = STORIES.filter((s) => s.months.length === 0);
  const pool = [...seasonal, ...anyTime].filter((s) => !done.includes(s.id));
  if (pool.length === 0) return null;
  // Seasonal first: rotate within the seasonal group when it still has items.
  const seasonalLeft = pool.filter((s) => s.months.length > 0);
  const group = seasonalLeft.length ? seasonalLeft : pool;
  return group[weekNumber(now) % group.length];
}

export function getStory(id: string): Story | undefined {
  return STORIES.find((s) => s.id === id);
}

/** Yes/no from a spoken or typed answer (Gujarati, romanised, English). */
export function parseYesNo(input: string): "yes" | "no" | null {
  const t = ` ${input.toLowerCase().normalize("NFC").replace(/[.,!?।]/g, " ")} `;
  const no = [" ના ", " નહીં ", " નહિ ", " નથી ", " no ", " nahi ", " nahin ", " na ", " nako ", " don't ", " dont ", " never ", " not ", " shouldn't "];
  const yes = [" હા ", " હાં ", " જી ", " yes ", " haa ", " ha ", " haan ", " yeah ", " sure "];
  const hasNo = no.some((w) => t.includes(w));
  const hasYes = yes.some((w) => t.includes(w));
  if (hasNo && !hasYes) return "no";
  if (hasYes && !hasNo) return "yes";
  return null;
}
