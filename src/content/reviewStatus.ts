// Review status for every piece of user-facing text.
// Content packs carry their own `reviewStatus`; UI string files are tracked here.
// Nothing may be called "native quality" until it reaches native_reviewed, and
// safety/banking facts need banking_reviewed before launch.

import type { ReviewStatus } from "./schema";

export type { ReviewStatus };

export const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  draft: "Draft: written by the team, not yet reviewed",
  native_reviewed: "Language checked by a fluent native speaker",
  banking_reviewed: "Language and banking facts checked",
};

/** UI string files in src/i18n, by file name. Gujarati text in all of them is a draft. */
export const STRINGS_REVIEW_STATUS: Record<"ui" | "learning" | "safety" | "family" | "conversation" | "talk", ReviewStatus> = {
  ui: "draft",
  learning: "draft",
  safety: "draft",
  family: "draft",
  conversation: "draft",
  talk: "draft",
};
