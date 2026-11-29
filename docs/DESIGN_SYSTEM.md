# Samjho design system (voice-first)

Status: implemented in code on 29 Nov 2026. A living component sheet is at **/design** (not linked from the app, `noindex`). Voice states there are static samples: no microphone and no audio.

## Who it's for
A 55-year-old in Ahmedabad or a small Gujarat town. They use WhatsApp voice notes, are unsure of banking words, and have a 360–412 px Android phone. They may be in bright light, or panicking after a suspicious call.

## Principles
1. **Speak first, read second.** Every screen has one obvious voice action.
2. **One decision per screen.** No bento grids: one primary action, at most two secondary.
3. **Calm under stress.** Safety screens are quiet, high contrast, with big numbered steps and no flashing.
4. **Show the real state.** The waveform only moves with the live analyser. There are no fake animations.
5. **Few words, big type.** Icons always have a label next to them.
6. **Honest by default.** Demo vs live is shown once, in the header chip. "Draft translation" appears only in Settings and in dev mode (`?dev=1`).

## Tokens (`src/app/globals.css`, `:root`)
| Token | Value | Use |
| --- | --- | --- |
| `--deep-navy` | #10243A | Backgrounds, voice dock, hero |
| `--ink-text` | #172F49 | Body text (`--text`) |
| `--teal` | #167D78 | Primary actions, success |
| `--mint` | #BCE8D9 | Soft highlights, text on navy |
| `--ivory` | #F7F5EF | Page |
| `--saffron` | #E6A23C | Mic, attention |
| `--slate` | #657487 | Icons, borders, large text only (4.38:1 on ivory) |
| `--warning` | #D99A37 | Warning fills and borders only (never text) |
| `--danger` | #C94B4B | RUKO (and destructive actions) |
| `--muted` | #5B6A7D | Small secondary text (role token, 5.07:1 on ivory) |
| `--teal-text`, `--success`, `--warning-text`, `--danger-text` | #11655F, #1D6B54, #8A5A12, #A83B3B | Coloured text that passes 4.5:1 on its tint |

- **Type:** Manrope (Latin) and Noto Sans Gujarati (other Noto scripts per language). The root is 18px; Gujarati is 19px with line-height 1.7, via `html:lang(gu)`. Headings are 26, 32 and 40 (`--fs-h3`, `--fs-h2`, `--fs-h1`). The minimum small size is 15px (`--fs-small`); every smaller size in the CSS was raised to it.
- **Space and shape:** an 8px grid (`--sp-1` to `--sp-8`). Radius 16, 24 and 999. Targets at least 48px (`--target`), mic 96–112px, RUKO pill at least 56px.
- **Safe zone:** `--ruko-safe-zone` = 96px plus `env(safe-area-inset-bottom)`, reserved at the bottom of every `.page`.

## Components
| Component | Where | States |
| --- | --- | --- |
| Voice dock | `TalkScreen.module.css` (`.dock`, `.mic`, `.ctrl`) | IDLE, PERMISSION_REQUESTED, LISTENING, PROCESSING, RESPONDING, SPEAKING, paused, INTERRUPTED, ERROR |
| Bubbles | `.you` (navy), `.samjho` (white), `.question` (saffron edge), `.feedback` (teal edge), `.safety` (danger edge + level badge), `.heardBubble` (Did I hear right? with `.yesBtn` / `.fixBtn` / `.heardEdit`) | — |
| Command chips | `.chip` inside `.chips` | — |
| Global RUKO | `GlobalRuko.tsx` | Bottom-centre under 640px, bottom-right above. Hidden on /ruko and in print |
| Safety badge | `.level-badge--{high_risk,suspicious,unclear,likely_safe}` | Words + icon + colour, never numbers |
| Revision timeline | `ui/RevisionTimeline.tsx` | done / current ("Now") / upcoming. It is an `<ol>`, not buttons |
| Today card | `HomeScreen.tsx` `.today-card` | due revision / next lesson / all done / loading |
| Mode chip | `ui/ModeChip.tsx`, header only | Live voice / Demo, with an explanation for screen readers |
| Buttons | `.btn--primary/secondary/accent/danger/danger-outline`, disabled | Disabled is a solid grey with a 5.86:1 label (no opacity fade) |

## Screens
- **Home:** the hero line, one 112px mic link, one Today card, a row of 3 entry points and one privacy line.
- **Talk:** the log on top, the dock pinned above the RUKO safe zone, command chips during lessons, typing under "Can't speak? Type".
- **Revision:** "Today's 1-minute question" with "Answer by voice" as the primary action. Typing is secondary. The timeline sits below.
- **Check:** the mic comes first ("Tell me what happened"). After analysis the result renders first and gets focus. Examples are collapsed in a `<details>`.
- **RUKO, Family, Settings, Learn:** these use the tokens. Settings splits languages into available and planned. The developer test clock is hidden unless `?dev=1` or a test date is active.

## Tone and illustration
Flat and warm, with local objects (home, phone, passbook). No stock photos, no hackers in hoodies, no fear imagery. Copy uses the respectful તમે form, is short and never blames. **All Gujarati is DRAFT until native and banking review.**

## Not done yet
- Not designed in a design tool: there are no Figma files and no clickable prototype outside the app. The app itself is the prototype for Journeys A and B.
- The Lesson screen (`ConceptScreen.tsx`) and the Talk screen markup were outside this pass's file ownership. Only their styles inherit the tokens.


## Warm layer (Nov 2026)

See `docs/COMPANION.md`. Cream for everyday screens; navy only for the voice dock, safety and RUKO.
Cards: radius 20 px, 24 px padding, `0 2px 8px rgba(60,40,10,.06)` shadow. Body 19 px Gujarati /
18 px Latin, line-height 1.7, Noto Sans Gujarati 500 (body) and 700 (headings), Manrope for Latin.
Contrast for every token pair is enforced by `src/app/contrast.test.ts`.
