# Samjho architecture

Samjho is a Next.js 16 app (React 19, TypeScript). The browser does the
conversation; a few small server routes hold every secret and talk to the
speech service. Every decision about **safety** or **learning** is made by
fixed, tested rules, never by an AI model.

## The big picture

```
Browser                                              Server (Next.js routes)           Outside
──────────────────────────────────────────────────   ──────────────────────────────   ─────────────
Mic button (user presses)                            
  → AudioCaptureService (src/voice/capture.ts)       
      end-of-speech detection (src/voice/vad.ts)     
      ≤25 s pieces for long speech                   
  → HttpSpeechInput ───────────────────────────────→ /api/speech/transcribe ───────→ Sarvam Saaras v4
                                                       redacts digits before reply      (speech → text)
  → [optional] getUnderstandingHint ───────────────→ /api/understand ──────────────→ Claude (only if
                                                       redacts first, schema-checked      LLM_PROVIDER set)
  → conversation engine (src/engine/conversation.ts)
      evaluate.ts  (teach-back rubric)
      safety.ts    (13+ scam signals → level + steps)
      progress.ts  (spaced repetition 1/3/7/21 days, saved on device)
  → speakText (src/voice/speak.ts)
      split at sentence ends (chunk.ts)
      fixed lesson lines from audio cache (audioCache.ts)
      else ────────────────────────────────────────→ /api/speech/synthesize ───────→ Sarvam Bulbul v4 Flash
  → AudioPlaybackController (src/lib/audioPlayer.ts)                                      (text → speech)
      queue, prefetch next chunk, pause/resume, stop
  ← state machine (src/voice/conversationState.ts) drives every visible state
```

## Folders

| Folder | What lives there |
| --- | --- |
| `src/app` | Pages (`/`, `/talk`, `/learn`, `/learn/[concept]`, `/revise`, `/check`, `/ruko`, `/family`, `/settings`, `/design`) and API routes. |
| `src/app/api/speech/*` | `status` (live or demo, voice names, LLM on/off), `transcribe`, `synthesize`, `fixed-lines` (list for audio pre-generation). |
| `src/app/api/understand` | Optional language-model hint. Returns `{enabled:false}` unless configured. |
| `src/server` | Server-only code (`import "server-only"`): Sarvam client, validation, LLM provider. Importing it in the browser fails the build, so keys can't leak. |
| `src/engine` | Pure logic with tests: `conversation.ts`, `evaluate.ts`, `safety.ts`, `hint.ts`. No React, no network. |
| `src/voice` | Capture, end-of-speech detection, chunking, speaking, audio cache, timings, state machine. |
| `src/content` | 13 concept packs (Gujarati + English), review status, review-sheet builder. |
| `src/i18n` | All interface and spoken strings. 11 languages registered; only Gujarati and English are available. |
| `src/components` | Screens, the global RUKO button, the dev panel, UI parts. |
| `scripts` | `pregenerate-audio.mjs`, `export-review-sheet.mjs`. |

## Voice states

The UI shows only what the state machine holds, and states change only when
something real happens:

`IDLE → PERMISSION_REQUESTED → LISTENING → PROCESSING → RESPONDING → SPEAKING → IDLE`,
plus `INTERRUPTED` (Stop, RUKO, barge-in) and `ERROR` (mic denied, network,
provider). `SPEAKING` begins only when audio is actually playing.

## Conversation engine

`respond(ctx, {text, lowConfidence?, hint?}, {dueIds}) → {ctx, turns, effects}`

- Modes: idle, learning (explain → example → teach-back question → evaluate →
  adapt), revision (recall question → pass/fail → reschedule), safety.
- Voice commands: explain again, example, story, ask me a question, I don't
  understand, stop, yes/no, revise, help (Gujarati script, romanised, English).
- **Never guess:** an empty or very short transcript asks the user to repeat and
  leaves the state untouched. In safety mode, Samjho **reads back the facts it
  detected** ("You told me that someone asked you for an OTP. Is that right?")
  and waits for yes, no, or a correction before giving guidance. The Talk
  screen offers **Yes** and **Fix** (edit the description) buttons.
- Effects (`levelSeen`, `teachBack`, `recall`, `showRuko`) are applied by the screen.

