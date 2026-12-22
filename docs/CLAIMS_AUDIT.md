# Claims audit (30 Nov 2026)

Every claim in the README, docs and app copy that the repository could not prove was removed or corrected. Search used:
`grep -rniE "verified|checked|tested|100%|live|native[ _-]reviewed"` over `README.md`, `PROJECT_STATUS.md`, `docs/*.md`,
`datasets/` and the UI strings in `src/i18n/`. 138 matches in docs; the ones that are claims are listed here.

## Changed or removed

| Where | Was | Now | Evidence |
| --- | --- | --- | --- |
| README, Languages | Safety lines show "in English plus checked Hindi" | Show in English until a named person locks each line; **no line is locked for any language, Hindi included** | `src/i18n/extra/locked.json` is `{}`; `docs/safety-lock/hi.md` says the Hindi is drafted by Claude and unchecked |
| README, Languages | Back-translation failure "falls back to English + Hindi" | "falls back to English" | same as above |
| README, Languages | "every Gujarati line is hand-written" | "written directly in Gujarati (drafted by the team with Claude, not machine-translated)"; 58 lines marked native-reviewed by one team member, 15 still match current text (one, the mic warning, was changed by this audit and needs re-review); no banking reviewer yet | git history (Claude-authored commits), `src/content/review-ledger.json`, `src/content/review-clearance.json` |
| README, Languages heading and one-liner | "tested deep in one" / "Tested in Gujarati first" | "deep in one" / "Built in Gujarati first (review in progress)" | no real-voice run, no user test (`docs/USER_TEST_RESULTS.md` has 0 sessions) |
| README, Privacy | "Voice … is never stored"; digits hidden "before any text leaves the server" | Raw audio is sent to Sarvam before transcription; Samjho does not store it, Sarvam's policy applies; redaction applies to the transcript afterwards | `src/app/api/stt/route.ts` sends the audio, `redactSecrets` runs on the returned text |
| App: Settings privacy line (`privacySpeech`), Privacy page (`privacyPoints`) | "Recordings are not saved"; "is not kept"; "numbers are hidden automatically" | Raw recording goes to Sarvam; numbers are hidden only in the text that comes back | same |
| App: Talk and Check mic (`dontSaySecrets`) | "Never say your OTP, PIN or CVV out loud." | adds: "Your recording goes to Sarvam to be written down before Samjho can hide any numbers." Now also shown under the Check mic | same |
| README, What it does | "Risk is decided by fixed, tested rules" | fixed rules, tested on sets the team wrote; no outside test yet | `docs/SAFETY_REPORT.md`, `datasets/heldout/README.md` |
| README screenshots + `docs/screens/README.md` | no label | "simulated voice": captured against the local fake Sarvam | `scripts/e2e/mock-sarvam.mjs`, `docs/TESTING.md` ("Sarvam simulated") |
| README, Tests table | "630+ tests" | "800+ tests"; held-out row says empty | `npx vitest run`: 810 passed, 5 skipped |
| `docs/GRADER_REPORT.md` | headline "Precision 100.0%" for the new grader | two columns, tuning set vs held-out; precision labelled "tuning set only"; held-out "not run yet" | `src/engine/grader.test.ts` generator |
| `docs/SAFETY_REPORT.md` | headline "false alarms: 0"; "unseen scripts were NOT used to tune the rules" | two columns; says the unseen scripts have been seen and which rules were added after seeing them | `src/engine/safetySet.test.ts` generator |
| `docs/TESTING.md` (29 Nov rows) | "0 false alarms", "recall 93.5%" | same numbers, labelled tuning set; new 30 Nov section | — |
| `docs/JUDGE_FAQ.md` | "stay in English (+ checked Hindi)"; "0 unsafe answers passed" | "stay in English"; the 780 answers are a tuning set, no held-out result yet | as above |
| `docs/DEMO_SCRIPT.md` | "Reviewed by native speakers and banking experts … your voice is never stored" | "Native-speaker and banking review is next … Samjho never stores your voice" | review-clearance, STT route |
| `docs/PITCH.md` | "fixed, tested rules" | fixed rules tested on team-written sets; outside test being prepared | as above |
| `PROJECT_STATUS.md` | Known limitation "At 360 px the header wraps to 3 rows (~175 px)" (contradicted the "one-row header ≤ 56 px" row) | struck out; re-measured: one row, 56 px at 360×640 on 7 pages, gu/en, normal/large/huge text | measured 30 Nov with Playwright on the production build |
| `PROJECT_STATUS.md` | Redaction "hides any run of 3+ digits" | adds spelled-out digits, kept amounts, and "the raw audio reaches Sarvam unredacted" | `src/lib/redact.ts`, `src/lib/redact.test.ts` |
| `src/content/maker.json` | empty fields | adds a `TODO` for the team; no names invented | — |

## Kept (with evidence)

| Claim | Where | Evidence |
| --- | --- | --- |
| Lighthouse mobile Accessibility 100, Performance 91–96 on 5 core screens (local build, simulated phone) | README | `docs/PERFORMANCE.md` (already says local build and simulated phone) |
| "Tested" rows in PROJECT_STATUS | PROJECT_STATUS.md | the file defines "Tested" as automated tests or scripted journeys actually run, and marks fake-Sarvam runs as such |
| "One-row header ≤ 56 px" | PROJECT_STATUS.md | re-measured 30 Nov (see above) |
| "Not yet done, and not claimed: real Sarvam run, native and banking review, structured user testing" | README Status | still true: `src/config/live-status.json`, `docs/USER_TEST_RESULTS.md` (0 sessions) |
| Language probe / LIVE_VOICE_TEST instructions that say "must say Live voice" | docs | instructions for a future real run, not a claim that it happened |
| 1930 and cybercrime.gov.in as the reporting routes | app, docs | `src/content/sources.ts` (official sources) |

## Not changed here (needs a person)

- Screenshots in the project's shared release folder (outside this repository) were not relabelled.
- Whether Sarvam keeps audio is Sarvam's policy; the app now says so instead of promising it.
