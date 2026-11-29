"use client";

// "Where am I?" — on every screen, next to RUKO. It says which page this is
// (spoken in live mode) and offers three big choices: Home, hear this page
// again, or call family (only if the person saved a number; never automatic).

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Compass, Home, Phone, Volume2, X } from "lucide-react";
import { useSettings } from "./SettingsProvider";
import { getElderStrings, type ElderStrings } from "@/i18n/elder";
import { speakText } from "@/voice/speak";
import { stopAudio } from "@/lib/audioPlayer";

export function pageName(pathname: string, e: ElderStrings): string {
  if (e.pages[pathname]) return e.pages[pathname];
  if (pathname.startsWith("/learn/")) return e.pages.lesson;
  return e.pages["/"];
}

/** The page's own heading and first lines, for "Hear this page again". */
function pageText(): string {
  const main = document.querySelector("main");
  if (!main) return "";
  const h1 = main.querySelector("h1")?.textContent?.trim() ?? "";
  const paras = Array.from(main.querySelectorAll("p"))
    .map((p) => p.textContent?.trim() ?? "")
    .filter((x) => x.length > 12)
    .slice(0, 2);
  return [h1, ...paras].filter(Boolean).join(". ").slice(0, 600);
}

export function LostButton() {
  const { settings, voiceMode } = useSettings();
  const e = getElderStrings(settings.language);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const page = pageName(pathname, e);

  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>("h2")?.focus();
    if (voiceMode !== "live") return;
    const ctrl = new AbortController();
    void speakText(e.lostSpoken(page), settings.language, ctrl.signal).catch(() => {});
    return () => ctrl.abort();
  }, [open, voiceMode, page, e, settings.language]);

  function repeat() {
    stopAudio();
    if (voiceMode !== "live") return;
    void speakText(pageText(), settings.language).catch(() => {});
  }

  return (
    <>
      <button
        type="button"
        className="lost-button"
        aria-label={e.lostAria}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        data-testid="lost-button"
      >
        <Compass size={22} aria-hidden="true" />
        <span>{e.lost}</span>
      </button>
      {open && (
        <div className="lost-panel" role="dialog" aria-modal="false" aria-labelledby="lost-title" ref={panelRef} data-testid="lost-panel">
          <div className="lost-panel__top">
            <h2 id="lost-title" tabIndex={-1}>{e.lostYouAreOn(page)}</h2>
            <button type="button" className="icon-button" aria-label={e.lostClose} onClick={() => { stopAudio(); setOpen(false); }}>
              <X size={22} aria-hidden="true" />
            </button>
          </div>
          {voiceMode !== "live" && <p className="muted small">{e.helloDemoNote}</p>}
          <div className="lost-panel__actions">
            <Link href="/" className="btn btn--primary btn--lg" onClick={() => stopAudio()}>
              <Home size={22} aria-hidden="true" /> {e.lostHome}
            </Link>
            {voiceMode === "live" && (
              <button type="button" className="btn btn--secondary btn--lg" onClick={repeat} data-testid="lost-repeat">
                <Volume2 size={22} aria-hidden="true" /> {e.lostRepeat}
              </button>
            )}
            {settings.familyPhone ? (
              <a href={`tel:${settings.familyPhone}`} className="btn btn--secondary btn--lg" data-testid="lost-call">
                <Phone size={22} aria-hidden="true" /> {e.lostCallFamily(settings.familyName || (settings.language === "en" ? "family" : "પરિવાર"))}
              </a>
            ) : (
              <Link href="/settings#comfort" className="btn btn--ghost btn--lg">
                <Phone size={22} aria-hidden="true" /> {e.lostAddFamily}
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
