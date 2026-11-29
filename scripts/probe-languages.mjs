#!/usr/bin/env node
// LIVE language probe against the real Sarvam API. Run it on YOUR computer:
//
//   npm run probe:languages                 # all 11 voiced languages + code-mixed Gujarati
//   npm run probe:languages -- --create-dict  # also create the banking pronunciation dictionary
//   npm run probe:languages -- --only gu,hi   # a subset
//
// What it does, for each language that has a Sarvam voice:
//   1. TTS a fixed 2-sentence banking line  → docs/probe/<code>.wav
//   2. STT it back with the language set, and again with "unknown" (auto-detect)
//   3. Records TTS ms, STT ms, detected language and character error rate (CER)
// Then 3 code-mixed Gujarati lines (OTP, UPI PIN, KYC, 1930), with STT keyterms off and on,
// and (if a dictionary exists) TTS with and without it.
// Writes docs/LANGUAGE_REPORT.md and src/config/live-status.json.
//
// PASS = CER < 15% AND auto-detect returns the right language.
// IMPORTANT: a TTS→STT round trip is a SMOKE TEST. It shows the pipes work and the
// voice is intelligible to Sarvam's own recogniser. It is NOT proof that real people
// (older voices, noisy rooms, accents) will be understood. Test with real speakers too.
//
// Safety: the key is read from .env.local / the environment and is NEVER printed.
// The only audio saved is the synthetic TTS output in docs/probe/ (no human audio).
// If SARVAM_API_BASE points anywhere other than api.sarvam.ai, results are labelled
// SIMULATED and live-status.json is NOT touched.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const only = (args.find((a, i) => args[i - 1] === "--only") ?? "").split(",").filter(Boolean);
const createDict = args.includes("--create-dict");

