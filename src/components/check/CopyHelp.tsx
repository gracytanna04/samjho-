"use client";

// "How do I copy a message?" in three pictures, for people who have never
// copied text on a phone. Folded by default so it never pushes the box down.

import { ListenButton } from "../ListenButton";
import { getEasyStrings } from "@/i18n/easy";
import styles from "./CopyHelp.module.css";

function StepArt({ step }: { step: 0 | 1 | 2 }) {
  return (
    <svg viewBox="0 0 80 96" className={styles.art} aria-hidden="true" focusable="false">
      <rect x="10" y="4" width="60" height="88" rx="10" fill="#10243a" />
      <rect x="15" y="12" width="50" height="72" rx="5" fill="#fffaf1" />
      {step === 0 && (
        <>
          <rect x="20" y="22" width="34" height="14" rx="7" fill="#f2a07b" />
          <rect x="20" y="42" width="28" height="10" rx="5" fill="#e9e1d2" />
          {/* finger pressing and holding: rings around the touch */}
          <circle cx="40" cy="29" r="11" fill="none" stroke="#e8a33d" strokeWidth="2.5" opacity="0.8" />
          <circle cx="40" cy="29" r="17" fill="none" stroke="#e8a33d" strokeWidth="2" opacity="0.4" />
          <path d="M40 31c0-3 4-3 4 0v14c3-2 7 0 7 3v12c0 6-5 10-11 10s-10-4-10-10v-8c0-3 4-3 4 0" fill="#f6d2b4" stroke="#8a5a3c" strokeWidth="2" strokeLinejoin="round" />
        </>
      )}
      {step === 1 && (
        <>
          <rect x="20" y="40" width="34" height="14" rx="7" fill="#f2a07b" />
          <rect x="18" y="20" width="44" height="16" rx="8" fill="#10243a" />
          <text x="40" y="31.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff">Copy</text>
          <circle cx="40" cy="28" r="13" fill="none" stroke="#e8a33d" strokeWidth="2.5" />
        </>
      )}
      {step === 2 && (
        <>
          <rect x="20" y="22" width="40" height="12" rx="6" fill="#ffffff" stroke="#167d78" strokeWidth="2" />
          <text x="40" y="30.5" textAnchor="middle" fontSize="8" fontWeight="800" fill="#167d78">Paste</text>
          <rect x="20" y="40" width="40" height="34" rx="5" fill="#fbf7f0" stroke="#d9cdb9" strokeWidth="1.5" />
          <rect x="24" y="46" width="28" height="5" rx="2.5" fill="#f2a07b" />
          <rect x="24" y="55" width="22" height="5" rx="2.5" fill="#e9e1d2" />
          <circle cx="40" cy="28" r="12" fill="none" stroke="#e8a33d" strokeWidth="2.5" />
        </>
      )}
    </svg>
  );
}

export function CopyHelp({ lang }: { lang: string }) {
  const e = getEasyStrings(lang);
  return (
    <details className={styles.help} data-testid="copy-help">
      <summary className={styles.summary}>{e.copyHelpTitle}</summary>
      <ol className={styles.steps}>
        {e.copySteps.map((text, i) => (
          <li key={i} className={styles.step}>
            <span className={styles.num} aria-hidden="true">{i + 1}</span>
            <StepArt step={i as 0 | 1 | 2} />
            <span className={styles.text}>{text}</span>
          </li>
        ))}
      </ol>
      <p className={styles.or}>{e.copyOr}</p>
      <ListenButton text={`${e.copySteps.join(" ")} ${e.copyOr}`} compact />
    </details>
  );
}
