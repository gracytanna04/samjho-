// A LOCAL FAKE of the Sarvam API, for tests only (this container cannot reach
// api.sarvam.ai and has no key). Everything it returns is SIMULATED.
//
//   node scripts/e2e/mock-sarvam.mjs [port]      (default 4010)
//
// TTS returns a short WAV with a private "SAMJ" chunk holding the text, so the
// mock STT can "hear" it back (lets the probe and journeys do a round trip).
// Control endpoints: POST /__mock/mode {mode: ok|down|auth|slow},
// POST /__mock/transcript {text}, GET /__mock/stats.
import http from "node:http";

const PORT = Number(process.argv[2] ?? 4010);
const EXPECT_KEY = process.env.MOCK_EXPECT_KEY ?? "";
const state = { mode: "ok", transcript: "OTP એટલે શું?", stt: 0, tts: 0, keyOk: null, lastTtsText: "", ttsModels: [], dicts: 0, translate: 0, translateChars: 0, lastTranslate: null, translateLog: [] };
// Simulated translation: English → a language gets a native-script marker word in front;
// a language → English removes it. Real wording is NOT produced (this is a fake).
const pseudoBack = new Map();
const SCRIPT_LETTERS = {
  "hi-IN": ["कखगघचछजझटठडढणतथदधनपफबभमयरलवशसह", "ािीुूेैोौ"],
  "mr-IN": ["कखगघचछजझटठडढणतथदधनपफबभमयरलवशसह", "ािीुूेैोौ"],
  "ta-IN": ["கஙசஞடணதநபமயரலவழளறன", "ாிீுூெேைொோ"],
};
/** Latin letters → consonants/vowel signs of the script; keeps glossary terms, digits, {placeholders}. */
function pseudo(text, lang) {
  const [cons, signs] = (SCRIPT_LETTERS[lang] ?? SCRIPT_LETTERS["hi-IN"]).map((x) => [...x]);
  return text.replace(/\{[^}]*\}|OTP|UPI|PIN|CVV|KYC|ATM|RUKO|Samjho|cybercrime\.gov\.in|[A-Za-z]+/g, (w) => {
    if (!/^[A-Za-z]+$/.test(w) || /^(OTP|UPI|PIN|CVV|KYC|ATM|RUKO|Samjho)$/.test(w)) return w;
    let out = "";
    for (const ch of w.toLowerCase()) {
      const c = ch.charCodeAt(0) - 97;
      out += "aeiou".includes(ch) ? (out ? signs[c % signs.length] : cons[c % cons.length] + signs[c % signs.length]) : cons[(c * 7) % cons.length];
    }
    return out + (w.length > 5 ? signs[w.length % signs.length] : "");
  });
}
const MARK = { "hi-IN": "हि", "mr-IN": "म", "bn-IN": "বা", "ta-IN": "த", "te-IN": "తె", "kn-IN": "ಕ", "pa-IN": "ਪੰ", "ml-IN": "മ", "od-IN": "ଓ" };

function wavWith(meta, seconds = 0.6) {
  const rate = 16000, n = Math.round(rate * seconds);
  const metaBuf = Buffer.from(JSON.stringify(meta));
  const pad = metaBuf.length % 2;
  const buf = Buffer.alloc(12 + 24 + 8 + metaBuf.length + pad + 8 + n * 2);
  let o = 0;
  buf.write("RIFF", o); buf.writeUInt32LE(buf.length - 8, 4); buf.write("WAVE", 8); o = 12;
  buf.write("fmt ", o); buf.writeUInt32LE(16, o + 4); buf.writeUInt16LE(1, o + 8); buf.writeUInt16LE(1, o + 10);
  buf.writeUInt32LE(rate, o + 12); buf.writeUInt32LE(rate * 2, o + 16); buf.writeUInt16LE(2, o + 20); buf.writeUInt16LE(16, o + 22); o += 24;
  buf.write("SAMJ", o); buf.writeUInt32LE(metaBuf.length, o + 4); metaBuf.copy(buf, o + 8); o += 8 + metaBuf.length + pad;
  buf.write("data", o); buf.writeUInt32LE(n * 2, o + 4); o += 8;
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(3000 * Math.sin((2 * Math.PI * 330 * i) / rate)), o + i * 2);
  return buf;
}

function readMeta(body) {
  const i = body.indexOf("SAMJ");
  if (i < 0) return null;
  const len = body.readUInt32LE(i + 4);
  try { return JSON.parse(body.subarray(i + 8, i + 8 + len).toString()); } catch { return null; }
}

const readBody = (req) => new Promise((res) => { const c = []; req.on("data", (d) => c.push(d)); req.on("end", () => res(Buffer.concat(c))); });
const send = (res, status, obj) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(obj)); };

