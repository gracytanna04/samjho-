# Deploy and push: prepared, NOT run

Nothing here has been run. These steps publish code and create a public site, so they wait for your "go".
Free tiers are enough (Vercel Hobby, GitHub free). Sarvam usage costs money once your free ₹100 credit is used.

## 0. Check it builds cleanly (2–3 minutes)

```
npm ci
npm run verify      # lint + types + unit tests + key scan + production build
```

Verified 30 Nov 2026 on a fresh clone: `npm ci` and the production build pass with no `.env.local`.
`vercel.json` pins the server to Mumbai (`bom1`), close to your users and to Sarvam. Node 20.9+ (`engines` in package.json).

**Before you deploy, decide:** `NEXT_PUBLIC_CONTENT_GATE=strict` shows English until Gujarati is reviewed;
`preview` shows the Gujarati drafts with a "draft" label. The AI help is off until you add `ANTHROPIC_API_KEY` or `GROQ_API_KEY`
(section 2a). Anthropic costs money, so set a spend limit there first; Groq has a small free plan.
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

## 2a. Turn on the AI (screenshots, unusual wording, answers to questions)

1. platform.claude.com → set a **monthly spend limit**, then make an API key. The limit is the only hard cap on cost.
2. Vercel → your project → **Settings → Environment Variables** → add `ANTHROPIC_API_KEY` for Preview first, marked **Sensitive**.
   Never give it a name that starts with `NEXT_PUBLIC_`: that would publish it.
3. Redeploy the preview and open the Check page. The screenshot card appears only when the server has a key.
4. Measure it before you give it to people: [AI_MEASUREMENT.md](AI_MEASUREMENT.md). Then add the key for Production.
5. Optional: Vercel → **Storage** → Upstash Redis. It sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`, and the daily limits
   (`LLM_VISITOR_DAILY_TOKENS`, `LLM_DAILY_TOKEN_BUDGET`) are then shared by all server copies instead of counted in each.

### Or use Groq's free plan

1. console.groq.com → **API Keys** → make a key. In **Settings → Data Controls**, turn on **Zero Data Retention**: otherwise Groq may keep
   some requests for up to 30 days to investigate problems or abuse.
2. Add it in Vercel as `GROQ_API_KEY` (Sensitive), then redeploy. If there is also an Anthropic key, set `LLM_PROVIDER=groq`.
3. Groq's documentation listed about **100 requests a day and 8,000 tokens a minute for each model** on 22 December 2026, for all visitors together.
   When the limit is reached, Samjho goes on with its fixed rules, and the screenshot check says it could not read the picture.
4. Optional, Whisper for the mic: `STT_PROVIDER=groq`. This also has about 100 recordings a day; after that, or if Groq fails, Sarvam takes over.
   Samjho still needs the Sarvam key, because Sarvam is its voice. See [STT_PROVIDERS.md](STT_PROVIDERS.md).

To switch the AI off at any time: `LLM_PROVIDER=off` and redeploy, or delete the key. Everything except screenshots keeps working on the rules.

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

## Languages: one-time translation, then free (round 2)

**Visitors never cause a Sarvam translation call.** The site serves only (1) lines frozen into the code,
(2) safety lines locked by hand, otherwise (3) English. Safety lines (OTP/PIN/CVV warnings, 1930, cybercrime.gov.in,
RUKO, the verdict and steps) are never machine-translated for display: until a person locks them, they show
"English / Hindi" with the Gujarati/Hindi voice. Glossary words (OTP, UPI, PIN, CVV, KYC, ATM, 1930,
cybercrime.gov.in, RUKO, Samjho) are never changed.

The menu shows Gujarati first, English second, then a **"Preview languages (machine translated)"** group, only
for languages that have been frozen. Choosing one plays: "This language is new. Ask a family member if anything is unclear."

### Run it once (asks for credit: get g's yes first)

1. In Vercel add `SAMJHO_ADMIN_TOKEN` (any random text, 16+ characters; never share it). Redeploy.
2. See the size and price first (no spending): `node scripts/freeze-translations.mjs https://<site> hi,mr,ta --estimate`
3. Run in order, with a hard stop (default ₹1,500). It stops **before** a step that could pass the limit, and resumes from
   where it stopped if you run it again:
   ```
   SAMJHO_ADMIN_TOKEN=... node scripts/freeze-translations.mjs https://<site> hi,mr,ta --budget 1500
   ```
   The rest (bn, te, kn, pa, ml, od) only after a second yes.
4. It writes `src/i18n/extra/frozen.json`, `docs/TRANSLATION_QA.md` (back-translation check: lines that lose a "never",
   change a number or a glossary word fall back to English + Hindi), and a lock sheet per language in `docs/safety-lock/`.
5. A person who reads that language ticks the safety lines that are right, then:
   `node scripts/lock-safety.mjs hi --checked-by "Initials"`
6. Commit frozen.json and locked.json, push (ask first), redeploy. Later deploys cost nothing; only changed English lines need a new run.

**Estimate:** about 117,000–120,000 characters per language including the back-translation check
(measured with the fake Sarvam in this sandbox), at ₹20 per 10,000 characters + 18% GST: **about ₹280–320 per language**,
so about ₹900–1,000 for Hindi + Marathi + Tamil. An estimate from public pricing, not an invoice: check the Sarvam dashboard.
Voice: Malayalam and Odia use `bulbul:v3`; the others `bulbul:v4-flash`.

**Tested here only with a fake Sarvam** (`languages.mjs` 21/21, `budget.mjs` with pseudo-localised text). Real translation
quality is unknown until the run above and a native speaker's check (`docs/CORE_REVIEW.csv`, Hindi/Tamil rows).
