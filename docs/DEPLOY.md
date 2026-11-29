# Deploy and push: prepared, NOT run

Nothing here has been run. These steps publish code and create a public site, so they wait for your "go".
Free tiers are enough (Vercel Hobby, GitHub free). Sarvam usage costs money once your free ₹100 credit is used.

## 0. Check it builds cleanly (2–3 minutes)

```
npm ci
npm run verify      # lint + types + 688 unit tests + key scan + production build
```

Verified 30 Nov 2026 on a fresh clone: `npm ci` and the production build pass with no `.env.local`.
`vercel.json` pins the server to Mumbai (`bom1`), close to your users and to Sarvam. Node 20.9+ (`engines` in package.json).

**Before you deploy, decide:** `NEXT_PUBLIC_CONTENT_GATE=strict` shows English until Gujarati is reviewed;
`preview` shows the Gujarati drafts with a "draft" label. Leave `LLM_GRADER` and `ANTHROPIC_API_KEY` unset (they cost money).
Set a monthly spend limit in the Sarvam dashboard: the server's daily budget counts per server instance, so it is a safety net, not a hard cap.

## 1. Push to GitHub

Create an **empty private** repo on github.com called `samjho` (no README), then on your Mac:

```
cd ~/Desktop/samjho
git remote add origin https://github.com/<your-username>/samjho.git
git push -u origin main
```

The pre-commit hook already blocks keys. `.env.local` is ignored by Git.

## 2. Deploy on Vercel (website, no command line needed)

1. vercel.com → **Add New → Project** → import `samjho`. Keep the defaults (Next.js is detected).
2. Before the first deploy: **Settings → Environment Variables**, add for **Production and Preview**:
   `SARVAM_API_KEY`, `VOICE_MODE=live`, `SARVAM_DAILY_CHAR_BUDGET=200000`, `SARVAM_DAILY_STT_BUDGET=3000`,
   and `NEXT_PUBLIC_CONTENT_GATE` (`strict` or `preview`, your choice; see LAUNCH_CHECKLIST.md §6).
   Optional: `SARVAM_TRANSLATE=off` hides the 9 machine-translated languages (they are on by default with a key),
   `SARVAM_DAILY_TRANSLATE_BUDGET=400000` caps translation characters per day per server instance.
3. **Deploy**. You get `https://samjho-xxxx.vercel.app`.

Or with the Vercel command line instead of the website:

```
npm i -g vercel
vercel link
vercel env add SARVAM_API_KEY production      # paste the key when asked (repeat for preview)
vercel env add VOICE_MODE production          # live
vercel env add SARVAM_DAILY_CHAR_BUDGET production
vercel --prod
```

## 3. After deploying (I can do these once you share the URL)

```
npm run check:launch -- https://samjho-xxxx.vercel.app --live
node scripts/uptime-check.mjs https://samjho-xxxx.vercel.app
node scripts/e2e/live-smoke.mjs https://samjho-xxxx.vercel.app        # judge path on the real site, real voice
```

- Open `https://…/api/health?dev=1` once: `ttsOk` and `sttOk` should be `true`.
- On GitHub: Settings → Secrets and variables → Actions → **Variables** → add `SAMJHO_URL` (turns on the uptime check).
- Print the QR from `https://…/demo` for judges.

## Domain

No custom domain is set up. Changing the domain is your call. The `*.vercel.app` address works and has HTTPS, which phones need for the microphone.

## Languages: what translation costs, and how to pay only once

Hindi, Marathi, Bengali, Tamil, Telugu, Kannada, Punjabi, Malayalam and Odia are **machine translated** by
Sarvam (`mayura:v1`) on the server, from the app's English. They show "Machine translated" in the menu and
appear only when the site has a key. Nobody has reviewed them; do not call them tested.

- **Size:** about 72,000 English characters per language (32,000 for the screens, the rest lessons and
  stories), about 644,000 for all 9. Measured by counting the app's own text, not from a Sarvam bill.
- **Cost estimate:** roughly ₹1,300 for all 9, up to about ₹2,000 with retries. An estimate from public
  pricing, not a real invoice: check your Sarvam dashboard after the first day.
- **When it is spent:** a language is translated the first time someone opens it, and a lesson the first
  time someone opens it in that language. Then the CDN keeps it for a year, so other visitors cost nothing.
- **But a new deploy clears the CDN.** To avoid paying again, freeze the translations into the code once:

```
node scripts/freeze-translations.mjs https://samjho-xxxx.vercel.app     # all 9; or: ... hi,ta
git add src/i18n/extra/frozen.json && git commit -m "Freeze machine translations"   # then push (ask first)
```

  Frozen lines cost nothing on later deploys. If an English line changes, only that line is translated again.
- **Safety:** what a person types or says in these languages is redacted (OTP, PIN, card numbers removed),
  translated to English, and judged by the same English safety rules.
- **Tested here only with a fake Sarvam** (`scripts/e2e/languages.mjs`, 19/19). The real translation has not
  been run yet; its quality is unknown until a native speaker checks it.
