"use client";

import Link from "next/link";
import { Settings } from "lucide-react";
import { LogoMark } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useSettings } from "./SettingsProvider";
import { ModeChip } from "./ui/ModeChip";
import { TrustStrip } from "./companion/TrustStrip";

export function AppHeader() {
  const { t } = useSettings();
  return (
    <header className="app-header">
      <div className="app-header__inner">
        <Link href="/" className="brand" aria-label={`${t.appName}: ${t.tagline}`}>
          <LogoMark />
          <span className="brand__text">
            <span className="brand__name">SAMJHO</span>
            <span className="brand__tagline">{t.tagline}</span>
          </span>
        </Link>
        <div className="app-header__actions">
          <ModeChip />
          <LanguageSwitcher />
          <Link href="/settings" className="icon-button" aria-label={t.settings}>
            <Settings size={22} aria-hidden="true" />
          </Link>
        </div>
      </div>
      <div className="app-header__trust">
        <TrustStrip />
      </div>
    </header>
  );
}
