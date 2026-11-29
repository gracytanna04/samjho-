# Warm daily companion ("ghar jevu")

Goal: a Gujarati-speaking elder opens Samjho, feels safe within 5 seconds, finishes a 1-minute
daily talk, and wants to come back tomorrow.

## Look
- Warm token layer on top of the brand tokens (`src/app/globals.css`): cream page `#FBF7F0`, white
  cards with `#EFE6D8` border, sandal Today card `#F3E7D3`, marigold mic `#E8A33D`, tulsi success
  `#3E8E6A` (graphics; text uses `#2F6E52`), terracotta illustration only, warm ink `#2B2118`.
- Navy `#10243A` only for the voice dock, safety check and RUKO: the colour change itself says
  "this is serious now", with the line "Let's go slowly. You are not in trouble."
- Every text/background pair is checked in `src/app/contrast.test.ts`.
- Inline SVG scenes (`src/components/scenes.tsx`): jhula on a veranda, phone + passbook + chai,
  grandmother and grandchild, diya, a growing tulsi plant, a quiet home for offline/empty states.

## Trust
- **Samjho's promise** (fixed string, tested): onboarding, Home, Settings; spoken in live mode.
- **Trust strip** in the header → `/privacy` (plain words + 30-second audio).
- **Sources** for every safety step, lesson and story (`src/content/sources.ts`); tests fail if any
  is missing. Wording never claims endorsement.
- **About** page: what it can and cannot do, draft vs reviewed. Maker name/photo and contact email
  are placeholders until provided.
- **Mic transparency**: crossed grey mic when off, "Listening…" + live waveform when on.
- **Delete everything**: Settings, with confirmation and a spoken "Everything has been deleted".
- Safety check now **reads back** what it heard (voice) before checking, shows steps first, then
  signs, sources, and 1930 / cybercrime.gov.in.

## Habit (no dark patterns)
- **Today's Talk** (`/today`): due revision → next lesson → Scam of the week. Listen / Pause / Replay,
  answer by voice or tap, celebration, "See you tomorrow" card.
- **Scam of the week**: 5 static seasonal stories (Diwali, Navratri, tax refund, electricity, parcel).
- **Kind progress**: "Days you learned this month" + a tulsi leaf per learning day. Never resets,
  never wilts, no streaks.
- **Reminders**: opt-in, OFF by default, one per day in a chosen window, "Turn off" on the
  notification. Works only for an installed PWA on Android Chrome (periodic background sync);
  elsewhere Samjho says so instead of pretending.
- **Celebration**: soft chime + diya (< 1 s, respects reduced motion) + spoken "Bahu saras!".
- **Family circle**: text-only share via share sheet/WhatsApp; a family voice note can be set to play
  once on Home (consented recording, stored only on the phone, deletable).
- **Welcome back** after 3+ days away. Never "you missed N days".
