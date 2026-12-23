"use client";

// Shown under a reply that the AI wrote itself, so nobody takes it for a checked lesson.

import { useSettings } from "../SettingsProvider";
import { getCompanionStrings } from "@/i18n/companion";

export function AiNote() {
  const { settings } = useSettings();
  return <p className="sources__note" data-testid="ai-note">{getCompanionStrings(settings.language).aiNote}</p>;
}
