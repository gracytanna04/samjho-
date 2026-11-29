"use client";

// RUKO ("stop"): a big, always-reachable safety button.
// It immediately stops any audio, runs an optional extra stop action
// (e.g. cancel recording), and shows calm, immediate safety guidance.

import { useState } from "react";
import { Hand, X } from "lucide-react";
import { stopAudio } from "@/lib/audioPlayer";
import { SAFETY_STRINGS, type SafetyLang } from "@/i18n/safety";

export function RukoButton({
  lang,
  onStop,
  className,
}: {
  lang: SafetyLang;
  onStop?: () => void;
  className?: string;
}) {
  const s = SAFETY_STRINGS[lang];
  const [open, setOpen] = useState(false);

  function handle() {
    stopAudio();
    onStop?.();
    setOpen(true);
  }

  return (
    <div className={className}>
      {open && (
        <div role="alert" aria-live="assertive" style={guidanceStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem", alignItems: "flex-start" }}>
            <strong style={{ fontSize: "1.15rem" }}>{s.rukoTitle}</strong>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" style={closeStyle}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <p style={{ margin: "0.4rem 0 0.6rem" }}>{s.rukoBody}</p>
          <a href="tel:1930" style={{ fontWeight: 700, textDecoration: "underline" }}>
            {s.report1930}
          </a>
        </div>
      )}
      <button type="button" onClick={handle} aria-label={s.rukoAria} style={buttonStyle}>
        <Hand size={26} aria-hidden="true" />
        <span>{s.ruko}</span>
      </button>
    </div>
  );
}

const buttonStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "0.6rem",
  width: "100%",
  minHeight: 60,
  padding: "0 1.5rem",
  border: "none",
  borderRadius: 18,
  background: "#C94B4B",
  color: "#fff",
  fontSize: "1.25rem",
  fontWeight: 800,
  letterSpacing: "0.06em",
  cursor: "pointer",
  boxShadow: "0 10px 24px rgba(201, 75, 75, 0.35)",
};

const guidanceStyle: React.CSSProperties = {
  marginBottom: "0.75rem",
  padding: "1rem 1.1rem",
  borderRadius: 18,
  background: "#FFF4F4",
  border: "2px solid #C94B4B",
  color: "#5B1F1F",
  boxShadow: "0 10px 24px rgba(16, 36, 58, 0.15)",
};

const closeStyle: React.CSSProperties = {
  display: "grid",
  placeItems: "center",
  width: 44,
  height: 44,
  border: "none",
  borderRadius: 12,
  background: "transparent",
  color: "inherit",
  cursor: "pointer",
  flexShrink: 0,
};
