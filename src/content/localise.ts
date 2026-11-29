// Picks the Gujarati strings for one string file.
//   preview build: the draft (with any reviewer-approved lines applied), labelled DRAFT in the UI.
//   strict build:  the reviewed Gujarati only if EVERY line of that file is approved;
//                  otherwise that file falls back to English. Gujarati as a whole is
//                  only offered once the core path (home, OTP lesson, safety check,
//                  RUKO) is approved, so the core path never falls back to English.
import { withReviewed } from "./reviewOverrides";
import { GU_CLEARANCE, gateMode, type Clearance, type GateMode } from "./contentGate";

export function localise<T>(prefix: string, gu: T, en: T, mode: GateMode = gateMode(), c: Clearance = GU_CLEARANCE): T {
  if (mode === "preview") return withReviewed(prefix, gu);
  return c.files?.[prefix] === true ? withReviewed(prefix, gu) : en;
}
