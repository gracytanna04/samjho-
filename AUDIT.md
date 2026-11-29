# Samjho: product audit

Audited: commit `b9615c2` ("Full product build"), 29 Nov 2026. The audit used a clean copy of that commit at `/tmp/audit-src`, built with `next build` and served with `next start` on port 3200. Uncommitted voice-infrastructure work in progress was not audited.

Judged against the "voice-first transformation" mandate: voice is the primary way to use every part of the app; conversations span several turns; RUKO works everywhere; the honesty rules for demo and live modes hold.

## 1. Architecture as it stands

| Area | What exists |
|---|---|
| Framework | Next.js 16.4 App Router (Turbopack, `cacheComponents`), React 19.3, TypeScript. About 7,600 lines in `src/`. |
| Routes | `/`, `/talk`, `/learn`, `/learn/[concept]` (5 concepts, statically generated), `/check`, `/revise`, `/family`, `/settings`. |
| Backend | 3 route handlers: `GET /api/speech/status`, `POST /api/speech/transcribe` and `POST /api/speech/synthesize`. They wrap Sarvam `saaras:v4` and `bulbul:v4-flash` (`src/server/speech/*`). The key is server-only. Digit runs are redacted on the server. There is no other backend and no database. |
| Storage | Local-first. `localStorage` holds settings v1, progress v2 and the test clock. IndexedDB holds Family Voice audio and needs consent. "Delete all" clears both. |
| Voice | Push-to-talk recorder (`useRecorder`) sends a blob to the transcribe route, and the reply comes back from the synthesize route as one blob that `playAudio` plays. The listening waveform uses a real `AnalyserNode`, otherwise it shows still bars. In demo mode, sample questions are clearly labelled. |
| Learning logic | 5 content packs (gu and en), a deterministic keyword-rubric evaluator, misconception detection, a simple → example → story ladder, teach-back, and spaced recall at 1/3/7/21 days. |
| Safety logic | Deterministic rules engine (`src/engine/safety.ts`) with 4 levels, warning signs, safe steps, 1930 and cybercrime.gov.in reporting, and an uncertainty note. |
| Tests | `npx vitest run`: **11 files, 197 tests, all passed** (run in this audit). There are no component tests and no end-to-end tests in the repo. The puppeteer scripts live outside it, in `/root/tools`. |
| Build | `next build` succeeds. All pages are static except the 3 API routes. |

## 2. Already working well (keep)

- Honest demo labelling. "Sample transcript: this is not real speech recognition" and "Demo: no audio was generated" appear wherever they apply, and the waveform is never animated without real audio.
- The privacy line ("never say your OTP, PIN or CVV out loud") sits under the mic. Redaction happens on the server, and no key reaches the client.
- The safety engine's output is balanced. A high-risk call shows "High risk: stop now", warning signs, why it matters, 4 numbered steps, 1930 and cybercrime links, plus the line "Samjho can't listen to calls…". A real KYC visit to a branch is not labelled fraud.
- Teach-back feedback is kind and specific: a misconception correction, what is still missing, and "Another way".
- Family Voice states consent and "No AI voice cloning" clearly. The learning report is off by default.
- The language registry is honest. Only gu and en are offered, the other 9 are marked "Planned · 2/3", and gu/en carry "review pending".
- No horizontal overflow on any screen at 390, 820 or 1366 px, in gu or en (checked by script).
- Gujarati typography (Noto Sans Gujarati) renders cleanly, with good line height.

## 3. Issues

Severity: **critical** blocks the mandate or misleads the user; **high** is a core gap; **medium** is a noticeable UX or quality problem; **low** is polish.

