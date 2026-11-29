"use client";

// "Where this comes from": public sources for a safety tip.
// Samjho is NOT endorsed by these organisations; they are cited as sources only.

import { ExternalLink, Phone } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { getCompanionStrings } from "@/i18n/companion";
import type { Source } from "@/content/sources";

export function SourcesList({ sources, tone = "light" }: { sources: Source[]; tone?: "light" | "dark" }) {
  const { settings } = useSettings();
  const c = getCompanionStrings(settings.language);
  if (sources.length === 0) return null;
  return (
    <details className={`sources sources--${tone}`} data-testid="sources">
      <summary>{c.sourcesTitle}</summary>
      <ul>
        {sources.map((s) => (
          <li key={s.id}>
            <a href={s.url} {...(s.url.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {s.url.startsWith("tel:") ? <Phone size={16} aria-hidden="true" /> : <ExternalLink size={16} aria-hidden="true" />}
              <span>{s.name}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="sources__note">{c.sourcesNote}</p>
    </details>
  );
}