## Language understanding (on when `ANTHROPIC_API_KEY` or `GROQ_API_KEY` is set)

Samjho 2.0: the AI layer is on whenever the server has `ANTHROPIC_API_KEY` or `GROQ_API_KEY` (`LLM_PROVIDER` picks one, or `off`),
and the scam check and screenshot check also use it through the hybrid decision (`src/engine/hybrid.ts`,
"AI explains, rules decide"; see the README). Keyword rules miss free-form, code-mixed or misheard speech. With a key:

1. The browser sends the transcript to `/api/understand`. The server redacts
   digit runs again, then asks the model (default `claude-haiku-5-5`, or `openai/gpt-oss-120b` on Groq, low effort,
   6 s timeout, no retries) for a structured-output JSON hint:
   `{intent, conceptId|null, command|null, safetySignals[], needsClarification}`.
2. The output is checked twice: by the Zod schema on the server, and by
   `validateHint` (unknown keys, intents, topics, commands or signals → rejected).
3. The engine uses the hint **only where the keyword rules found nothing**: a
   command the keywords missed (only when the model says it is a command, so a
   quiz answer is never swallowed), or in idle mode a topic to learn / a scam
   description to check. **The safety level always comes from `safety.ts`.**
4. Any failure, refusal or timeout (3 s on the browser side) → no hint → keyword rules.

The rules run first. Urgent words and commands never wait for the AI. The last six lines of the conversation go along, redacted, so that
"it" or "that man" can be understood.

**One intent layer** (`src/engine/intent.ts`) reads every typed or spoken text in Talk, in a lesson and in Check, before anything is graded:
money or a secret already lost → recovery steps; block a card → how to block it; somebody wants a secret now → the safety flow;
the person's own question → an answer; otherwise the lesson answer.

**Answers to anything else** (`/api/answer`, `src/content/facts.ts`, `src/engine/aiReply.ts`): the model first looks for sentences of Samjho's own
lessons that answer the question, and returns their ids; Samjho says them word for word with their source. When none fits, it writes two or three
short sentences itself, in the app language. `safeReply()` checks them on the server and again in the browser, and throws the answer away if it
hands over a secret, calls a caller or link safe, asks for a personal number, or names an unofficial phone number, website or rate. The screen
says that the AI wrote it. A possible scam is never answered this way: the rules check it. If the AI
is off, slow or out of its daily limit, Samjho says it does not know and who to ask. No program can tell whether a written answer is true, so the
answers have to be read by people.

**Lesson answers in people's own words** (`gradeAnswer()` in `src/engine/grader.ts`): the keyword rules cannot know every way to say a right thing. So
the same call returns which lesson ideas the person expressed, each with a quote, and one warm sentence about what they said. An idea counts only if
the quote is really in the answer, nothing was contradicted, and the rules found nothing unsafe and no hedging. The warm sentence is dropped when
the rules did not accept what it praises. The next question asks only for what is still missing. While Samjho has only offered an example or a
question, nothing is marked: the person is just talking.

**One call for each open question.** Groq's free plan allows 10 calls a minute and 100 a day for each model, for all visitors together. So the same
reply also says whether it was a try at the lesson question (and what was in it), a possible scam (with its warning signs) or somebody who is lost, and a second
model (`SPARE_GROQ_MODEL`) takes over when the first has used up its limit. A model that is used up is skipped for as long as Groq asks, so
nobody waits for a call that will be refused. When both are used up, the rules answer alone. A first question that somebody already asked today in
the same words gets the AI's same answer again, without a new call (`src/server/understanding/remembered.ts`).

**When an answer cannot be used.** The safety check (`src/engine/aiReply.ts`) throws away an answer that hands over a secret, vouches for a caller, names an
unknown number and so on. The AI is then told which rule it broke and may write the answer once more, which is checked in the same way. The same
happens when it calls a whole sentence unclear or names no valid lesson sentence. If there is still nothing, or the AI is busy or too slow, Samjho says
that it could not get the answer just now and invites the person to ask again. "I don't know" is kept for when there is no AI or nobody could tell what was meant. The log line
says which rule it was (`withheld_secret`, `withheld_unclear`, …), never the text.

