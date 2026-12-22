# Samjho design system (voice-first)

Status: updated for the December 2026 redesign. A living component sheet is at **/design** (not linked from the app, `noindex`). Voice states there are static samples: no microphone and no audio.

The look is "ghar jevu" (like home): warm cream pages, one deep navy for voice, and marigold for the mic. Every screen has one main action. Colour never carries meaning on its own: every state also has a word and an icon. All tokens live in `:root` in `src/app/globals.css`, and `src/app/contrast.test.ts` checks the text colours.

## Who it's for
A 55-year-old in Ahmedabad or a small Gujarat town. They use WhatsApp voice notes, are unsure of banking words, and have a 360–412 px Android phone. They may be in bright light, or panicking after a suspicious call.

## Principles
1. **Speak first, read second.** Every screen has one obvious voice action.
2. **One decision per screen.** No bento grids: one primary action, at most two secondary.
3. **Calm under stress.** Safety screens are quiet, high contrast, with big numbered steps and no flashing.
4. **Show the real state.** The waveform only moves with the live analyser. There are no fake animations.
5. **Few words, big type.** Icons always have a label next to them.
6. **Honest by default.** Demo vs live is shown once, in the header chip. "Draft translation" appears only in Settings and in dev mode (`?dev=1`).

## Colour

| Role | Token | Use |
|---|---|---|
| Page | `--surface-home` #fbf7f0 | Every everyday screen, including Check and safety Talk |
| Card | `--surface-card`, border `--card-border` | Cards, inputs, entries |
| Text | `--ink-warm` (14.7:1), `--muted` (6.9:1) | Body, secondary text (never lighter than `--muted`) |
| Voice | `--deep-navy`, `--marigold` | The mic card, the Talk dock, RUKO screens |
| Action | `--teal` (white text 4.95:1), `--teal-text` | Primary buttons, links, progress |
| Warning | `--warning-soft`, `--warning-text` | CAUTION, check-a-message entry |
| Danger | `--danger-soft`, `--danger-text`, #a8322f | STOP, RUKO, 1930. Red text appears only in danger messages (e2e check K3) |
| Success | `--tulsi-text`, `--teal-soft` | Learned, SAFE-LOOKING |

### Verdicts (Check and Talk)

| Verdict | Card | Icon | Word |
|---|---|---|---|
| STOP | solid red, white text | raised hand | STOP |
| CAUTION | amber | triangle | CAUTION |
| NOT SURE | cool grey | question mark | NOT SURE |
| SAFE-LOOKING | green | tick | SAFE-LOOKING, always with its "not a guarantee" line |

The page around a verdict never turns dark or red. Only the verdict card carries the colour, so a high-risk result reads as serious without causing panic.

## Type

- Manrope for Latin text, Noto Sans Gujarati for Gujarati (and the other Noto scripts). The body is 18 px, or 19 px in Gujarati, and `rem` sizes scale with it.
- Scale: `--fs-small` 15 px (the minimum), `--fs-body`, `--fs-lead`, `--fs-h3` 26, `--fs-h2` 32, `--fs-h1` 40.
- Gujarati gets more line height (1.7) and no letter spacing or uppercase. Headings set `letter-spacing: 0` and a taller line under `:lang(gu)`, so vowel signs are never clipped.
- Section labels ("Keep learning") are small uppercase in English and normal-case body size in Gujarati.

## Space, shape, depth

- 8 px grid: `--sp-1` to `--sp-8`. Cards in a stack are 12 px apart, and sections are 32 px apart.
- Radius: `--radius-sm` 16 for buttons and inputs, `--radius` 20 for cards, `--radius-lg` 24 for hero cards and panels, and pills for chips.
- Shadows: `--shadow` for cards and `--shadow-lift` for the one hero card. Lists use borders, not shadows.

## Components

- **Buttons:** `.btn--primary` (teal) is the one main action on a screen. `.btn--secondary` uses a white background and border, and `.btn--ghost` is text only. Buttons are at least 48 px tall, and 56 px for the main action. When disabled, a button turns grey with readable text (5.9:1) instead of fading.
- **Inputs:** cream fill, 1.5 px border, and a teal focus ring. Labels are always visible text, not just a placeholder.
- **Entry cards** (Home): an icon tile, a bold label and a muted hint. The whole card is the link.
- **Disclosure** (`.disclosure`): holds longer explanations ("More details", key facts). Never fold safety steps, 1930 or where to report.
- **Bottom bar:** "Where am I?" and RUKO sit in a solid bar up to 1399 px wide, so they never float over content. They only float in the corners on very wide screens.

