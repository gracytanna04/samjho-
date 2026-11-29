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
