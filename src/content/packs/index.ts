// All concept packs, by concept and language.
import type { ConceptId } from "../concepts";
import type { ConceptPack } from "../schema";
import { otpPack } from "./otp";
import { upiPinPack } from "./upi-pin";
import { kycPack } from "./kyc";
import { cvvPack } from "./cvv";
import { accountBlockedPack } from "./account-blocked";

export const PACKS: Record<ConceptId, Record<"gu" | "en", ConceptPack>> = {
  otp: otpPack,
  "upi-pin": upiPinPack,
  kyc: kycPack,
  cvv: cvvPack,
  "account-blocked": accountBlockedPack,
};

export function getPack(id: ConceptId, lang: "gu" | "en"): ConceptPack {
  return PACKS[id][lang];
}
