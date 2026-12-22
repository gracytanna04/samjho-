"use client";

// A text box for answers, with an optional "answer by speaking" button.
// Speech is turned into text by the server (live mode). The user can always
// read and correct the text before submitting. Secret-looking numbers are hidden.

import { useState } from "react";
import { htmlLang } from "@/i18n/languages";
import { AlertCircle, Loader2, Mic, Send, Square } from "lucide-react";
import { useSettings } from "./SettingsProvider";
import { MicStatus } from "./companion/MicStatus";
import { useRecorder } from "@/hooks/useRecorder";
import { HttpSpeechInput } from "@/providers/browser/httpSpeech";
import { getLearningStrings } from "@/i18n/learning";
import { redactSecrets } from "@/lib/redact";
import { SpeechError, speechErrorMessage, type SpeechErrorCode } from "@/lib/speechErrors";

const stt = new HttpSpeechInput();

export function AnswerInput({
  id,
  label,
  onSubmit,
  submitLabel,
  disabled,
}: {
  id: string;
  label: string;
  onSubmit: (answer: string) => void;
  submitLabel?: string;
  disabled?: boolean;
}) {
  const { t, settings, voiceMode } = useSettings();
  const l = getLearningStrings(settings.language);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<SpeechErrorCode | null>(null);
  const [hidNumbers, setHidNumbers] = useState(false);

  const transcribe = async (blob: Blob) => {
    setBusy(true);
    try {
      if (blob.size < 1024) throw new SpeechError("empty_audio");
      const result = await stt.transcribe(blob, settings.language);
      setValue((v) => (v ? `${v} ${result.text}` : result.text));
      if (result.redacted) setHidNumbers(true);
    } catch (err) {
      setError(err instanceof SpeechError ? err.code : "provider_error");
    } finally {
      setBusy(false);
    }
  };
  const recorder = useRecorder({ endOfSpeech: true, onAutoStop: (b) => void transcribe(b) });

  async function onMic() {
    setError(null);
    if (recorder.recording) {
      await transcribe(await recorder.stop());
      return;
    }
    try {
      await recorder.start();
    } catch (err) {
      setError(err instanceof SpeechError ? err.code : "mic_unavailable");
    }
  }

  function submit() {
    const { text, redacted } = redactSecrets(value.trim());
    if (!text) return;
    if (redacted) setHidNumbers(true);
    setValue(text);
    onSubmit(text);
  }

  return (
    <div className="answer-input">
      <label htmlFor={id} className="answer-input__label">{label}</label>
      <textarea
        id={id}
        className="transcript"
        rows={3}
        maxLength={600}
        value={value}
        placeholder={l.answerPlaceholder}
        onChange={(e) => setValue(e.target.value)}
        lang={htmlLang(settings.language)}
        disabled={disabled}
      />
      {voiceMode === "live" && <MicStatus listening={recorder.recording} analyser={recorder.analyser} />}
      {busy && <p className="muted small" aria-live="polite">{l.transcribing}</p>}
      {hidNumbers && <p className="label-safe small">{t.redactedNote}</p>}
      {error && (
        <p className="error-text small" role="alert">
          <AlertCircle size={16} aria-hidden="true" /> {speechErrorMessage(error, t)}
        </p>
      )}
      <div className="row">
        {voiceMode === "live" ? (
          <button
            type="button"
            className={`btn ${recorder.recording ? "btn--danger" : "btn--secondary"}`}
            onClick={onMic}
            disabled={busy || disabled}
            aria-pressed={recorder.recording}
          >
            {busy ? <Loader2 size={18} className="spin" aria-hidden="true" /> : recorder.recording ? <Square size={16} fill="currentColor" aria-hidden="true" /> : <Mic size={18} aria-hidden="true" />}
            {recorder.recording ? l.stopRecording : l.speakAnswer}
          </button>
        ) : (
          voiceMode === "demo" && <p className="muted small">{l.voiceNeedsLive}</p>
        )}
        <button type="button" className="btn btn--primary" onClick={submit} disabled={!value.trim() || busy || recorder.recording || disabled}>
          <Send size={18} aria-hidden="true" />
          {submitLabel ?? l.submitAnswer}
        </button>
      </div>
    </div>
  );
}
