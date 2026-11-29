// All concept packs, by concept and language.
import type { ConceptId } from "../concepts";
import type { ConceptPack } from "../schema";
import { mapPackText } from "../packText";
import { bundleFor } from "@/i18n/extra/registry";
import { LEDGER, reviewedText } from "../reviewOverrides";
import { otpPack } from "./otp";
import { upiPinPack } from "./upi-pin";
import { kycPack } from "./kyc";
import { cvvPack } from "./cvv";
import { accountBlockedPack } from "./account-blocked";
import { upiCollectPack } from "./upi-collect";
import { qrScamPack } from "./qr-scam";
import { screenSharePack } from "./screen-share";
import { fakeLoanAppPack } from "./fake-loan-app";
import { simSwapPack } from "./sim-swap";
import { fakeCustomerCarePack } from "./fake-customer-care";
import { digitalArrestPack } from "./digital-arrest";
import { fakeKycLinkPack } from "./fake-kyc-link";

export const PACKS: Record<ConceptId, Record<"gu" | "en", ConceptPack>> = {
  otp: otpPack,
  "upi-pin": upiPinPack,
  kyc: kycPack,
  cvv: cvvPack,
  "account-blocked": accountBlockedPack,
  "upi-collect": upiCollectPack,
  "qr-scam": qrScamPack,
  "screen-share": screenSharePack,
  "fake-loan-app": fakeLoanAppPack,
  "sim-swap": simSwapPack,
  "fake-customer-care": fakeCustomerCarePack,
  "digital-arrest": digitalArrestPack,
  "fake-kyc-link": fakeKycLinkPack,
};

// Raw drafts stay in PACKS (the reviewer sheet reads them). getPack returns
// Gujarati with reviewer-approved text applied.
const reviewedGu = new Map<ConceptId, ConceptPack>();

/** Lesson pack for any app language. Extra languages use their own pack when written, else English. */
export function getPack(id: ConceptId, lang: string): ConceptPack {
  if (lang !== "gu" && lang !== "en") return bundleFor(lang)?.packs?.[id] ?? PACKS[id].en;
  if (lang !== "gu" || Object.keys(LEDGER).length === 0) return PACKS[id][lang];
  let p = reviewedGu.get(id);
  if (!p) {
    p = mapPackText(PACKS[id].gu, (rowId, text) => reviewedText(rowId, text));
    reviewedGu.set(id, p);
  }
  return p;
}