## Motion

- `--dur-1` 120 ms for press and hover, `--dur-2` 200 ms for a state change, `--dur-3` 320 ms for a screen or result entrance.
- Motion is limited to opacity and a 6 px rise for entrances, and `scale(0.98)` on press. Listening, thinking and speaking each have their own dot pulse in Talk.
- `prefers-reduced-motion` turns all of it off.

## Responsive

The layout is designed for 360 px first, and checked at 320, 360, 768 and 1280 px in both languages with no horizontal overflow. From 900 px, Home uses two columns, with the three jobs on the left and learning on the right. Lessons show 1, 2 or 3 columns.

## Component states
| Component | Where | States |
| --- | --- | --- |
| Voice dock | `TalkScreen.module.css` (`.dock`, `.mic`, `.ctrl`) | IDLE, PERMISSION_REQUESTED, LISTENING, PROCESSING, RESPONDING, SPEAKING, paused, INTERRUPTED, ERROR |
| Bubbles | `.you` (navy), `.samjho` (white), `.question` (saffron edge), `.feedback` (teal edge), `.safety` (danger edge + level badge), `.heardBubble` (Did I hear right? with `.yesBtn` / `.fixBtn` / `.heardEdit`) | — |
| Command chips | `.chip` inside `.chips` | — |
| Global RUKO | `GlobalRuko.tsx` | In a solid bottom bar with "Where am I?" up to 1399px, floating bottom-right above. Hidden on /ruko and in print |
| Safety badge | `.level-badge--{high_risk,suspicious,unclear,likely_safe}` | Words + icon + colour, never numbers |
| Revision timeline | `ui/RevisionTimeline.tsx` | done / current ("Now") / upcoming. It is an `<ol>`, not buttons |
| Today card | `HomeScreen.tsx` `.today-card` | due revision / next lesson / all done / loading |
| Mode chip | `ui/ModeChip.tsx`, header only | Live voice / Demo, with an explanation for screen readers |
| Buttons | `.btn--primary/secondary/accent/danger/danger-outline`, disabled | Disabled is a solid grey with a 5.86:1 label (no opacity fade) |

## Screens
- **Home:** a greeting and one line on what Samjho does. Then come the three jobs people come for: ask (the navy mic card), check a call or message (paste or screenshot), and get help now (RUKO steps, plus a direct 1930 call). Learning sits below: Today, lessons, family and the tulsi plant. On desktop the jobs are on the left and learning is on the right.
- **Check:** a calm cream page. Paste or type comes first, with a Paste button where the clipboard can be read. Voice appears only when it works, and the screenshot card only when the server has AI. The result shows the verdict card, then what to do now. The steps, 1930 and where to report always stay on screen. Why, the golden rules, sources and limits fold under "More details". A typed question gets an answer card instead of a verdict, scrolled into view.
- **Talk:** the log, with the voice dock pinned above the bottom bar. The dock shows a status pill with a coloured dot for listening, thinking and speaking. Without voice the dock is hidden and the typing box becomes the main card. Safety talk stays light; high risk shows one red RUKO banner.
- **Learn:** two short groups, "Banking basics" and "Common scam tricks". Compact cards show a label only for progress (in progress, learned), not "new" on every card.
- **Lesson:** a step tab bar (the current step is filled teal, done steps are ticked), the text, then "Check understanding". Feedback headlines are soft pills, never red.

## Tone and illustration
Flat and warm, with local objects (home, phone, passbook). No stock photos, no hackers in hoodies, no fear imagery. Copy uses the respectful તમે form, is short and never blames. **All Gujarati is DRAFT until native and banking review.**

## Writing

Use short sentences and the person's own words. Each screen says what it is for in one line. Do not use AI words such as "model", "LLM" or "confidence". New Gujarati strings are drafts until a fluent speaker reviews them (`docs/REVIEW_SHEET.csv`, `docs/GUJARATI_TO_REVIEW.md`).

## Not done yet
- There are no Figma files. The app itself is the prototype.
- Nobody from the target group has tested the redesign yet (see `docs/USER_TESTING_PLAN.md`).
- Voice states were checked in demo mode and with the browser tests' stand-in. They have not been tested on a real phone with live Sarvam audio.

