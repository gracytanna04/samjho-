"use client";

import { ActionButton } from "./ActionButton";
import { LanguageSelector } from "./LanguageSelector";
import { useSettings } from "./SettingsProvider";

export function HomeScreen() {
  const { t } = useSettings();
  return (
    <main className="screen">
      <header className="home-header">
        <div>
          <h1>{t.appName}</h1>
          <p className="tagline">{t.tagline}</p>
        </div>
        <LanguageSelector />
      </header>

      <nav className="actions" aria-label={t.appName}>
        <ActionButton href="/learn" icon="📘" label={t.learn} hint={t.learnHint} />
        <ActionButton href="/check" icon="🛡️" label={t.check} hint={t.checkHint} />
        <ActionButton href="/revise" icon="🔁" label={t.revise} hint={t.reviseHint} />
        <ActionButton href="/family" icon="💬" label={t.family} hint={t.familyHint} badge={t.optional} />
      </nav>

      <p className="safety-promise">🔒 {t.safetyPromise}</p>
    </main>
  );
}
