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
Today the only allowed value is `sarvam` → `SarvamSttProvider` (Saaras v4). Adding a provider means: a new class
implementing `SttProvider`, a new enum value in the config schema, the same retry/redaction/error-mapping tests,
and a run of `scripts/probe-languages.mjs`-style checks for every language we advertise.

Text-to-speech is not behind this interface yet, because only Sarvam offers Gujarati voices we can use.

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
