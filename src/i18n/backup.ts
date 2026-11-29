import { withReviewed } from "@/content/reviewOverrides";
// Strings for progress backup and the family summary link. Gujarati is a draft.

export type BackupStrings = {
  title: string;
  intro: string;
  export: string;
  import: string;
  exported: string;
  invalid: string;
  confirmTitle: string;
  confirm: (learned: number) => string;
  replace: string;
  cancel: string;
  privacy: string;
  makeLink: string;
  linkReady: string;
  linkCopied: string;
  linkLimits: (days: number) => string;
  summaryTitle: string;
  summaryExpires: (date: string) => string;
  summaryMissing: string;
  summaryInvalid: string;
  summaryExpired: string;
  summaryAbout: string;
  openSamjho: string;
};

const gu: BackupStrings = {
  title: "પ્રગતિ સાચવો",
  intro: "નવા ફોન પર કે બ્રાઉઝર સાફ કર્યા પછી તમારી શીખવાની પ્રગતિ પાછી લાવવા માટે ફાઇલ સાચવો.",
  export: "પ્રગતિ ફાઇલ સાચવો",
  import: "ફાઇલમાંથી પાછી લાવો",
  exported: "ફાઇલ સાચવી. તેને સલામત જગ્યાએ રાખો.",
  invalid: "આ સમજોની પ્રગતિ ફાઇલ નથી.",
  confirmTitle: "પ્રગતિ બદલવી છે?",
  confirm: (n) => `આ ફાઇલમાં ${n} શીખેલા વિષયો છે. અત્યારની પ્રગતિ તેનાથી બદલાઈ જશે.`,
  replace: "હા, બદલો",
  cancel: "રદ કરો",
  privacy: "ફાઇલમાં માત્ર ભાષા અને શીખવાની પ્રગતિ છે. કોઈ રેકોર્ડિંગ, વાતચીત કે ગુપ્ત માહિતી નથી.",
  makeLink: "લિંક બનાવો",
  linkReady: "લિંક તૈયાર છે",
  linkCopied: "લિંક કૉપિ થઈ. તમે જાતે પરિવારને મોકલો.",
  linkLimits: (d) => `લિંક ${d} દિવસ પછી કામ કરતી બંધ થશે. મોકલેલી લિંક પાછી ખેંચી શકાતી નથી, પણ શેર કરવાનું બંધ કરવાથી નવી લિંક બનશે નહીં. સારાંશ લિંકમાં જ છે, સમજોના સર્વર પર કંઈ સંગ્રહાતું નથી.`,
  summaryTitle: "સમજો શીખવાનો સારાંશ",
  summaryExpires: (d) => `આ લિંક ${d} સુધી માન્ય છે.`,
  summaryMissing: "આ લિંકમાં કોઈ સારાંશ નથી.",
  summaryInvalid: "આ લિંક બરાબર નથી. મોકલનારને નવી લિંક માંગો.",
  summaryExpired: "આ લિંકની મુદત પૂરી થઈ ગઈ છે. મોકલનારને નવી લિંક માંગો.",
  summaryAbout: "આ સારાંશ મરજીથી શેર કરવામાં આવ્યો છે. તેમાં કોઈ વાતચીત, જવાબ કે રેકોર્ડિંગ નથી.",
  openSamjho: "સમજો ખોલો",
};

const en: BackupStrings = {
  title: "Save your progress",
  intro: "Save a file to bring your learning progress back on a new phone or after clearing the browser.",
  export: "Save progress file",
  import: "Restore from file",
  exported: "File saved. Keep it somewhere safe.",
  invalid: "This is not a Samjho progress file.",
  confirmTitle: "Replace your progress?",
  confirm: (n) => `This file has ${n} learned topic${n === 1 ? "" : "s"}. It will replace your current progress.`,
  replace: "Yes, replace",
  cancel: "Cancel",
  privacy: "The file holds only your language and learning progress. No recordings, conversations or secrets.",
  makeLink: "Make a link",
  linkReady: "Link ready",
  linkCopied: "Link copied. Send it to your family yourself.",
  linkLimits: (d) => `The link stops working after ${d} days. A link you have sent can't be taken back, but turning sharing off stops new links. The summary is inside the link itself; nothing is stored on Samjho's servers.`,
  summaryTitle: "Samjho learning summary",
  summaryExpires: (d) => `This link works until ${d}.`,
  summaryMissing: "This link has no summary in it.",
  summaryInvalid: "This link is not valid. Ask the sender for a new one.",
  summaryExpired: "This link has expired. Ask the sender for a new one.",
  summaryAbout: "This summary was shared by choice. It has no conversations, answers or recordings.",
  openSamjho: "Open Samjho",
};

/** Raw Gujarati draft, for the reviewer sheet. */
export const BACKUP_GU_DRAFT = gu;
const guReviewed = withReviewed("backup", gu);
export const getBackupStrings = (lang: string): BackupStrings => (lang === "en" ? en : guReviewed);
