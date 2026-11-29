// All concept packs, by concept and language.
import type { ConceptId } from "../concepts";
import type { ConceptPack } from "../schema";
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

export function getPack(id: ConceptId, lang: "gu" | "en"): ConceptPack {
  return PACKS[id][lang];
}