| ID | Issue | Severity | Current behaviour | Expected behaviour | Proposed correction | Relevant files |
|---|---|---|---|---|---|---|
| A1 | Voice is not primary outside Talk | critical | Lessons, revision and Check are text-first. Voice is an optional "Listen" button per block. Check's "Describe by voice" is a separate, secondary button. | Every lesson, recall and safety check can be completed by voice from start to finish, with typing as the fallback. | Route lessons, revision and safety through one VoiceConversationController. Auto-speak each turn in live mode, and make the mic the main control on each screen. | `components/screens/ConceptScreen.tsx`, `ReviseScreen.tsx`, `CheckScreen.tsx`, `ListenButton.tsx` |
| A2 | Talk is single-turn Q&A | critical | One question returns one canned answer. There is no conversation context, no follow-up and no teach-back. The answer card replaces the previous one. | A multi-turn flow: "Mane OTP samjavo" → explain → example → spoken question → evaluate → adapt → save progress. | Add a pure conversation engine (`respond(ctx, input) → {ctx, turns, effects}`) with learning, revision and safety modes, and a chat-style turn list on Talk. | `components/screens/VoiceScreen.tsx`, `lib/intent.ts`, new `engine/conversation.ts` |
| A3 | No voice commands | high | "Explain again", "give me an example", "tell me a story", "ask me a question", "I don't understand", "repeat" and "simpler" are not recognised. `detectConcept` only finds a topic. | Commands work in gu, en and romanized Gujarati, and are tested. | Add a command lexicon to `i18n/conversation.ts` with tests, and map each command to a ladder step or action. | `lib/intent.ts`, `providers/browser/keywordUnderstanding.ts` |
| A4 | No explicit voice state machine | high | The state is spread across booleans (`recording`, busy flags). There are no PERMISSION_REQUESTED, RESPONDING, SPEAKING or INTERRUPTED states. Barge-in while audio plays is not defined. | The 8 states (IDLE, PERMISSION_REQUESTED, LISTENING, PROCESSING, RESPONDING, SPEAKING, INTERRUPTED, ERROR) are tested, and the UI is driven by them. | Use `voice/conversationState.ts` (in progress, uncommitted) in the controller and screens. | `VoiceScreen.tsx`, `hooks/useRecorder.ts` |
| A5 | RUKO is not global | critical | The RUKO button exists only on `/talk` and `/check`. It is absent from home, lessons, revision, Family and Settings. | A RUKO button floats on every page. It stops all audio at once, opens a calm safety screen, and reads the guidance aloud only if the user asks. | Add a `RukoLauncher` to the layout and a `/ruko` route that reuses `SAFETY_STRINGS`. | `app/layout.tsx`, `components/RukoButton.tsx` |
| A6 | TTS is one blob, with no chunking, pause or replay | high | The whole text goes to `/api/speech/synthesize` in one request (capped at 1,000 characters). Playback starts only once the whole clip is ready. There is no pause, resume or replay, and stop is the only control. | Sentence-level chunks with the next chunk buffered, pause/resume/replay, and interruption by mic press or RUKO. | Use `voice/chunk.ts`, `voice/speak.ts` and the `playQueue` in `lib/audioPlayer.ts` (in progress) everywhere `ListenButton` is used. | `components/ListenButton.tsx`, `lib/audioPlayer.ts`, `server/speech/validate.ts` |
| A7 | No handling of low-confidence speech | high | Any transcript is accepted as-is. Sarvam returns no confidence score, and very short or empty transcripts are not caught. | Empty, very short or off-topic transcripts get "I didn't catch that, please say it again". Topic guesses are confirmed ("Did you mean UPI PIN?"). | Add heuristics in the conversation engine: length, recognised keywords, and the `language_probability` returned when the language is unknown. | `providers/browser/httpSpeech.ts`, new conversation engine |
| A8 | Teach-back question in the wrong language | high | Loading `/learn/otp` with English saved shows the teach-back question **in Gujarati** ("તમારા શબ્દોમાં કહો: OTP શું છે…") while the rest of the UI is English (seen in the teach-back screenshot). The answer is then scored against the English rubric. `useState` keeps the first pack, which is gu before settings load. | The question follows the current language and resets when the language changes. | Derive the question from `pack` with a key (e.g. `key={lang}` on the lesson), or reset state in an effect when `lang` changes. | `components/screens/ConceptScreen.tsx:35` |
| A9 | Live Sarvam never exercised | critical (blocker) | The sandbox cannot reach api.sarvam.ai. STT and TTS are covered only by unit tests with mocked fetch. | At least one recorded live run in gu and en: transcribe, synthesize, latency and errors. | Run on the user's Mac with `SARVAM_API_KEY`, and record the results in TESTING.md. Until then, do not report voice as a working real integration. | `server/speech/sarvam.ts` |
| A10 | Gujarati content not reviewed by a native speaker | high (blocker) | All gu text is written by AI and correctly flagged "review pending". | Reviewed by a native speaker and a banking expert before it is called production-ready. | Keep the flags. Export the packs for review. | `content/packs/*`, `i18n/*` |
| A11 | Home hero copy and focus | high | The hero reads "Understand banking. Stay one step safer." / "બેંકિંગ સમજવું હવે વધુ સરળ.". Talk is a pill-shaped button competing with 5 bento cards of similar weight. | Hero: "Bolo. Samjho. Surakshit Raho." / "Speak freely. Understand banking. Stay safer.", with one large mic as the clear first action. Learn and Check come second. | Rewrite the hero strings and enlarge the mic control. Demote Family and the "safety first" card to a single row, or move them below the fold. | `components/screens/HomeScreen.tsx`, `i18n/ui.ts`, `app/globals.css` |
| A12 | No optional LLM path | medium | Answers and evaluation are fully deterministic (by design). There is no free-form follow-up. | An optional, server-side LLM for teach-back paraphrase when configured. Output is validated, with the deterministic fallback otherwise, and secrets are redacted first. | Add a `LanguageUnderstandingProvider` implementation behind an env flag. This can be the next milestone. | `providers/types.ts`, new `server/llm/*` |
| A13 | Check: the result is far below the fold | medium | On 390 px the high-risk page is about 3,300 px tall. Six example chips sit between the button and the result, so the user must scroll a long way to see "High risk". | The result appears right under the input (or scrolls into view and takes focus), and is read aloud in live mode. | After checking, collapse the examples, `scrollIntoView` and focus the result heading, and auto-speak it in live mode. | `CheckScreen.tsx`, `CheckScreen.module.css` |
| A14 | Disabled controls shown in demo mode | medium | Check shows a greyed-out "Describe by voice" button and an explanatory line. The disabled "Turn on learning report" and the send buttons use a pale teal with poor text contrast (white on pale teal). | Hide unavailable controls, or give them an accessible explanation. Disabled states still need readable labels. | Hide voice-only controls in demo mode, and use a disabled style with at least 4.5:1 label contrast. | `CheckScreen.tsx`, `FamilyScreen.module.css`, `globals.css` |
| A15 | Talk demo: duplicated heading and an extra step | medium | "Pick a sample question" appears twice (the mic panel title and the card below). After picking a sample, the user must also press "Get answer". The mic in demo mode looks like a disabled button with no explanation on it. | A clear mic panel and one sample list. A sample goes straight to the answer, with the transcript still editable. | Remove the duplicate title, label the demo mic "Voice is off in demo mode", and send the answer when a sample is picked. | `VoiceScreen.tsx` |
| A16 | Error state layout on Talk | low | On a 503, the error text is pink on navy with a tiny, misaligned icon. RUKO stretches to full width in this state, unlike the idle state. | Same layout in every state, with a readable error colour and a clear "Try again" / "Type instead". | Use a fixed-width RUKO, an aligned error row, and a softer error colour with checked contrast. | `VoiceScreen.tsx`, `globals.css` |
| A17 | Demo and review banners are noisy | low | A 2–3 line amber banner sits on every page on mobile, plus a "Demo" chip, plus per-block "Demo: no audio was generated" notes. Settings shows 3–4 demo mentions. | Honest but calm: one compact banner that can be dismissed for the session, and labels only on the control itself. | Shorten the banner to one line with a "Why?" link. Keep per-control labels. Never hide the label where speech is simulated. | `components/DemoBanner.tsx`, `ListenButton.tsx` |
| A18 | Small tap targets | low | The header logo link is 134–139×40 px. The Family consent checkbox is 24×24 px (with its label, the whole row is tappable). | Every tap target at least 44×44 px. | Increase the header link padding, and make the checkbox 28 px or larger inside a 44 px row. | `components/AppHeader.tsx`, `FamilyScreen.module.css` |
| A19 | Revise interval circles look like buttons | low | The circles "1 3 7 21" are styled like tappable buttons but do nothing. | Clearly presented as information, e.g. a small timeline. | Restyle as a passive timeline with a caption. | `ReviseScreen.tsx`, `globals.css` |
| A20 | Bento layout at 1366 px | low | On the home page at 1366 px, the Family Voice card text wraps to 2–3 words per line in a narrow column, and the progress card has a large empty area. | Balanced cards with no cramped text columns. | Rework the bento grid around the new voice hero (A11). Give Family a full-width row or a wider card. | `HomeScreen.tsx`, `globals.css` |
| A21 | Lesson progress bar empty on step 1 | low | A grey bar with no fill appears above the lesson card at the start, and duplicates the "Step 1 of 4" label. | Either show progress from step 1 or drop the bar. | Fill to 1/4 on step 1, or remove it in favour of the step label. | `ConceptScreen.tsx` |
| A22 | No end-to-end tests in the repo | medium | The journey scripts live in `/root/tools`, outside the repo, so they cannot be run from the project. | Journeys A–E and error cases can be run with one command and are documented in TESTING.md. | Move the scripts into `e2e/` with a `test:e2e` script. Document Chrome's fake-media flags. | `package.json`, new `e2e/` |
| A23 | `<html lang>` starts as gu | low | The server HTML is always `lang="gu"`, and is corrected on the client after settings load. English users get a brief mismatch for screen readers. | Correct from the first paint where possible. | Acceptable while settings stay in localStorage. Note it, and revisit if a cookie-based setting is added. | `app/layout.tsx`, `SettingsProvider.tsx` |

