"use client";

// Samjho's reply when somebody typed their own question, or told us about an emergency, in a box
// that expected something else (a lesson answer, a message to check). Same words as in Talk.

import { Phone } from "lucide-react";
import { useSettings } from "./SettingsProvider";
import { ListenButton } from "./ListenButton";
import { AiNote } from "./companion/AiNote";
import { SourcesList } from "./companion/SourcesList";
import { contentLanguage } from "@/content/concepts";
import { stepSources } from "@/content/sources";
import type { Turn } from "@/engine/conversation";
import { CONVERSATION_STRINGS } from "@/i18n/conversation";
import { htmlLang } from "@/i18n/languages";

export function SideAnswer({ turn, lessonContinues = false }: { turn: Turn; lessonContinues?: boolean }) {
  const { settings } = useSettings();
  const lang = contentLanguage(settings.language);
  const s = CONVERSATION_STRINGS[lang];
  const steps = turn.safety?.safeSteps ?? [];
  // With steps on screen as a list, only the opening of the spoken text is shown above them.
  const lead = turn.safety ? (turn.safety.postIncident ? turn.safety.whyItMatters : s.neverTell) : turn.text;
  const sources = turn.sources ?? (turn.safety ? stepSources(turn.safety.stepIds) : []);
  return (
    <div className={`side-answer${turn.safety ? " side-answer--urgent" : ""}`} role={turn.safety ? "alert" : "status"} data-testid="side-answer" data-kind={turn.kind} lang={htmlLang(lang)}>
      <p>{lead}</p>
      {steps.length > 0 && <ol>{steps.map((step) => <li key={step}>{step}</li>)}</ol>}
      <ListenButton text={turn.text} compact />
      {turn.safety && (
        <a href="tel:1930" className="btn btn--danger-outline"><Phone size={18} aria-hidden="true" /> 1930</a>
      )}
      {turn.aiWritten && <AiNote />}
      <SourcesList sources={sources} />
      {lessonContinues && !turn.safety && <p className="muted">{s.backToLesson}</p>}
    </div>
  );
}
