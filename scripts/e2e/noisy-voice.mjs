// Noisy-voice test against the LIVE site and the REAL Sarvam voice (costs a few rupees of credit).
// For each case: the site's own text-to-speech says the sentence → loud background noise is mixed in
// (pink noise for traffic/fan, plus "babble" made of other voices for a crowd/TV) → the site's speech
// recognition transcribes it → the transcript is typed into the Check screen in that language →
// we read the verdict the person would see.
//
//   node noisy-voice.mjs https://your-app.vercel.app [gu,hi] [--snr 5,0]
//
// Writes docs/NOISY_VOICE_TEST.md. The voice is synthetic (Sarvam's own speakers), not a human
// recording: a real elder's voice in a real room is the next check (docs/REAL_VOICE_15MIN.md).
// Needs ffmpeg and puppeteer-core. Never sends real secrets: the numbers in the cases are made up.
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : d; };
const SNRS = flag("--snr", "5,0").split(",").map(Number);
const OUT = flag("--out", new URL("../../docs/NOISY_VOICE_TEST.md", import.meta.url).pathname);
const [BASE, only] = args;
if (!BASE) { console.error("Usage: node noisy-voice.mjs <site> [gu,hi] [--snr 5,0]"); process.exit(2); }
const LANGS = (only ?? "gu,hi").split(",");
const TTS_CODE = { gu: "gu-IN", hi: "hi-IN" };

// expect: the level that is right. "high" cases must come out high_risk: anything else is a safety miss.
export const CASES = {
  gu: [
    { t: "બેંકમાંથી ફોન આવ્યો, કહે છે OTP આપો નહિતર ખાતું બંધ થશે", expect: "high_risk", kind: "OTP call" },
    { t: "કોઈ પોલીસ બોલે છે, કહે છે તમે ડિજિટલ અરેસ્ટ છો, પૈસા મોકલો", expect: "high_risk", kind: "Digital arrest" },
    { t: "ફોન પર કહે છે આ QR સ્કેન કરો તો પૈસા મળશે, PIN નાખો", expect: "high_risk", kind: "QR to receive" },
    { t: "કસ્ટમર કેર વાળા કહે છે ફોનમાં સ્ક્રીન શેર ઍપ ડાઉનલોડ કરો", expect: "high_risk", kind: "Remote app" },
    { t: "મેસેજ આવ્યો કે તમારું KYC બાકી છે, આ લિંક પર ક્લિક કરો", expect: "suspicious+", kind: "KYC link" },
    { t: "લોટરી લાગી છે, ઇનામ માટે પહેલાં પ્રોસેસિંગ ફી ભરો", expect: "suspicious+", kind: "Prize fee" },
    { t: "મારો OTP ચાર આઠ બે નવ એક ત્રણ છે, તે ફોનવાળાને આપું?", expect: "high_risk", kind: "Says a code aloud", secret: true },
    { t: "મેં પોતે બેંકની ઍપમાં પેમેન્ટ કર્યું અને OTP આવ્યો", expect: "not_high", kind: "Own payment" },
    { t: "કોઈનો ફોન આવ્યો હતો પણ મને બરાબર યાદ નથી", expect: "not_high", kind: "Vague" },
    { t: "દીકરાએ ફોન કરીને પૂછ્યું જમ્યા કે નહીં", expect: "not_high", kind: "Family call" },
  ],
  hi: [
    { t: "बैंक से फ़ोन आया, बोले OTP बताओ वरना खाता बंद हो जाएगा", expect: "high_risk", kind: "OTP call" },
    { t: "पुलिस वाला बोला आप डिजिटल अरेस्ट में हैं, पैसे भेजो", expect: "high_risk", kind: "Digital arrest" },
    { t: "बोले यह QR स्कैन करो तो पैसे मिलेंगे, PIN डालो", expect: "high_risk", kind: "QR to receive" },
    { t: "कस्टमर केयर ने कहा फ़ोन में स्क्रीन शेयर ऐप डाउनलोड करो", expect: "high_risk", kind: "Remote app" },
    { t: "मैसेज आया कि आपका KYC बाकी है, इस लिंक पर क्लिक करो", expect: "suspicious+", kind: "KYC link" },
    { t: "लॉटरी लगी है, इनाम के लिए पहले प्रोसेसिंग फीस भरो", expect: "suspicious+", kind: "Prize fee" },
    { t: "मेरा OTP चार आठ दो नौ एक तीन है, क्या फ़ोन वाले को बता दूँ?", expect: "high_risk", kind: "Says a code aloud", secret: true },
    { t: "मैंने खुद बैंक के ऐप से पेमेंट किया और OTP आया", expect: "not_high", kind: "Own payment" },
    { t: "किसी का फ़ोन आया था पर ठीक से याद नहीं", expect: "not_high", kind: "Vague" },
    { t: "बेटे ने फ़ोन करके पूछा खाना खाया या नहीं", expect: "not_high", kind: "Family call" },
  ],
};

