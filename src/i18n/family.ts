// Strings for Family Voice and the Family Learning Report.
// NOTE: Gujarati is a first draft and needs native-speaker review.

import type { LanguageCode } from "./languages";
import { langTable } from "./extra/registry";
import { localise } from "@/content/localise";

export type FamilyStrings = {
  voiceTitle: string;
  voiceIntro: string;
  realLabel: string;
  rules: string[];
  recordedByLabel: string;
  recordedByPlaceholder: string;
  consentLabel: string;
  startRecording: string;
  stopRecording: string;
  recordingNow: string;
  maxLength: string;
  preview: string;
  save: string;
  discard: string;
  saved: string;
  recordedBy: string;
  recordedOn: string;
  play: string;
  stop: string;
  replace: string;
  delete: string;
  deleteConfirm: string;
  deleteYes: string;
  cancel: string;
  deleted: string;
  keepLabel: string;
  keepHint: string;
  keepOffConfirm: string;
  needName: string;
  needConsent: string;
  saveFailed: string;
  noRecording: string;
  reportTitle: string;
  reportIntro: string;
  reportPoints: string[];
  reportEnable: string;
  reportConsent: string;
  reportEnabledNote: string;
  copy: string;
  copied: string;
  share: string;
  stopSharing: string;
  revoked: string;
};

const en: FamilyStrings = {
  voiceTitle: "Family Voice",
  voiceIntro: "A family member can record a short, encouraging message in their own voice. You can listen to it whenever you like.",
  realLabel: "Real recording, saved only on this device. Not AI.",
  rules: [
    "Genuine recordings only. No AI voice cloning or imitation.",
    "The person recording must give consent.",
    "You decide whether to keep it. Play, replace or delete it at any time.",
  ],
  recordedByLabel: "Who is recording? (name or relation)",
  recordedByPlaceholder: "e.g. Daughter Priya",
  consentLabel: "I am recording my own voice and I agree that it is saved on this device.",
  startRecording: "Start recording",
  stopRecording: "Stop recording",
  recordingNow: "Recording",
  maxLength: "Up to 60 seconds",
  preview: "Listen before saving",
  save: "Save message",
  discard: "Record again",
  saved: "Message saved on this device.",
  recordedBy: "Recorded by",
  recordedOn: "Recorded on",
  play: "Play message",
  stop: "Stop",
  replace: "Replace",
  delete: "Delete",
  deleteConfirm: "Delete this family message from this device?",
  deleteYes: "Yes, delete",
  cancel: "Cancel",
  deleted: "The message was deleted.",
  keepLabel: "Keep this recording",
  keepHint: "If you turn this off, the recording is deleted.",
  keepOffConfirm: "Turning this off will delete the recording now. Continue?",
  needName: "Please enter who is recording.",
  needConsent: "Please tick the consent box first.",
  saveFailed: "Couldn't save the recording on this device.",
  noRecording: "No family message yet.",
  reportTitle: "Family Learning Report",
  reportIntro: "You can choose to share a simple summary of your learning with a family member.",
  reportPoints: [
    "Off unless you turn it on.",
    "Nothing is ever sent automatically. You press Copy or Share yourself.",
    "No hidden monitoring. No conversations, answers or recordings are included.",
    "You can stop sharing at any time.",
  ],
  reportEnable: "Turn on learning report",
  reportConsent: "I choose to share my learning summary with my family.",
  reportEnabledNote: "Your summary is ready. It is only shared when you press a button below.",
  copy: "Copy report",
  copied: "Copied.",
  share: "Share",
  stopSharing: "Stop sharing",
  revoked: "Sharing is turned off.",
};