**Limits** (`src/server/aiBudget.ts`): requests per minute, tokens per visitor per day and tokens per day for everyone. Visitors are counted
under a hash that changes daily. Counts live in memory, or in a shared Redis store if one is configured. Each call leaves one log line with
its kind, time, tokens and failure code, never any text.

The model never decides whether something is safe. Nothing it returns is stored, except answers to first questions: those stay in the server's memory
for up to a day, next to a hash of the question.

## Speech

- **Playing:** clips go straight from the audio element to the speaker (`src/lib/audioPlayer.ts`), at the speed the voice service made them (`src/voice/pace.ts`). Never
  route them through Web Audio or change their speed in the browser: on phones that can crackle. The moving bars read a decoded copy (`src/lib/audioLevels.ts`).
  One audio element plays everything, and the first tap anywhere starts it with silence: Safari blocks a new element that starts seconds after a tap.
- **STT:** Sarvam Saaras v4 REST, `mode=transcribe`, language `gu-IN` / `en-IN`.
  Recordings stop automatically ~1.2 s after the user goes quiet (energy-based
  VAD with background-noise calibration; tapping still works). Recordings up to
  60 s are cut into complete ≤25 s files; earlier pieces are transcribed while
  the user keeps talking, then joined.
- **TTS:** Bulbul v4 Flash. Text is split at sentence ends (≤280 chars); the next
  chunk is fetched while the current one plays.
- **Audio cache:** only fixed lines (lesson content, standard phrases, intro +
  lesson combinations) can be cached, keyed by `hash(model/speaker | language | text)`.
  Sources in order: pre-generated `/public/audio` files, then browser Cache
  Storage, then live TTS. Anything built from what the user said is never cached.
  "Delete all my data" also clears the audio cache.

### Evaluation: Saaras streaming (WebSocket) vs today's REST

Sarvam offers streaming STT at `wss://api.sarvam.ai/speech-to-text/ws` with
`saaras:v4`, 16 kHz PCM/WAV input, server-side VAD signals and a flush signal
(docs read 29 Nov 2026; partial-vs-final transcript behaviour is not documented there).

| | REST (current) | Streaming |
| --- | --- | --- |
| Latency after the user stops | Upload + full transcription, likely 1–2 s for a 5 s clip (to be measured, see LIVE_VOICE_TEST.md) | Transcript is mostly ready when speech ends; likely a few hundred ms |
| Browser support | Simple `fetch` with a WebM/MP4 file | Browsers can't set the `Api-Subscription-Key` header on a WebSocket, so the key would need a server relay. Audio must be converted to 16 kHz PCM in an AudioWorklet. |
| Hosting | Works on Vercel serverless | Vercel functions can't hold WebSockets; needs a separate always-on relay (e.g. a small Node service) |
| Cost | Per audio second | Per audio second (same model); plus the relay server |
| Complexity / risk | Low, tested | High: relay, reconnection, PCM pipeline, partial results UI |

**Decision:** stay on REST now, with client-side end-of-speech detection and
early transcription of long-speech pieces. Revisit streaming only if the real
measurements show STT above ~2 s for typical 3–8 s turns on 4G.

## Data and privacy

| Data | Where | Notes |
| --- | --- | --- |
| Settings, progress, test clock | `localStorage` on the device | No account, no server copy. |
| Family Voice recording | IndexedDB on the device | Consent first; delete any time. |
| Cached lesson audio | Cache Storage on the device | Fixed lesson lines only. |
| Voice timings | Memory only | Numbers only, dev panel (`?dev=1`). |
| Audio sent for transcription | Sarvam, per request | Not stored by Samjho. |
| Text and the last four conversation lines, for understanding | The LLM provider, per request, only if enabled | Digits and spoken passwords redacted first. |
| A checked message carried into Talk | `sessionStorage` of that tab | Redacted; removed as soon as Talk reads it. |
| AI use per visitor per day | Server memory, or the shared store for up to 2 days | A daily-changing hash and a number. |

Secrets: digit runs of 3+ (except 1930) are replaced with `•••` on the server
before a transcript reaches the browser, and again before any LLM call. API keys
live only in server environment variables.

## Testing

See [TESTING.md](./TESTING.md).
