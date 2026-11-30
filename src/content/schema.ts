// The shape of a banking concept "content pack" for one language.
// Every language gets its own pack: we never machine-translate and call it ready.
// Matching rules (keywords) are plain data so they can be reviewed and tested.

import type { ConceptId } from "./concepts";

/**
 * A keyword rule. The rule matches when ANY of the alternatives matches,
 * and an alternative matches when ALL of its words appear in the answer.
 * Example: [["never", "share"], ["don't", "give"]]
 * Words are compared lower-case, as substrings, after Unicode normalisation.
 */
export type KeywordRule = string[][];

export type RubricPoint = {
  id: string;
  /** What this point checks, shown in feedback, e.g. "An OTP must never be shared". */
  label: string;
  required: boolean;
  keywords: KeywordRule;
  /** A short, different explanation focused only on this missing idea. */
  explainIfMissing: string;
};

export type Misconception = {
  id: string;
  /** Matches an affirmative wrong statement. Avoid rules that need negation detection. */
  patterns: KeywordRule;
  correction: string;
};

export type RecallQuestion = {
  id: string;
  question: string;
  /** Which rubric points a good answer must cover. */
  rubricPointIds: string[];
  /** A model answer (used in tests: it must pass the rubric). */
  modelAnswer: string;
};

export type ReviewStatus = "draft" | "native_reviewed" | "banking_reviewed";

export type ConceptPack = {
  id: ConceptId;
  title: string;
  tagline: string;
  definition: string;
  /** Explanation ladder */
  simple: string; // Level 1
  analogy: string; // Level 2
  story: string; // Level 3
  /** Extra explanations used when the user asks to "explain differently". */
  alternatives: string[];
  facts: string[];
  misunderstandings: { myth: string; truth: string }[];
  scenario: { situation: string; question: string; safeAnswer: string };
  teachBack: {
    question: string;
    rubric: RubricPoint[];
    misconceptions: Misconception[];
    /** Example answers used in tests. */
    examples: { good: string[]; partial: string[]; wrong: string[] };
  };
  recall: RecallQuestion[];
  safetyNotes: string[];
  /** Short answer used by Talk to Samjho. Must match what is displayed. */
  voiceAnswer: string;
  /**
   * Date (YYYY-MM-DD) the facts were last checked against an official or news source,
   * or null if nobody has checked them yet. Shown on the lesson page.
   */
  lastChecked: string | null;
  /** Has a fluent native speaker reviewed this pack? (true once reviewStatus is past "draft") */
  reviewed: boolean;
  /** Review workflow: draft → native_reviewed (language) → banking_reviewed (facts). */
  reviewStatus: ReviewStatus;
};