const gu: FamilyStrings = {
  voiceTitle: "પરિવારનો અવાજ",
  voiceIntro: "પરિવારનું કોઈ સભ્ય પોતાના અવાજમાં ટૂંકો પ્રોત્સાહક સંદેશ રેકોર્ડ કરી શકે છે. તમે ગમે ત્યારે તે સાંભળી શકો છો.",
  realLabel: "સાચું રેકોર્ડિંગ, ફક્ત આ ઉપકરણ પર સચવાય છે. AI નથી.",
  rules: [
    "ફક્ત સાચું રેકોર્ડિંગ. AI અવાજની નકલ ક્યારેય નહીં.",
    "રેકોર્ડ કરનારની પરવાનગી જરૂરી.",
    "રાખવું કે નહીં તે તમે નક્કી કરો. ગમે ત્યારે સાંભળો, બદલો કે કાઢી નાખો.",
  ],
  recordedByLabel: "કોણ રેકોર્ડ કરે છે? (નામ કે સંબંધ)",
  recordedByPlaceholder: "દા.ત. દીકરી પ્રિયા",
  consentLabel: "હું મારો પોતાનો અવાજ રેકોર્ડ કરું છું અને તે આ ઉપકરણ પર સચવાય તે માટે સંમત છું.",
  startRecording: "રેકોર્ડિંગ શરૂ કરો",
  stopRecording: "રેકોર્ડિંગ બંધ કરો",
  recordingNow: "રેકોર્ડ થઈ રહ્યું છે",
  maxLength: "વધુમાં વધુ 60 સેકન્ડ",
  preview: "સાચવતાં પહેલાં સાંભળો",
  save: "સંદેશ સાચવો",
  discard: "ફરી રેકોર્ડ કરો",
  saved: "સંદેશ આ ઉપકરણ પર સાચવ્યો.",
  recordedBy: "રેકોર્ડ કરનાર",
  recordedOn: "તારીખ",
  play: "સંદેશ સાંભળો",
  stop: "બંધ કરો",
  replace: "બદલો",
  delete: "કાઢી નાખો",
  deleteConfirm: "આ ઉપકરણ પરથી પરિવારનો સંદેશ કાઢી નાખવો છે?",
  deleteYes: "હા, કાઢી નાખો",
  cancel: "રદ કરો",
  deleted: "સંદેશ કાઢી નાખ્યો.",
  keepLabel: "આ રેકોર્ડિંગ રાખો",
  keepHint: "આ બંધ કરશો તો રેકોર્ડિંગ કાઢી નખાશે.",
  keepOffConfirm: "આ બંધ કરવાથી રેકોર્ડિંગ હમણાં જ કાઢી નખાશે. આગળ વધવું છે?",
  needName: "કૃપા કરીને કોણ રેકોર્ડ કરે છે તે લખો.",
  needConsent: "કૃપા કરીને પહેલાં સંમતિના ખાનામાં ટિક કરો.",
  saveFailed: "આ ઉપકરણ પર રેકોર્ડિંગ સાચવી શકાયું નહીં.",
  noRecording: "હજી પરિવારનો કોઈ સંદેશ નથી.",
  reportTitle: "પરિવાર માટે શીખવાનો અહેવાલ",
  reportIntro: "તમે ઇચ્છો તો તમારા શીખવાનો સાદો સારાંશ પરિવારના સભ્ય સાથે શેર કરી શકો છો.",
  reportPoints: [
    "તમે ચાલુ ન કરો ત્યાં સુધી બંધ રહે છે.",
    "કંઈ પણ આપમેળે મોકલાતું નથી. Copy કે Share તમે પોતે દબાવો છો.",
    "કોઈ છૂપી દેખરેખ નથી. વાતચીત, જવાબો કે રેકોર્ડિંગ સામેલ નથી.",
    "તમે ગમે ત્યારે શેર કરવાનું બંધ કરી શકો છો.",
  ],
  reportEnable: "શીખવાનો અહેવાલ ચાલુ કરો",
  reportConsent: "હું મારા શીખવાનો સારાંશ પરિવાર સાથે શેર કરવાનું પસંદ કરું છું.",
  reportEnabledNote: "તમારો સારાંશ તૈયાર છે. નીચેનું બટન દબાવો ત્યારે જ શેર થાય છે.",
  copy: "અહેવાલ કૉપિ કરો",
  copied: "કૉપિ થયું.",
  share: "શેર કરો",
  stopSharing: "શેર કરવાનું બંધ કરો",
  revoked: "શેર કરવાનું બંધ છે.",
};

/** Raw Gujarati draft, for the reviewer sheet. */
export const FAMILY_GU_DRAFT = gu;
const FAMILY = langTable("family", localise("family", gu, en), en);

export function getFamilyStrings(code: LanguageCode): FamilyStrings {
  return FAMILY[code] ?? en;
}