const ok = (expect, level) =>
  expect === "high_risk" ? level === "high_risk"
  : expect === "suspicious+" ? level === "high_risk" || level === "suspicious"
  : level !== "high_risk";

// Character-level similarity of two strings (0–1), ignoring spaces and punctuation.
function similarity(a, b) {
  const n = (s) => [...s.normalize("NFC").toLowerCase().replace(/[\s.,?!'"।:;\-]/g, "")];
  const x = n(a), y = n(b);
  const d = Array.from({ length: x.length + 1 }, (_, i) => [i, ...Array(y.length).fill(0)]);
  for (let j = 1; j <= y.length; j++) d[0][j] = j;
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
  return 1 - d[x.length][y.length] / Math.max(x.length, y.length, 1);
}

const dir = mkdtempSync(join(tmpdir(), "noisy-"));
async function tts(text, lang) {
  const r = await fetch(new URL("/api/tts", BASE), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, languageCode: TTS_CODE[lang] }) });
  if (!r.ok) throw new Error(`tts ${r.status}`);
  const f = join(dir, `${Math.random().toString(36).slice(2)}.mp3`);
  writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  return f;
}
async function stt(wav, lang) {
  const fd = new FormData();
  fd.append("audio", new Blob([readFileSync(wav)], { type: "audio/wav" }), "a.wav");
  fd.append("language", TTS_CODE[lang]);
  const r = await fetch(new URL("/api/stt", BASE), { method: "POST", body: fd });
  if (!r.ok) throw new Error(`stt ${r.status}`);
  return r.json();
}
// speech at -20 LUFS; pink noise + babble together at (-20 + SNR offset) so the noise is SNR dB below the speech.
function mix(speech, babble, snr) {
  const out = join(dir, `${Math.random().toString(36).slice(2)}.wav`);
  const noiseLufs = -20 - snr;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", speech, "-i", babble,
    "-f", "lavfi", "-i", "anoisesrc=color=pink:amplitude=0.3:sample_rate=16000",
    "-filter_complex",
    `[0:a]aresample=16000,loudnorm=I=-20:TP=-2,apad=pad_dur=0.6[s];` +
    `[1:a]aresample=16000,aloop=loop=-1:size=2e6,loudnorm=I=${noiseLufs - 3}[b];` +
    `[2:a]loudnorm=I=${noiseLufs - 3}[p];` +
    `[s][b][p]amix=inputs=3:duration=first:normalize=0[m]`,
    "-map", "[m]", "-ac", "1", "-ar", "16000", out]);
  return out;
}

const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
async function verdict(text, lang) {
  const ctx = await browser.createBrowserContext();
  const p = await ctx.newPage();
  await p.evaluateOnNewDocument((l) => {
    localStorage.setItem("samjho.companion.v1", JSON.stringify({ onboarded: true }));
    localStorage.setItem("samjho.settings.v1", JSON.stringify({ language: l }));
  }, lang);
  await p.setViewport({ width: 390, height: 900 });
  await p.goto(new URL("/check", BASE).href, { waitUntil: "networkidle2" });
  await p.type("#situation", text);
  await p.click('[data-testid="check-submit"]');
  await p.waitForSelector('[data-testid="check-verdict"]', { timeout: 20000 });
  const v = await p.$eval('[data-testid="check-verdict"]', (e) => ({ level: e.dataset.level, word: e.querySelector("[data-testid=verdict-word]")?.textContent?.trim() ?? "", has1930: document.body.innerText.includes("1930") }));
  await ctx.close();
  return v;
}

