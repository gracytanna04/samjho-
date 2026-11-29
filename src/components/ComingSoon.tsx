"use client";

import Link from "next/link";
import type { UiStrings } from "@/i18n/ui";
import { useSettings } from "./SettingsProvider";

/** Placeholder screen for features that are planned but not built yet. */
export function ComingSoon({ titleKey }: { titleKey: keyof UiStrings }) {
  const { t } = useSettings();
  return (
    <main className="screen">
      <h1>{t[titleKey]}</h1>
      <div className="coming-soon">
        <h2>{t.comingSoonTitle}</h2>
        <p>{t.comingSoonBody}</p>
      </div>
      <Link href="/" className="back-button">← {t.back}</Link>
    </main>
  );
}
