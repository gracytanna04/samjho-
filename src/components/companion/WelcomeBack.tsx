"use client";

// Returning after 3+ days: "Welcome back! Let's pick up where you left off".
// Never "You missed 5 days". No counts of missed days anywhere.

import { X } from "lucide-react";
import { getElderStrings } from "@/i18n/elder";
import { useSettings } from "../SettingsProvider";
import { useCompanion } from "../CompanionProvider";
import { getCompanionStrings } from "@/i18n/companion";

export function WelcomeBack() {
  const { settings } = useSettings();
  const c = getCompanionStrings(settings.language);
  const { welcomeBack, dismissWelcomeBack } = useCompanion();
  if (!welcomeBack) return null;
  return (
    <div className="welcome-back" role="status" data-testid="welcome-back">
      <p>{c.welcomeBack}</p>
      <button type="button" className="icon-button" onClick={dismissWelcomeBack} aria-label={getElderStrings(settings.language).close}>
        <X size={20} aria-hidden="true" />
      </button>
    </div>
  );
}
