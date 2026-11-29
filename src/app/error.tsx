"use client";

import { useSettings } from "@/components/SettingsProvider";
import { StatePanel } from "@/components/companion/StatePanel";
import { getCompanionStrings } from "@/i18n/companion";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { settings } = useSettings();
  const c = getCompanionStrings(settings.language);
  return (
    <main className="page page--narrow">
      <StatePanel
        testId="error-state"
        title={c.errorTitle}
        body={c.errorBody}
        action={<button type="button" className="btn btn--primary btn--lg" onClick={reset}>{c.tryAgain}</button>}
      />
    </main>
  );
}