## 4. Screens inspected

All of these were opened in headless Chrome. Screenshots are in `/root/tools/shots/audit/`. I looked at each screenshot named below myself; the rest of the matrix was checked by script for overflow, small targets and console errors (none found).

- Full matrix captured: `/`, `/talk`, `/learn`, `/learn/otp`, `/check`, `/revise`, `/family` and `/settings`, each at 390, 820 and 1366 px, in gu and en (48 screenshots).
- Viewed directly:
  - Home at 390 gu, 820 gu and 1366 en.
  - Talk at 390 en and 1366 gu.
  - Learn at 390 en.
  - Lesson OTP at 390 gu and 1366 en.
  - Revise empty state at 390 en.
  - Family empty state at 390 en.
- States:
  - Talk in demo with a sample answer.
  - Talk with live mode forced (status mocked to live): idle, recording with a real fake-mic waveform, and the error after a mocked 503 from transcribe.
  - Lesson teach-back feedback after a wrong answer (en). This is where A8 was found.
  - Check: high-risk result (en) and the "KYC at branch" result (gu).
  - Settings delete confirmation (en).
- Not inspected: lessons other than OTP; revision with items due; Family with a recording; the language dropdown open; the live Sarvam path (unreachable from the sandbox).

Note: in some full-page screenshots the sticky header appears mid-page. This is an artefact of how puppeteer captures a full page after scrolling, not a layout bug.
