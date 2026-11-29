"use client";

// Family circle (opt-in): the elder can tell family what they learned.
// Text only, through the phone's own share sheet or WhatsApp. They see the
// message before it is sent; Samjho sends nothing by itself.

import { Share2 } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { getCompanionStrings } from "@/i18n/companion";

export function FamilyShare({ topic }: { topic: string }) {
  const { settings } = useSettings();
  const c = getCompanionStrings(settings.language);
  const text = c.shareLearned(topic);

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ text });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="family-share">
      <button type="button" className="btn btn--secondary" onClick={() => void share()} data-testid="family-share">
        <Share2 size={18} aria-hidden="true" /> {c.shareButton}
      </button>
      <p className="muted small">{c.shareNote}</p>
    </div>
  );
}