// ---------- env (never printed)
function loadEnvLocal() {
  const p = join(ROOT, ".env.local");
  if (!existsSync(p)) return {};
  const out = {};
  for (const line of readFileSync(p, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*["']?([^"'#\r\n]*?)["']?\s*(#.*)?$/);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}
const fileEnv = loadEnvLocal();
const env = (k, d = "") => (process.env[k] ?? fileEnv[k] ?? d).trim();
const KEY = env("SARVAM_API_KEY");
const BASE = env("SARVAM_API_BASE", "https://api.sarvam.ai").replace(/\/+$/, "");
const STT_MODEL = env("SARVAM_STT_MODEL", "saaras:v4");
const TTS_MODEL = env("SARVAM_TTS_MODEL", "bulbul:v4-flash");
const FALLBACK = env("SARVAM_TTS_FALLBACK_MODEL", "bulbul:v3");
let DICT_ID = env("SARVAM_TTS_DICT_ID");
const REAL = /^https:\/\/api\.sarvam\.ai$/.test(BASE);

if (!KEY) {
  console.error("SARVAM_API_KEY is missing — add it to .env.local (see README → Connect your Sarvam key).");
  process.exit(1);
}
console.log(`Probe target: ${REAL ? "REAL Sarvam API" : "SIMULATED (" + BASE + ")"} · key: present (not shown)`);

// ---------- test data (translations are DRAFT; reviewed by native speakers later)
const LANGS = [
  ["gu", "gu-IN", "bulbul:v4-flash", "pooja_gu_conversational", "તમારો ગુપ્ત નંબર ક્યારેય કોઈને ન કહો. તમારી બેંક ક્યારેય ફોન પર તે નહીં માગે."],
  ["en", "en-IN", "bulbul:v4-flash", "sanchita_en_companion", "Never tell anyone your secret number. Your bank will never ask for it on the phone."],
  ["hi", "hi-IN", "bulbul:v4-flash", "roopa_hi_companion", "अपना गुप्त नंबर कभी किसी को न बताएं। आपका बैंक फ़ोन पर कभी यह नहीं मांगेगा।"],
  ["mr", "mr-IN", "bulbul:v4-flash", "ishita_mr_conversational", "तुमचा गुप्त क्रमांक कधीही कोणालाही सांगू नका. तुमची बँक फोनवर तो कधीच मागणार नाही."],
  ["bn", "bn-IN", "bulbul:v4-flash", "roopa_bn_conversational", "আপনার গোপন নম্বর কখনও কাউকে বলবেন না। আপনার ব্যাংক কখনও ফোনে এটা চাইবে না।"],
  ["ta", "ta-IN", "bulbul:v4-flash", "gokul_ta_narration", "உங்கள் ரகசிய எண்ணை யாரிடமும் ஒருபோதும் சொல்லாதீர்கள். உங்கள் வங்கி அதை தொலைபேசியில் ஒருபோதும் கேட்காது."],
  ["te", "te-IN", "bulbul:v4-flash", "kavitha_te_conversation", "మీ రహస్య సంఖ్యను ఎవరికీ ఎప్పుడూ చెప్పకండి. మీ బ్యాంక్ ఫోన్‌లో దాన్ని ఎప్పుడూ అడగదు."],
  ["kn", "kn-IN", "bulbul:v4-flash", "chaitra_kn_conversation", "ನಿಮ್ಮ ರಹಸ್ಯ ಸಂಖ್ಯೆಯನ್ನು ಯಾರಿಗೂ ಎಂದಿಗೂ ಹೇಳಬೇಡಿ. ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಅದನ್ನು ಫೋನ್‌ನಲ್ಲಿ ಎಂದಿಗೂ ಕೇಳುವುದಿಲ್ಲ."],
  ["pa", "pa-IN", "bulbul:v4-flash", "anand_pa_conversation", "ਆਪਣਾ ਗੁਪਤ ਨੰਬਰ ਕਦੇ ਕਿਸੇ ਨੂੰ ਨਾ ਦੱਸੋ। ਤੁਹਾਡਾ ਬੈਂਕ ਫ਼ੋਨ 'ਤੇ ਇਹ ਕਦੇ ਨਹੀਂ ਮੰਗੇਗਾ।"],
  ["ml", "ml-IN", "bulbul:v3", "kavya", "നിങ്ങളുടെ രഹസ്യ നമ്പർ ആരോടും ഒരിക്കലും പറയരുത്. നിങ്ങളുടെ ബാങ്ക് ഫോണിൽ അത് ഒരിക്കലും ചോദിക്കില്ല."],
  ["od", "od-IN", "bulbul:v3", "shreya", "ଆପଣଙ୍କ ଗୋପନ ନମ୍ବର କାହାକୁ କେବେ କୁହନ୍ତୁ ନାହିଁ। ଆପଣଙ୍କ ବ୍ୟାଙ୍କ ଫୋନରେ ଏହା କେବେ ମାଗିବ ନାହିଁ।"],
].map(([id, code, model, speaker, line]) => ({ id, code, model: model === "bulbul:v3" ? FALLBACK : TTS_MODEL, speaker, line }))
 .filter((l) => !only.length || only.includes(l.id));

const CODE_MIXED = [
  { text: "મારા ફોન પર OTP આવ્યો છે, બેંક વાળા માંગે છે.", terms: ["OTP"] },
  { text: "UPI PIN નાખવાથી પૈસા જાય છે, આવે નહીં.", terms: ["UPI", "PIN"] },
  { text: "KYC update માટે link આવી છે, શું કરું? 1930 પર ફોન કરું?", terms: ["KYC", "1930"] },
];
const banking = JSON.parse(readFileSync(join(ROOT, "src/config/banking-terms.json"), "utf8"));

// ---------- helpers
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function call(path, init, tries = 2) {
  for (let i = 0; i < tries; i++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch(BASE + path, { ...init, headers: { ...(init.headers ?? {}), "api-subscription-key": KEY }, signal: controller.signal });
      if (res.ok) return res;
      if (res.status === 401 || res.status === 403) throw new Error(`HTTP ${res.status}: the key was rejected (check SARVAM_API_KEY)`);
      if (i + 1 < tries && (res.status === 429 || res.status >= 500)) { await sleep(res.status === 429 ? 1500 : 400); continue; }
      throw new Error(`HTTP ${res.status}`); // provider text deliberately not printed (could echo input)
    } catch (e) {
      if (e.name === "AbortError" && i + 1 < tries) continue;
      throw e.name === "AbortError" ? new Error("timeout") : e;
    } finally {
      clearTimeout(timer);
    }
  }
}

async function tts(text, code, model, speaker, dictId) {
  const t0 = performance.now();
  const res = await call("/text-to-speech", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ text, language_code: code, model, speaker, pace: 0.9, speech_sample_rate: 16000, output_audio_codec: "wav", ...(dictId ? { dict_id: dictId } : {}) }),
  });
  const data = await res.json();
  return { audio: Buffer.from(data.audios[0], "base64"), ms: Math.round(performance.now() - t0) };
}

