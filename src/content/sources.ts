// "Where this comes from": public sources for every safety tip.
//
// RULE: Samjho is NOT endorsed by RBI, NPCI, any bank or any government body.
// These are cited only as places where the same public guidance can be checked.
// Never word a source as "approved by" or "recommended by". Tests fail if any
// safety step, lesson or story has no source.
//
// Links are top-level official pages (stable). Checked by hand on 29 Nov 2026;
// re-check before launch.

import type { ConceptId } from "./concepts";
import type { StepId } from "@/i18n/safety";

export type SourceId = "rbi" | "rbi_kehta_hai" | "npci" | "cybercrime" | "helpline_1930" | "sanchar_saathi" | "sachet";

export type Source = {
  id: SourceId;
  /** Short name shown on the link. Proper names stay in English in both languages. */
  name: string;
  url: string;
};

export const SOURCES: Record<SourceId, Source> = {
  rbi: { id: "rbi", name: "Reserve Bank of India (RBI)", url: "https://www.rbi.org.in/" },
  rbi_kehta_hai: { id: "rbi_kehta_hai", name: "RBI Kehta Hai", url: "https://rbikehtahai.rbi.org.in/" },
  npci: { id: "npci", name: "NPCI (UPI)", url: "https://www.npci.org.in/" },
  cybercrime: { id: "cybercrime", name: "cybercrime.gov.in", url: "https://cybercrime.gov.in/" },
  helpline_1930: { id: "helpline_1930", name: "Cyber Crime Helpline 1930", url: "tel:1930" },
  sanchar_saathi: { id: "sanchar_saathi", name: "Sanchar Saathi (DoT)", url: "https://sancharsaathi.gov.in/" },
  sachet: { id: "sachet", name: "RBI Sachet", url: "https://sachet.rbi.org.in/" },
};

/** Sources for each safety step shown in the safety check and on RUKO. */
export const STEP_SOURCES: Record<StepId, SourceId[]> = {
  no_secrets: ["rbi_kehta_hai", "npci"],
  no_approve: ["npci"],
  hang_up: ["rbi_kehta_hai", "cybercrime"],
  no_links_apps: ["rbi_kehta_hai", "cybercrime"],
  call_bank: ["rbi"],
  report: ["cybercrime", "helpline_1930"],
  lost_1930: ["helpline_1930"],
  lost_portal: ["cybercrime"],
  lost_block: ["rbi"],
  verify_official: ["rbi_kehta_hai"],
  receive_no_pin: ["npci"],
  call_operator: ["sanchar_saathi"],
  no_agency_money: ["cybercrime"],
  official_number: ["rbi_kehta_hai"],
  loan_registered: ["sachet", "rbi"],
  keep_evidence: ["cybercrime"],
  change_secret: ["rbi_kehta_hai"],
};

/** Sources for each lesson's safety notes. */
export const CONCEPT_SOURCES: Record<ConceptId, SourceId[]> = {
  otp: ["rbi_kehta_hai", "rbi"],
  "upi-pin": ["npci", "rbi_kehta_hai"],
  kyc: ["rbi", "rbi_kehta_hai"],
  cvv: ["rbi_kehta_hai", "rbi"],
  "account-blocked": ["rbi_kehta_hai", "cybercrime"],
  "upi-collect": ["npci"],
  "qr-scam": ["npci"],
  "screen-share": ["rbi_kehta_hai", "cybercrime"],
  "fake-loan-app": ["sachet", "rbi"],
  "sim-swap": ["sanchar_saathi", "rbi"],
  "fake-customer-care": ["rbi_kehta_hai", "cybercrime"],
  "digital-arrest": ["cybercrime", "helpline_1930"],
  "fake-kyc-link": ["rbi", "cybercrime"],
};

export function sourcesFor(ids: SourceId[]): Source[] {
  return [...new Set(ids)].map((id) => SOURCES[id]);
}

export function stepSources(stepIds: StepId[]): Source[] {
  return sourcesFor(stepIds.flatMap((s) => STEP_SOURCES[s]));
}
