# Accessibility checklist

Ratios were computed with the WCAG 2.1 relative-luminance formula (script: `/tmp/contrast.mjs`, see below) on 29 Nov 2026. "Verified" means checked in code and seen in screenshots at 360 and 1280 px in Gujarati and English. "Not verified" means no assistive technology was used.

## Contrast (text ≥ 4.5:1, large text ≥ 3:1)
| Foreground | Background | Ratio | Use | Pass |
| --- | --- | --- | --- | --- |
| #172F49 ink | #F7F5EF ivory | 12.51 | Body text | Yes |
| #172F49 ink | #FFFFFF | 13.64 | Card text | Yes |
| #5B6A7D muted | #F7F5EF ivory | 5.07 | Small secondary text | Yes |
| #5B6A7D muted | #FFFFFF | 5.52 | Secondary text on cards | Yes |
| #657487 slate | #F7F5EF ivory | 4.38 | Icons and large text only (not small text) | Large only |
| #FFFFFF | #10243A navy | 15.72 | Hero, dock | Yes |
| #BCE8D9 mint | #10243A navy | 11.74 | Hints on navy | Yes |
| #B8C4D1 | #10243A navy | 8.88 | "Never say your OTP" line | Yes |
| #8FA1B5 | #10243A navy | 5.94 | Disabled dock controls | Yes |
| #FFFFFF | #167D78 teal | 4.95 | Primary buttons | Yes |
| #10243A | #E6A23C saffron | 7.19 | Mic icon, accent buttons | Yes |
| #FFFFFF | #C94B4B danger | 4.57 | RUKO pill, danger buttons | Yes |
| #4A5868 | #E4E7EB | 5.86 | Disabled button labels (audit A14) | Yes |
| #11655F teal-text | #E3F4EE | 6.05 | Teal text on tint | Yes |
| #1D6B54 success | #E3F4EE | 5.62 | "Learned" pills | Yes |
| #8A5A12 warning-text | #FBEFD9 | 5.19 | Demo chip, draft pill, due card | Yes |
| #8F2626 | #F8DDDD | 6.62 | High-risk badge | Yes |
| #10243A | #BCE8D9 mint | 11.74 | Likely-safe badge | Yes |
| #A83B3B danger-text | #FFFFFF | 6.26 | Danger text | Yes |
| #D99A37 warning | #FFFFFF | 2.43 | Fill/border only, never text | n/a |

Before this pass, `#657487` was used for small text (4.38:1) and teal-on-tint for text (4.35:1). Both were replaced with the role tokens above.

## Targets
- [x] Buttons are at least 48px (`.btn` 52px, `.btn--sm` 48px), as are icon buttons, the back link (raised from 44px) and the header logo link (raised to 48px, audit A18).
- [x] Mic: 112px on Home, 104px in the Talk dock (96px under 480px), 96px on Check. The RUKO pill is at least 56px.
- [x] Family consent checkboxes are now 28px inside a label row of at least 52px; the whole row is clickable (A18).
- [x] RUKO safe zone: every `.page` reserves 96px plus the safe-area inset at the bottom, so the last content can always scroll clear of the pill (H5).

## Screen readers and semantics
- [x] `<html lang>` follows the chosen language (SettingsProvider). Gujarati text carries `lang="gu"`.
- [x] The mode chip includes a visually hidden explanation of demo vs live.
- [x] On Check, the result region gets focus after analysis, has a hidden heading ("Check result"), and is scrolled below the sticky header (`scroll-margin-top`).
- [x] The revision timeline is an `<ol>` with `aria-current="step"` on the current interval, and is not interactive (A19).
- [x] Talk's log is `role="log"` with `aria-live="polite"`. The dock status is `aria-live="assertive"`.
- [ ] Not verified with TalkBack, VoiceOver or NVDA. Recommended before user testing.

## Motion
- [x] `prefers-reduced-motion` disables animations and transitions globally. Waveforms only move with real audio levels.

## Known gaps
- At 360×780, the floating RUKO pill sits over the bottom of the first screen while you scroll. This is by design for a floating control; the end of each page stays clear.
- The Talk dock takes about 230px at 360px wide. The newest message is kept above it with `scroll-margin-bottom`.