async function stt(audio, languageCode, keyterms) {
  const form = new FormData();
  form.append("file", new Blob([audio], { type: "audio/wav" }), "probe.wav");
  form.append("model", STT_MODEL);
  form.append("mode", "transcribe");
  form.append("language_code", languageCode);
  if (keyterms) form.append("keyterms", JSON.stringify(banking.keyterms));
  const t0 = performance.now();
  const data = await (await call("/speech-to-text", { method: "POST", body: form })).json();
  return { transcript: String(data.transcript ?? ""), languageCode: data.language_code ?? null, probability: data.language_probability ?? null, ms: Math.round(performance.now() - t0) };
}

const ZEROS = [0x0966, 0x09e6, 0x0a66, 0x0ae6, 0x0b66, 0x0be6, 0x0c66, 0x0ce6, 0x0d66];
function norm(s) {
  return [...s.normalize("NFC").toLowerCase()]
    .map((c) => { const cp = c.codePointAt(0); const z = ZEROS.find((z) => cp >= z && cp <= z + 9); return z ? String(cp - z) : c; })
    .join("")
    .replace(/[\p{P}\p{S}\s‌‍]+/gu, "");
}
function cer(ref, hyp) {
  const a = [...norm(ref)], b = [...norm(hyp)];
  if (!a.length) return b.length ? 1 : 0;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length] / a.length;
}
function termHits(terms, transcript) {
  const t = transcript.toLowerCase().replace(/\s+/g, "");
  return terms.filter((term) => {
    const spellings = [term, ...Object.values(banking.pronunciations).map((m) => m[term]).filter(Boolean)];
    return spellings.some((sp) => t.includes(sp.toLowerCase().replace(/\s+/g, "")));
  }).length;
}
const median = (xs) => { const s = xs.filter((x) => Number.isFinite(x)).sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
const pct = (x) => (x == null ? "—" : `${(x * 100).toFixed(1)}%`);

// ---------- optional: pronunciation dictionary
if (createDict) {
  const form = new FormData();
  form.append("file", new Blob([JSON.stringify({ pronunciations: banking.pronunciations })], { type: "application/json" }), "samjho-banking.json");
  try {
    const data = await (await call("/text-to-speech/pronunciation-dictionary", { method: "POST", body: form }, 1)).json();
    DICT_ID = data.dictionary_id;
    console.log(`Pronunciation dictionary created: ${DICT_ID}  → add SARVAM_TTS_DICT_ID=${DICT_ID} to .env.local`);
  } catch (e) {
    console.log(`Could not create the pronunciation dictionary: ${e.message}`);
  }
}

// ---------- run
mkdirSync(join(ROOT, "docs/probe"), { recursive: true });
const rows = [];
for (const l of LANGS) {
  const row = { ...l, ttsMs: null, sttMs: null, sttAutoMs: null, transcript: "", cer: null, detected: null, probability: null, error: null, status: "failed" };
  try {
    const out = await tts(l.line, l.code, l.model, l.speaker, DICT_ID || undefined);
    row.ttsMs = out.ms;
    writeFileSync(join(ROOT, `docs/probe/${l.id}.wav`), out.audio);
    const fixed = await stt(out.audio, l.code, false);
    row.sttMs = fixed.ms; row.transcript = fixed.transcript; row.cer = cer(l.line, fixed.transcript);
    const auto = await stt(out.audio, "unknown", false);
    row.sttAutoMs = auto.ms; row.detected = auto.languageCode; row.probability = auto.probability;
    row.status = row.cer < 0.15 && row.detected === l.code ? "passed" : "failed";
  } catch (e) {
    row.error = e.message;
  }
  rows.push(row);
  console.log(`${l.id.padEnd(3)} ${row.status.toUpperCase().padEnd(6)} CER ${pct(row.cer).padStart(6)}  detected ${row.detected ?? "—"}  TTS ${row.ttsMs ?? "—"}ms  STT ${row.sttMs ?? "—"}ms${row.error ? "  error: " + row.error : ""}`);
}

const mixed = [];
if (!only.length || only.includes("gu")) {
  for (const [i, m] of CODE_MIXED.entries()) {
    const r = { ...m, cerOff: null, cerOn: null, hitsOff: null, hitsOn: null, cerDict: null, error: null, transcriptOff: "", transcriptOn: "" };
    try {
      const plain = await tts(m.text, "gu-IN", TTS_MODEL, "pooja_gu_conversational");
      writeFileSync(join(ROOT, `docs/probe/gu-mixed-${i + 1}.wav`), plain.audio);
      const off = await stt(plain.audio, "gu-IN", false);
      const on = STT_MODEL === "saaras:v4" ? await stt(plain.audio, "gu-IN", true) : null;
      Object.assign(r, { cerOff: cer(m.text, off.transcript), hitsOff: termHits(m.terms, off.transcript), transcriptOff: off.transcript });
      if (on) Object.assign(r, { cerOn: cer(m.text, on.transcript), hitsOn: termHits(m.terms, on.transcript), transcriptOn: on.transcript });
      if (DICT_ID) {
        const withDict = await tts(m.text, "gu-IN", TTS_MODEL, "pooja_gu_conversational", DICT_ID);
        writeFileSync(join(ROOT, `docs/probe/gu-mixed-${i + 1}-dict.wav`), withDict.audio);
        r.cerDict = cer(m.text, (await stt(withDict.audio, "gu-IN", false)).transcript);
      }
    } catch (e) {
      r.error = e.message;
    }
    mixed.push(r);
    console.log(`mixed ${i + 1}: CER keyterms off ${pct(r.cerOff)} / on ${pct(r.cerOn)} · banking words heard ${r.hitsOff ?? "—"}→${r.hitsOn ?? "—"} of ${m.terms.length}${r.error ? "  error: " + r.error : ""}`);
  }
}

// ---------- report
const now = new Date().toISOString();
const label = REAL ? "REAL run against api.sarvam.ai" : `SIMULATED run against ${BASE} — NOT real results`;
const ttsMed = median(rows.map((r) => r.ttsMs));
const sttMed = median(rows.map((r) => r.sttMs));
const lines = [
  `# Samjho language report`,
  ``,
  `**${label}** · ${now} · STT ${STT_MODEL} · TTS ${TTS_MODEL} (fallback ${FALLBACK}) · dictionary ${DICT_ID || "none"}`,
  ``,
  `> This is a TTS→STT round-trip **smoke test**: Sarvam's voice is fed to Sarvam's recogniser. It proves the`,
  `> pipeline works and the voice is intelligible to a machine. It is **not** proof that real people, older voices,`,
  `> noisy rooms or strong accents will be understood. Test with real speakers before advertising a language.`,
  `> Pass = CER < 15% **and** auto-detect returns the right language. Test sentences are DRAFT translations.`,
  ``,
  `| Lang | Model / speaker | Result | CER | Auto-detected | Prob. | TTS ms (first audio) | STT ms | Note |`,
  `| --- | --- | --- | --- | --- | --- | --- | --- | --- |`,
  ...rows.map((r) => `| ${r.id} | ${r.model} / ${r.speaker} | ${r.status === "passed" ? "✅ passed" : "❌ failed"} | ${pct(r.cer)} | ${r.detected ?? "—"} | ${r.probability != null ? r.probability.toFixed(2) : "—"} | ${r.ttsMs ?? "—"} | ${r.sttMs ?? "—"} | ${r.error ?? ""} |`),
  ``,
  `Median TTS (= first audio, non-streaming) **${ttsMed ?? "—"} ms** · median STT **${sttMed ?? "—"} ms**.`,
  ``,
  `## Code-mixed Gujarati (banking words)`,
  ``,
  `| Line | CER keyterms off | CER keyterms on | Banking words heard (off → on) | CER with dictionary |`,
  `| --- | --- | --- | --- | --- |`,
  ...mixed.map((m) => `| ${m.text} | ${pct(m.cerOff)} | ${pct(m.cerOn)} | ${m.hitsOff ?? "—"} → ${m.hitsOn ?? "—"} of ${m.terms.length} | ${pct(m.cerDict)} |`),
  ``,
  `Turn on \`SARVAM_STT_KEYTERMS=on\` only if the "on" column is clearly better. The dictionary only changes how`,
  `words are *spoken*; listen to docs/probe/gu-mixed-*-dict.wav to judge it (CER can't measure pronunciation).`,
  ``,
  `Audio files: docs/probe/<code>.wav (synthetic voices only, no human audio).`,
  ``,
];
const reportPath = REAL ? "docs/LANGUAGE_REPORT.md" : "docs/probe/SIMULATED_REPORT.md";
writeFileSync(join(ROOT, reportPath), lines.join("\n"));
console.log(`\nReport: ${reportPath}`);

if (REAL) {
  const p = join(ROOT, "src/config/live-status.json");
  const prev = JSON.parse(readFileSync(p, "utf8"));
  const results = { ...(prev.results ?? {}) };
  for (const r of rows) results[r.id] = r.status;
  writeFileSync(p, JSON.stringify({ note: prev.note, ranAt: now, sttModel: STT_MODEL, ttsModel: TTS_MODEL, results }, null, 2) + "\n");
  console.log("Updated src/config/live-status.json (rebuild the app to apply).");
} else {
  console.log("SIMULATED: src/config/live-status.json was NOT changed.");
}
