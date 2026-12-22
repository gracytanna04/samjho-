"use client";

// The parts of a check result that come from the hybrid decision: the one-look
// verdict (STOP / CAUTION / NOT SURE / SAFE-LOOKING), who checked it, link and trick-text
// warnings, and (for screenshots) the redacted text that was read.
// Every sentence here is pre-written and reviewed; nothing is AI-written advice.

import Link from "next/link";
import { AlertTriangle, Link2Off, MessageCircleQuestion } from "lucide-react";
import type { HybridResult } from "@/engine/hybrid";
import { keepCheckedMessage } from "@/lib/checkHandoff";
import type { ScanStrings } from "@/i18n/scan";
import styles from "./check.module.css";

export function HybridDetails({ s, h, extractedText }: { s: ScanStrings; h: HybridResult; extractedText?: string }) {
  return (
    <>
      {(h.injection.injection || h.injection.falseReassurance) && (
        <section className="card">
          {h.injection.injection && <p className={styles.alertLine} data-testid="injection-warning"><AlertTriangle size={18} aria-hidden="true" /> {s.injectionWarning}</p>}
          {h.injection.falseReassurance && <p className={styles.alertLine}><AlertTriangle size={18} aria-hidden="true" /> {s.reassuranceWarning}</p>}
        </section>
      )}

      {h.links.length > 0 && (
        <section className="card" data-testid="link-findings">
          <h2 className={styles.sectionTitle}>{s.linksTitle}</h2>
          <ul className={styles.linkList}>
            {h.links.map((l) => (
              <li key={l.host}>
                <span className={styles.linkHost}><Link2Off size={18} aria-hidden="true" /> {l.host}</span>
                {l.reasons.map((r) => <span key={r}>{s.linkReason[r]}</span>)}
              </li>
            ))}
          </ul>
          <p className={styles.metaLine}>{s.linkGeneric}</p>
        </section>
      )}

      {extractedText && (
        <section className="card" data-testid="extracted-text">
          <h2 className={styles.sectionTitle}>{s.extractedTitle}</h2>
          <p className={styles.extracted}>{extractedText}</p>
        </section>
      )}

      <section className="card">
        <p className={styles.metaLine} data-testid="checked-by" data-ai={h.ai}>{s.checkedBy[h.ai]}</p>
        {h.aiRaised && <p className={styles.metaLine}>{s.aiRaised}</p>}
        <p className={styles.metaLine}>{s.notAGuarantee}</p>
        <Link
          href="/talk?from=check"
          className={`chip ${styles.followUp}`}
          data-testid="ask-follow-up"
          onClick={() => keepCheckedMessage({ text: h.assessment.redactedText, verdict: h.verdict })}
        >
          <MessageCircleQuestion size={20} aria-hidden="true" /> {s.askFollowUp}
        </Link>
      </section>
    </>
  );
}
