"use client";

// Small celebration after a correct teach-back: a soft chime, a diya that
// glows for under a second (no motion when "reduce motion" is on), and,
// when asked, a spoken "Bahu saras!". Never on a timer, never a badge.

import { useEffect, useState } from "react";
import { useSettings } from "../SettingsProvider";
import { Diya } from "../scenes";
import { getCompanionStrings } from "@/i18n/companion";
import { speakText } from "@/voice/speak";

const EVENT = "samjho:celebrate";

export function celebrate(opts: { speak?: boolean } = {}) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: opts }));
}

function chime() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const notes = [659.25, 987.77]; // E5 then B5: soft, bell-like
    notes.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      const t = ctx.currentTime + i * 0.14;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.65);
    });
    setTimeout(() => void ctx.close(), 1200);
  } catch {
    // no audio: the visual and text still celebrate
  }
}

export function Celebration() {
  const { settings, voiceMode } = useSettings();
  const c = getCompanionStrings(settings.language);
  const [shownAt, setShownAt] = useState(0);

  useEffect(() => {
    const on = (e: Event) => {
      const detail = (e as CustomEvent<{ speak?: boolean }>).detail ?? {};
      setShownAt(Date.now());
      chime();
      if (detail.speak && voiceMode === "live") void speakText(c.celebrate, settings.language).catch(() => {});
    };
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, [c.celebrate, settings.language, voiceMode]);

  useEffect(() => {
    if (!shownAt) return;
    const t = setTimeout(() => setShownAt(0), 1600);
    return () => clearTimeout(t);
  }, [shownAt]);

  return (
    <div className="celebration-live" aria-live="polite" data-testid="celebration">
      {shownAt ? (
        <div className="celebration" key={shownAt}>
          <Diya alt={c.celebrateAria} className="celebration__diya" />
          <p className="celebration__text">{c.celebrate}</p>
        </div>
      ) : null}
    </div>
  );
}
