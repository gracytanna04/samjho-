import "server-only";

// Reads ALL server environment variables once, validates them with a schema,
// and fails fast with a clear message. Falls back to VOICE_MODE=demo when the
// Sarvam key is missing or invalid, so the app still works (text + demo).
//
// RULES
//  - Server-only: `import "server-only"` makes the build fail if a browser
//    component imports this file, and src/server/boundary.test.ts checks it too.
//  - The key is never logged, returned or put in an error message, not even partly.

import { z } from "zod";

const SPEAKER_ENV = ["GU", "EN", "HI", "MR", "BN", "TA", "TE", "KN", "PA", "ML", "OD"] as const;

const EnvSchema = z.object({
  SARVAM_API_KEY: z.string().trim().optional(),
  SARVAM_STT_MODEL: z.enum(["saaras:v4", "saaras:v3"]).default("saaras:v4"),
  SARVAM_TTS_MODEL: z.enum(["bulbul:v4-flash", "bulbul:v3"]).default("bulbul:v4-flash"),
  SARVAM_TTS_FALLBACK_MODEL: z.enum(["bulbul:v3", "bulbul:v4-flash"]).default("bulbul:v3"),
  /** Who turns the recording into text. "groq" (Whisper) needs GROQ_API_KEY; Sarvam stays as the backup. */
  STT_PROVIDER: z.enum(["sarvam", "groq"]).default("sarvam"),
  GROQ_API_KEY: z.string().trim().optional(),
  GROQ_STT_MODEL: z.enum(["whisper-large-v3", "whisper-large-v3-turbo"]).default("whisper-large-v3"),
  /** Overridable only so tests can point at a local stand-in. */
  GROQ_API_BASE: z.string().url().default("https://api.groq.com/openai/v1"),
  VOICE_MODE: z.enum(["live", "demo"]).optional(),
  /** Pronunciation dictionary id from scripts/probe-languages.mjs --create-dict. */
  SARVAM_TTS_DICT_ID: z.string().regex(/^p_[0-9a-f]{8}$/, "SARVAM_TTS_DICT_ID must look like p_1234abcd").optional(),
  /** Bias STT toward banking words (saaras:v4 only). Off until the probe shows it helps. */
  SARVAM_STT_KEYTERMS: z.enum(["on", "off"]).default("off"),
  /** Base URL, overridable only so tests can point at a local mock server. */
  SARVAM_API_BASE: z.string().url().default("https://api.sarvam.ai"),
  /** Max TTS characters per day for this server instance (protects the bill). */
  SARVAM_DAILY_CHAR_BUDGET: z.coerce.number().int().positive().default(200_000),
  /** Max STT requests per day for this server instance. */
  SARVAM_DAILY_STT_BUDGET: z.coerce.number().int().positive().default(3_000),
  /** Preview languages (Hindi, Tamil, …). "off" hides them and blocks any translation. */
  SARVAM_TRANSLATE: z.enum(["on", "off"]).default("on"),
  /**
   * Password for the one-time translation run (scripts/freeze-translations.mjs sends it).
   * Without it nobody can make the server call Sarvam's translator: visitors only ever get
   * frozen (already paid for) translations. At least 16 characters. Never logged or returned.
   */
  SAMJHO_ADMIN_TOKEN: z.string().min(16).optional().catch(undefined),
  /** Max characters sent to Sarvam's translator per day for this server instance. */
  SARVAM_DAILY_TRANSLATE_BUDGET: z.coerce.number().int().positive().default(400_000),
  /** Requests per minute per IP: a family, a class or a jury on one Wi-Fi share it. /api/tts gets three times as many, because one reply is spoken in pieces. */
  RATE_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(60),
  ...Object.fromEntries(SPEAKER_ENV.map((l) => [`SARVAM_TTS_SPEAKER_${l}`, z.string().trim().min(1).optional()])),
});

export type SarvamSettings = {
  apiKey: string;
  apiBase: string;
  sttModel: "saaras:v4" | "saaras:v3";
  ttsModel: "bulbul:v4-flash" | "bulbul:v3";
  ttsFallbackModel: "bulbul:v3" | "bulbul:v4-flash";
  dictId?: string;
  keyterms: boolean;
  /** Speaker overrides by language id (e.g. "gu"). */
  speakerOverrides: Record<string, string>;
  timeoutMs: number;
};

