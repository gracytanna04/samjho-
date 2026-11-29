import { localise } from "@/content/localise";
import { pickStrings } from "./extra/registry";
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
  phraseTitle: string;
  phraseIntro: string;
  phraseSpoken: string;
  phraseMake: string;
  phraseWordsTitle: string;
  phraseWriteDown: string;
  phraseCopy: string;
  phraseCopied: string;
  phraseShare: string;
  phraseRestoreTitle: string;
  phrasePaste: string;
  phraseEnter: string;
  phraseRestore: string;
  phraseBad: string;
  phraseBadText: string;
  phraseWorking: string;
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
  phraseTitle: "6 શબ્દોથી પ્રગતિ સાચવો",
  phraseIntro: "પ્રગતિનું એક લખાણ બને છે, જે 6 શબ્દો વગર કોઈ વાંચી ન શકે. લખાણ WhatsApp પર પરિવારને મોકલો અને 6 શબ્દો કાગળ પર લખી રાખો.",
  phraseSpoken: "આમાં કોઈ ગુપ્ત માહિતી નથી: ફક્ત તમે કયા પાઠ શીખ્યા તે.",
  phraseMake: "6 શબ્દો બનાવો",
  phraseWordsTitle: "તમારા 6 શબ્દો (કાગળ પર લખી લો)",
  phraseWriteDown: "આ શબ્દો સમજો ક્યાંય સાચવતું નથી. ખોવાય તો લખાણ ખુલશે નહીં.",
  phraseCopy: "લખાણ કૉપી કરો",
  phraseCopied: "લખાણ કૉપી થયું. હવે WhatsApp પર મોકલો.",
  phraseShare: "WhatsApp પર મોકલો",
  phraseRestoreTitle: "નવા ફોન પર પાછી લાવો",
  phrasePaste: "WhatsApp પરનું લખાણ અહીં પેસ્ટ કરો",
  phraseEnter: "6 શબ્દો લખો",
  phraseRestore: "પાછી લાવો",
  phraseBad: "શબ્દો મેળ ખાતા નથી. ફરી ધીમેથી લખો.",
  phraseBadText: "આ સમજોનું લખાણ નથી લાગતું. આખું લખાણ પેસ્ટ કરો.",
  phraseWorking: "થોડી સેકન્ડ…",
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
  phraseTitle: "Save progress with 6 words",
  phraseIntro: "Samjho makes a piece of text that nobody can read without your 6 words. Send the text to family on WhatsApp and write the 6 words on paper.",
  phraseSpoken: "There are no secrets inside: only which lessons you learned.",
  phraseMake: "Make my 6 words",
  phraseWordsTitle: "Your 6 words (write them on paper)",
  phraseWriteDown: "Samjho does not keep these words anywhere. Without them the text cannot be opened.",
  phraseCopy: "Copy the text",
  phraseCopied: "Text copied. Now send it on WhatsApp.",
  phraseShare: "Send on WhatsApp",
  phraseRestoreTitle: "Restore on a new phone",
  phrasePaste: "Paste the text from WhatsApp here",
  phraseEnter: "Type the 6 words",
  phraseRestore: "Restore",
  phraseBad: "The words don't match. Please type them again slowly.",
  phraseBadText: "This doesn't look like Samjho text. Paste the whole text.",
  phraseWorking: "A few seconds…",
};

/** Raw Gujarati draft, for the reviewer sheet. */
export const BACKUP_GU_DRAFT = gu;
const guReviewed = localise("backup", gu, en);
export const getBackupStrings = (lang: string): BackupStrings => pickStrings("backup", lang, guReviewed, en);
