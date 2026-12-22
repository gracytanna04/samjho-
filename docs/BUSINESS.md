# Market positioning and business model (draft)

## Who pays

People with low financial literacy will not pay for a safety app, and should not have to. The people who benefit from fewer frauds and better-informed customers can:

| Partner | Why they care | What they get |
| --- | --- | --- |
| Banks, co-operative banks, payment banks | Fraud losses, complaint handling, RBI's push on customer awareness | Samjho offered to their customers with their name and verified helpline |
| Mobile network operators | SIM-swap and "TRAI" scams on their network | A safety companion for senior / prepaid plans |
| Pension offices, EPFO-style bodies | Pension and life-certificate scams aimed at their members | Awareness lessons tied to their real processes |
| Senior citizens' associations, NGOs, financial-literacy programmes | Their mission | Free deployment, the study kit, usage counts |

**Model: B2B2C white label.** The partner offers "Samjho, offered by <partner>". Samjho's name, rules and reviewed text stay the same,
so safety advice is never changed by a partner's marketing.

## What exists in the code today

- `NEXT_PUBLIC_PARTNER_NAME / _HELPLINE / _URL` (src/config/brand.ts): partner name, verified helpline and link on the About screen.
- Language configuration: Gujarati and English reviewed; 9 more languages through frozen, checked translations.
- Content workflow with human approval (Scam of the week: `npm run weekly:draft`, `npm run weekly:approve`).
- Privacy-safe counts only: feedback yes/no counts on the device; AI call counts on the server. No user content.

## Not built yet (on purpose)

Partner admin portal, per-partner analytics dashboards, partner-specific lessons, SSO, billing. These come after a pilot shows people
understand and trust the warnings.

## Rough running costs (estimates, not measured)

- AI: Claude Haiku 5.5 lists at $0.10 / $0.50 per million input / output tokens (Anthropic price list, cached 2026-11-03).
  A text check sends roughly 1,000 to 2,000 tokens; a screenshot roughly 2,000 to 3,000. Measure real numbers with `/api/health?dev=1`
  and `npm run eval:compare` before quoting a price per user.
- Voice: Sarvam speech-to-text and text-to-speech, reduced by on-device caching of fixed lines (lessons and safety explanations).
- Hosting: a single Next.js deployment (Vercel or Docker).
