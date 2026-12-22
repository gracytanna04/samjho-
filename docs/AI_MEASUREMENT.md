# The AI, measured

**Not measured yet.** No run has been made with a real key, so nothing is known about how well, how fast or how reliably the AI
works in Samjho. Every AI test so far used a stand-in server. A real run replaces this page.

## Run it from GitHub (nothing to install)

1. Make a key at <https://platform.claude.com> → API keys, and set a small monthly spend limit there first.
2. In the GitHub repository: **Settings → Secrets and variables → Actions → New repository secret**. Name `ANTHROPIC_API_KEY`, value: the key.
   Never put the key in a file, a pull request or a chat.
   With a Groq key instead (`GROQ_API_KEY`), a smaller sample runs slowly to stay inside the free plan, and uses up most of that day's calls.
3. Open the pull request and add the label **`measure-ai`** (create the label the first time). To run it again, remove the label and add it back.
4. After a few minutes open **Checks → measure-ai → Summary** to read both reports. They are also attached there as a download.

## Run it on a computer

```
ANTHROPIC_API_KEY=… EVAL_LIVE_AI=1 npm run eval:live
ANTHROPIC_API_KEY=… EVAL_LIVE_AI=1 npm run eval:compare
```

## What it measures

| AI job | Inputs | Result |
| --- | --- | --- |
| Reading a screenshot | 48 messages drawn as phone pictures | words read correctly; scams recognised and false alarms compared with the same messages as text |
| Understanding a pasted message | 94 messages, plus every message set in `eval:compare` | recognised, unsure, missed and false alarms, rules only against rules + AI |
| A second opinion on a lesson answer | 90 answers | good answers passed, extra questions asked; an unsafe answer may never pass because of the AI |
| Finding an answer in the lessons | 26 questions in English, Gujarati and mixed language | right sentence first, and "I don't know" when the lessons have no answer |

For each job it also gives failures by cause, the time taken, how often the reply came before the app stops waiting (3 seconds, or 15 for a
picture), tokens and cost. Both commands make about 750 calls in total. With Claude Haiku 5.5 that should cost well under one US dollar
(an estimate from list prices; the report states the real cost).
