// Strict validation of what the vision model returns for a screenshot.
// Isomorphic: the server validates the model output, and the browser validates
// the server's reply again. Anything unexpected → null (rules only).
// The model never writes a sentence that is shown to the user as advice: it only
// lists warning-sign ids and returns the text it read (which is redacted and
// shown as "what the message says").

import { SIGNAL_IDS } from "./hint";
import type { SignalId } from "@/i18n/safety";
import type { AiConfidence, AiOpinion } from "./hybrid";

export const SENSITIVE_REQUESTS = [
  "otp", "pin", "password", "cvv", "card_number", "account_number", "aadhaar", "pan", "remote_app", "money_transfer", "personal_details",
] as const;
export type SensitiveRequest = (typeof SENSITIVE_REQUESTS)[number];

export const MESSAGE_LANGUAGES = ["gu", "en", "hi", "mixed", "other"] as const;
/** Does the message want something from the reader, or only tell them something? A fact for the rules, not a verdict. */
export const MESSAGE_PURPOSES = ["asks", "informs", "unclear"] as const;
export const CONFIDENCES = ["high", "medium", "low"] as const;

export type ScanExtraction = {
  /** False when the image is not a readable message (blurred, not a message, empty). */
  readable: boolean;
  /** The text of the message as read from the screenshot (redacted before it leaves the server). */
  extractedText: string;
  language: (typeof MESSAGE_LANGUAGES)[number];
  /** English version when the message is in neither English nor Gujarati, else "". The rules read it as well as the original. */
  englishText: string;
  purpose: (typeof MESSAGE_PURPOSES)[number];
  warningSigns: SignalId[];
  /** Hostnames of links visible in the screenshot. */
  links: string[];
  sensitiveRequests: SensitiveRequest[];
  /** The message contains text that addresses an AI / tries to give instructions. */
  containsInstructionsToAi: boolean;
  confidence: AiConfidence;
};

export const MAX_EXTRACTED_CHARS = 2000;
const KEYS = ["readable", "extractedText", "language", "englishText", "purpose", "warningSigns", "links", "sensitiveRequests", "containsInstructionsToAi", "confidence"];

const isStrArray = (v: unknown, max: number): v is string[] => Array.isArray(v) && v.length <= max && v.every((x) => typeof x === "string");

export function validateScanExtraction(raw: unknown): ScanExtraction | null {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  if (Object.keys(o).some((k) => !KEYS.includes(k))) return null;
  if (typeof o.readable !== "boolean" || typeof o.containsInstructionsToAi !== "boolean") return null;
  if (typeof o.extractedText !== "string" || typeof o.englishText !== "string") return null;
  if (!MESSAGE_PURPOSES.includes(o.purpose as never)) return null;
  if (!MESSAGE_LANGUAGES.includes(o.language as never)) return null;
  if (!CONFIDENCES.includes(o.confidence as never)) return null;
  if (!isStrArray(o.warningSigns, 12) || !o.warningSigns.every((s) => SIGNAL_IDS.includes(s as SignalId))) return null;
  if (!isStrArray(o.sensitiveRequests, 12) || !o.sensitiveRequests.every((s) => SENSITIVE_REQUESTS.includes(s as SensitiveRequest))) return null;
  if (!isStrArray(o.links, 12)) return null;
  const links = o.links
    .map((l) => l.trim().toLowerCase().replace(/^https?:\/\//, "").split(/[/?#\s]/)[0])
    .filter((h) => /^[a-z0-9.-]{3,253}$/.test(h) && h.includes("."))
    .slice(0, 10);
  return {
    readable: o.readable,
    extractedText: o.extractedText.slice(0, MAX_EXTRACTED_CHARS),
    language: o.language as ScanExtraction["language"],
    englishText: o.language === "en" || o.language === "gu" ? "" : o.englishText.slice(0, MAX_EXTRACTED_CHARS),
    purpose: o.purpose as ScanExtraction["purpose"],
    warningSigns: Array.from(new Set(o.warningSigns as SignalId[])),
    links: Array.from(new Set(links)),
    sensitiveRequests: Array.from(new Set(o.sensitiveRequests as SensitiveRequest[])),
    containsInstructionsToAi: o.containsInstructionsToAi,
    confidence: o.confidence as AiConfidence,
  };
}

const SENSITIVE_TO_SIGNAL: Partial<Record<SensitiveRequest, SignalId>> = {
  otp: "share_otp",
  pin: "share_pin",
  password: "share_password",
  cvv: "share_cvv_card",
  card_number: "share_cvv_card",
  aadhaar: "id_document",
  pan: "id_document",
  remote_app: "install_app",
  money_transfer: "send_money",
};

/** Turns a validated extraction into the AI opinion the hybrid decision accepts. */
export function opinionFromExtraction(x: ScanExtraction): AiOpinion {
  const signals = new Set<SignalId>(x.warningSigns);
  for (const r of x.sensitiveRequests) {
    const s = SENSITIVE_TO_SIGNAL[r];
    if (s) signals.add(s);
  }
  if (x.links.length) signals.add("click_link");
  return {
    signals: [...signals],
    confidence: x.readable ? x.confidence : "low",
    needsClarification: !x.readable,
    injectionSeen: x.containsInstructionsToAi,
    purpose: x.purpose,
  };
}
