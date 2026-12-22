# Speech-to-text providers

Samjho talks to speech-to-text through one small interface (server-only, `src/server/speech/sarvam.ts`):

```ts
interface SttProvider {
  readonly name: string;
  transcribe(audio: Blob, lang: string /* "gu-IN" … or "unknown" */): Promise<SttResult>;
}
type SttResult = { transcript: string; languageCode: string | null; languageProbability?: number; ms: number };
```

`STT_PROVIDER` (env, validated in `src/server/config.ts`) picks the implementation via `createSttProvider()`.
`sarvam` (default) → `SarvamSttProvider` (Saaras v4). `groq` → `GroqSttProvider` (Whisper large-v3, `src/server/speech/groqStt.ts`). Adding a provider means: a new class
implementing `SttProvider`, a new enum value in the config schema, the same retry/redaction/error-mapping tests,
and a run of `scripts/probe-languages.mjs`-style checks for every language we advertise.

Text-to-speech is not behind this interface yet, because only Sarvam offers Gujarati voices we can use.

## Whisper on Groq (added 22 Dec 2026, off by default)

- Set `STT_PROVIDER=groq` with a `GROQ_API_KEY`. Sarvam still answers when Groq is down, over its limit, or repeats itself, and for Odia.
- **It is not the cure for a slow mic.** On the live site, Sarvam took 0.12 to 0.22 s to turn a short Gujarati clip into text (9 calls,
  synthetic voice, 22 Dec 2026). The delay people felt came from the mic not noticing that they had finished (`src/voice/vad.ts`).
- Groq's documentation listed about 100 recordings a day for each Whisper model. It does not name Gujarati, or give accuracy for it.

## Evaluated, not adopted: Wispr Flow (checked 29 Nov 2026)

| Need | Wispr Flow |
| --- | --- |
| Speech-to-text | Yes |
| Text-to-speech (Samjho speaks every lesson) | **No**, so Sarvam would still be needed |
| Open API access | **No**, access is approval-gated |
| Gujarati | **Not documented** |
| Input format | Requires 16 kHz base64 WAV (we record webm/opus in the browser; would need re-encoding) |

Decision: **not adopted.** Revisit only if API access is approved **and** Gujarati support is confirmed in writing,
then add a `WisprSttProvider` behind the interface above and run the probe before showing it to anyone.
