"use client";

// Shows a family summary from the link's "#" part (never sent to a server).

import { useEffect, useState } from "react";
import { htmlLang } from "@/i18n/languages";
import Link from "next/link";
import { Users } from "lucide-react";
import { readSummaryHash, type SummaryView } from "@/lib/familyLink";
import { getBackupStrings } from "@/i18n/backup";

export function FamilySummaryView() {
  const [view, setView] = useState<SummaryView | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the URL fragment once on the client
    setView(readSummaryHash(window.location.hash, new Date()));
  }, []);
  const b = getBackupStrings(view?.ok ? view.lang : "gu");
  const bEn = getBackupStrings("en");

  return (
    <main className="page page--narrow">
      <section className="card" aria-live="polite">
        <h1 className="card__title"><Users size={22} aria-hidden="true" /> {b.summaryTitle}</h1>
        {view === null ? null : view.ok ? (
          <>
            <pre className="summary-text" lang={htmlLang(view.lang)}>{view.text}</pre>
            <p className="muted small">{b.summaryExpires(new Date(view.expiresAt).toLocaleDateString(view.lang === "gu" ? "gu-IN" : "en-IN", { day: "numeric", month: "long" }))}</p>
            <p className="muted small">{b.summaryAbout}</p>
          </>
        ) : (
          <>
            <p>{view.reason === "expired" ? b.summaryExpired : view.reason === "invalid" ? b.summaryInvalid : b.summaryMissing}</p>
            <p className="muted small" lang="en">{view.reason === "expired" ? bEn.summaryExpired : view.reason === "invalid" ? bEn.summaryInvalid : bEn.summaryMissing}</p>
          </>
        )}
        <Link href="/" className="btn btn--secondary">{b.openSamjho}</Link>
      </section>
    </main>
  );
}