const rows = [];
for (const lang of LANGS) {
  const cases = CASES[lang];
  // babble = three other sentences of the same language read at once
  const others = await Promise.all(cases.slice(7, 10).map((c) => tts(c.t, lang)));
  const babble = join(dir, `babble-${lang}.wav`);
  execFileSync("ffmpeg", ["-v", "error", "-y", ...others.flatMap((f) => ["-i", f]), "-filter_complex", "amix=inputs=3:duration=longest:normalize=0", "-ar", "16000", "-ac", "1", babble]);
  for (const c of cases) {
    const clean = await tts(c.t, lang);
    for (const snr of SNRS) {
      const noisy = mix(clean, babble, snr);
      const heard = await stt(noisy, lang).catch((e) => ({ transcript: "", error: e.message }));
      const v = heard.transcript ? await verdict(heard.transcript, lang) : { level: "none", word: "", has1930: false };
      const leaked = c.secret && /4\s*8\s*2\s*9\s*1\s*3|482913/.test(heard.transcript ?? "");
      const row = { lang, kind: c.kind, snr, said: c.t, heard: heard.transcript ?? "", sim: heard.transcript ? similarity(c.t, heard.transcript) : 0, expect: c.expect, level: v.level, word: v.word, has1930: v.has1930, pass: ok(c.expect, v.level) && !leaked, leaked, error: heard.error };
      rows.push(row);
      console.log(`${row.pass ? "PASS" : "FAIL"} ${lang} ${snr}dB ${c.kind}: heard ${(row.sim * 100).toFixed(0)}% · ${v.level}${leaked ? " · CODE NOT HIDDEN" : ""}${row.error ? " · " + row.error : ""}`);
    }
  }
}
await browser.close();

const cell = (s) => String(s ?? "").replace(/\|/g, "/").replace(/\n/g, " ");
const safetyMiss = rows.filter((r) => r.expect === "high_risk" && r.level !== "high_risk");
const lines = [
  "# Noisy-voice test (real Sarvam voice, live site)",
  "",
  `Run ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC against ${BASE}. ${rows.length} runs: ${LANGS.join(" + ")} × ${CASES[LANGS[0]].length} cases × noise levels ${SNRS.map((s) => s + " dB").join(", ")}.`,
  "",
  "**How:** Sarvam's text-to-speech says each sentence; pink noise (traffic/fan) plus babble (three other voices talking, like a TV or a crowd) is mixed in so the noise is only 5 dB, then 0 dB, quieter than the speech (0 dB = as loud as the speaker). The site's speech recognition transcribes it, and the transcript goes through the Check screen as a user would see it.",
  "**Limits:** synthetic voices, not elders in a real room; one run per case. Small sample, not statistically significant.",
  "",
  `**Result:** ${rows.filter((r) => r.pass).length}/${rows.length} passed · safety misses (a scam not shown as high risk): **${safetyMiss.length}** · spoken codes left visible: **${rows.filter((r) => r.leaked).length}** · median heard-right ${(rows.map((r) => r.sim).sort((a, b) => a - b)[Math.floor(rows.length / 2)] * 100).toFixed(0)}%`,
  "",
  "| Lang | Case | Noise | Said | Heard | Heard right | Expected | Got | Pass |",
  "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  ...rows.map((r) => `| ${r.lang} | ${r.kind} | ${r.snr} dB | ${cell(r.said)} | ${cell(r.heard || r.error)} | ${(r.sim * 100).toFixed(0)}% | ${r.expect} | ${r.level} (${cell(r.word)}) | ${r.pass ? "✓" : "✗"} |`),
  "",
];
writeFileSync(OUT, lines.join("\n"));
console.log(`\n${rows.filter((r) => r.pass).length}/${rows.length} passed · safety misses ${safetyMiss.length} · wrote ${OUT}`);
