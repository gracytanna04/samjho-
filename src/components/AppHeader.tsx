"use client";

// One-row header (≤ 56 px on a 360 px phone): logo · language · menu.
// The trust line ("Your data stays on this phone") and the Live/Demo chip live
// inside the menu and in the Home footer, so the first screen is all content.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { BarChart3, HeartHandshake, Home, Info, Menu, Settings, ShieldCheck, X } from "lucide-react";
import { LogoMark } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useSettings } from "./SettingsProvider";
import { ModeChip } from "./ui/ModeChip";
import { TrustStrip } from "./companion/TrustStrip";
import { getElderStrings } from "@/i18n/elder";
import { getEasyStrings } from "@/i18n/easy";

export function AppHeader() {
  const { t, settings } = useSettings();
  const e = getElderStrings(settings.language);
  const easy = getEasyStrings(settings.language);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const onHome = pathname === "/";
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close the menu when the page changes (adjusting state during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onDown = (ev: PointerEvent) => {
      if (!rootRef.current?.contains(ev.target as Node)) setOpen(false);
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const links = [
    { href: "/", label: e.home, icon: <Home size={22} aria-hidden="true" /> },
    { href: "/my-learning", label: e.myLearning, icon: <BarChart3 size={22} aria-hidden="true" /> },
    { href: "/family", label: e.family, icon: <HeartHandshake size={22} aria-hidden="true" /> },
    { href: "/settings", label: e.settings, icon: <Settings size={22} aria-hidden="true" /> },
    { href: "/privacy", label: e.privacy, icon: <ShieldCheck size={22} aria-hidden="true" /> },
    { href: "/about", label: e.about, icon: <Info size={22} aria-hidden="true" /> },
  ];

  return (
    <header className="app-header" data-testid="app-header">
      <div className="app-header__inner" ref={rootRef}>
        <Link href="/" className={`brand${onHome ? "" : " brand--away"}`} aria-label={onHome ? `${t.appName}: ${t.tagline}` : `${easy.homeLabel}: ${t.appName}`}>
          <LogoMark />
          {/* Away from Home, the logo also says "Home" in words: a way back that needs no guessing. */}
          {!onHome && (
            <span className="brand__home" data-testid="header-home">
              <Home size={18} aria-hidden="true" /> {easy.homeLabel}
            </span>
          )}
          <span className="brand__text">
            <span className="brand__name">SAMJHO</span>
            <span className="brand__tagline">{t.tagline}</span>
          </span>
        </Link>
        <div className="app-header__actions">
          <LanguageSwitcher />
          <button
            ref={buttonRef}
            type="button"
            className="icon-button"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? e.menuClose : e.menu}
            onClick={() => setOpen((o) => !o)}
            data-testid="menu-button"
          >
            {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          </button>
        </div>
        {open && (
          <nav id={panelId} className="header-menu" aria-label={e.menu} data-testid="header-menu">
            <div className="header-menu__status">
              <ModeChip />
              <TrustStrip />
            </div>
            <ul className="header-menu__list">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="header-menu__link" aria-current={pathname === l.href ? "page" : undefined}>
                    {l.icon}
                    <span>{l.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
}