http.createServer(async (req, res) => {
  const body = await readBody(req);
  if (req.url === "/__mock/mode") { state.mode = JSON.parse(body.toString()).mode; return send(res, 200, { ok: true }); }
  if (req.url === "/__mock/translate-flaw") { state.translateFlaw = JSON.parse(body.toString()).flaw; return send(res, 200, { ok: true }); }
  if (req.url === "/__mock/transcript") { state.transcript = JSON.parse(body.toString()).text; return send(res, 200, { ok: true }); }
  if (req.url === "/__mock/stats") return send(res, 200, state);
  if (req.url === "/__mock/reset") { Object.assign(state, { mode: "ok", stt: 0, tts: 0, keyOk: null, lastTtsText: "", ttsModels: [], translate: 0, translateChars: 0, lastTranslate: null, translateFlaw: null, translateLog: [] }); return send(res, 200, { ok: true }); }

  // Record only whether the right key arrived (never echo it).
  const key = req.headers["api-subscription-key"];
  state.keyOk = EXPECT_KEY ? key === EXPECT_KEY : Boolean(key);
  if (!key) return send(res, 403, { error: { message: "missing key" } });
  if (state.mode === "auth") return send(res, 403, { error: { message: "Invalid API key (simulated)" } });
  if (state.mode === "down") return send(res, 503, { error: { message: "Service unavailable (simulated)" } });
  if (state.mode === "slow") await new Promise((r) => setTimeout(r, 9000));

  if (req.url === "/text-to-speech") {
    state.tts++;
    const j = JSON.parse(body.toString());
    state.lastTtsText = j.text;
    state.ttsModels.push(`${j.model}/${j.speaker}/${j.language_code}`);
    return send(res, 200, { request_id: "sim", audios: [wavWith({ text: j.text, lang: j.language_code }).toString("base64")] });
  }
  if (req.url === "/speech-to-text") {
    state.stt++;
    {
      const raw = body.toString("latin1");
      const part = /name="file"; filename="([^"]+)"\r\nContent-Type: ([^\r]+)\r\n\r\n(.{4})/s.exec(raw);
      state.lastSttFile = part ? { filename: part[1], type: part[2], magic: part[3] } : null;
    }
    const lang = /name="language_code"\r\n\r\n([^\r]+)/.exec(body.toString("latin1"))?.[1] ?? "unknown";
    const meta = readMeta(body);
    const transcript = meta?.text ?? state.transcript;
    const detected = meta?.lang ?? "gu-IN";
    return send(res, 200, { request_id: "sim", transcript, language_code: lang === "unknown" ? detected : lang, ...(lang === "unknown" ? { language_probability: 0.97 } : {}) });
  }
  if (req.url === "/translate") {
    const j = JSON.parse(body.toString());
    state.translate++;
    state.translateChars += j.input.length;
    state.translateLog.push({ from: j.source_language_code, to: j.target_language_code });
    state.lastTranslate = { from: j.source_language_code, to: j.target_language_code, model: j.model, mode: j.mode, chars: j.input.length };
    if (j.input.length > 1000) return send(res, 400, { error: { message: "input too long (simulated)" } });
    let out = j.input;
    if (j.source_language_code === "en-IN") {
      out = `${MARK[j.target_language_code] ?? "?"} ${j.input}`;
      // "lossy": a bad translator that drops "never"/"don't" and spells OTP out (tests the QA and glossary checks)
      // "script": PSEUDO-LOCALISATION. Real letters of the target script at a realistic length
      // (for font and overflow checks), not a translation. Back-translation returns the original.
      if (state.translateFlaw === "script") { out = pseudo(j.input, j.target_language_code); pseudoBack.set(out, j.input); }
      if (state.translateFlaw === "lossy") out = out.replace(/\b(never|Never|don't|Don't) /g, "").replace(/\bOTP\b/g, "ஓடிபி");
    }
    else if (j.target_language_code === "en-IN" && pseudoBack.has(j.input)) out = pseudoBack.get(j.input);
    else if (j.target_language_code === "en-IN") out = j.input.replace(new RegExp(`^${MARK[j.source_language_code] ?? "\\0"}\\s*`), "");
    return send(res, 200, { request_id: "sim", translated_text: out, source_language_code: j.source_language_code });
  }
  if (req.url === "/text-to-speech/pronunciation-dictionary") { state.dicts++; return send(res, 200, { dictionary_id: "p_0000abcd" }); }
  send(res, 404, { error: "not found" });
}).listen(PORT, "127.0.0.1", () => console.log(`mock Sarvam (SIMULATED) on http://127.0.0.1:${PORT}`));
