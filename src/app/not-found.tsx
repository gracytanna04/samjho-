"use client";

import Link from "next/link";
import { useSettings } from "@/components/SettingsProvider";
import { StatePanel } from "@/components/companion/StatePanel";
import { getCompanionStrings } from "@/i18n/companion";

export default function NotFound() {
  const { settings } = useSettings();
  const c = getCompanionStrings(settings.language);
  return (
    <main className="page page--narrow">
      <StatePanel
        testId="not-found"
        title={c.notFoundTitle}
        body={c.notFoundBody}
        action={<Link href="/" className="btn btn--primary btn--lg">{c.backHome}</Link>}
      />
    </main>
  );
}