export type ServerConfig = {
  voiceMode: "live" | "demo";
  sttProvider: "sarvam" | "groq";
  sarvam: SarvamSettings | null;
  /** Set only when STT_PROVIDER=groq and there is a usable key. */
  groqStt: { apiKey: string; apiBase: string; model: string; timeoutMs: number } | null;
  limits: { dailyChars: number; dailyStt: number; perMinute: number; dailyTranslateChars: number };
  /** Live machine translation for extra languages (needs a key). */
  /** Preview languages may be shown (live voice + not switched off). */
  translate: boolean;
  /** Set only when SAMJHO_ADMIN_TOKEN is: allows the paid one-time translation run. */
  adminToken: string | null;
  /** Human-readable setup problems (never contain secret values). */
  problems: string[];
};

/** Placeholder values people leave in .env files; treated as "no key". */
const PLACEHOLDERS = [/^your[-_]/i, /^xxx/i, /^changeme$/i, /^<.*>$/];
const usableKey = (key: string) => key.length >= 16 && !/\s/.test(key) && !PLACEHOLDERS.some((re) => re.test(key));

export function parseServerConfig(env: Record<string, string | undefined>): ServerConfig {
  const parsed = EnvSchema.safeParse(env);
  const problems: string[] = [];
  // Invalid optional settings fall back to defaults; report the VARIABLE NAME only.
  const data = parsed.success
    ? parsed.data
    : (() => {
        for (const issue of parsed.error.issues) problems.push(`${String(issue.path[0])} is invalid: ${issue.message.replace(/".*"/, "")}`);
        const clean: Record<string, string | undefined> = { ...env };
        for (const issue of parsed.error.issues) delete clean[String(issue.path[0])];
        return EnvSchema.parse(clean);
      })();

  const key = data.SARVAM_API_KEY ?? "";
  let keyOk = key.length > 0;
  if (!keyOk) problems.push("SARVAM_API_KEY is missing — add it to .env.local (voice runs in demo mode until then).");
  else if (!usableKey(key)) {
    keyOk = false;
    problems.push("SARVAM_API_KEY looks like a placeholder or is malformed — paste the real key into .env.local.");
  }

  const groqKey = data.GROQ_API_KEY ?? "";
  const useGroqStt = data.STT_PROVIDER === "groq" && usableKey(groqKey);
  if (data.STT_PROVIDER === "groq" && !useGroqStt) problems.push("STT_PROVIDER=groq needs a usable GROQ_API_KEY, so Sarvam is used.");

  const wantsDemo = data.VOICE_MODE === "demo";
  const voiceMode: "live" | "demo" = keyOk && !wantsDemo ? "live" : "demo";
  if (data.VOICE_MODE === "live" && !keyOk) problems.push("VOICE_MODE=live was requested but there is no usable key, so demo mode is used.");

  const speakerOverrides: Record<string, string> = {};
  for (const l of SPEAKER_ENV) {
    const v = (data as Record<string, unknown>)[`SARVAM_TTS_SPEAKER_${l}`];
    if (typeof v === "string" && v) speakerOverrides[l.toLowerCase()] = v;
  }

  return {
    voiceMode,
    sttProvider: useGroqStt ? "groq" : "sarvam",
    sarvam:
      voiceMode === "live"
        ? {
            apiKey: key,
            apiBase: data.SARVAM_API_BASE.replace(/\/+$/, ""),
            sttModel: data.SARVAM_STT_MODEL,
            ttsModel: data.SARVAM_TTS_MODEL,
            ttsFallbackModel: data.SARVAM_TTS_FALLBACK_MODEL,
            dictId: data.SARVAM_TTS_DICT_ID,
            keyterms: data.SARVAM_STT_KEYTERMS === "on",
            speakerOverrides,
            timeoutMs: 8_000,
          }
        : null,
    groqStt: useGroqStt ? { apiKey: groqKey, apiBase: data.GROQ_API_BASE.replace(/\/+$/, ""), model: data.GROQ_STT_MODEL, timeoutMs: 4_000 } : null,
    limits: {
      dailyChars: data.SARVAM_DAILY_CHAR_BUDGET,
      dailyStt: data.SARVAM_DAILY_STT_BUDGET,
      perMinute: data.RATE_LIMIT_PER_MINUTE,
      dailyTranslateChars: data.SARVAM_DAILY_TRANSLATE_BUDGET,
    },
    translate: voiceMode === "live" && data.SARVAM_TRANSLATE === "on",
    adminToken: voiceMode === "live" && data.SARVAM_TRANSLATE === "on" ? (data.SAMJHO_ADMIN_TOKEN ?? null) : null,
    problems,
  };
}

let cached: ServerConfig | null = null;

/** Reads process.env once per server instance. Logs setup problems once (names only, no values). */
export function getServerConfig(): ServerConfig {
  if (cached) return cached;
  cached = parseServerConfig(process.env);
  for (const p of cached.problems) console.warn(`[config] ${p}`);
  return cached;
}

/** For tests only. */
export function resetServerConfigForTests(): void {
  cached = null;
}
