"use client";

// The three complaint papers, after money is lost. A short form, then drafts the
// person copies or shares. Sharing asks once first, since a sent message can't
// be taken back. Samjho sends nothing itself.

import { useEffect, useState, useSyncExternalStore } from "react";
import { Copy, Share2, Check, Trash2 } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { getCaseStrings } from "@/i18n/caseStrings";
import { writePapers, daysLeft, type CaseFacts } from "@/lib/casePapers";
import { saveCase, forgetCase, loadCase } from "@/lib/caseStore";
import { redactSecrets } from "@/lib/redact";
import type { FoundFacts } from "@/lib/caseFacts";
import styles from "./case.module.css";

const noSubscribe = () => () => {};

function isoDay(offset = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - offset);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

type PaperId = "p1930" | "portal" | "bank";

export function CasePapers({ story, lost, sample, found = {} }: { story: string; lost: "today" | "days" | "older" | null; sample: boolean; found?: FoundFacts }) {
  const { settings } = useSettings();
  const k = getCaseStrings(settings.language);
  const canShare = useSyncExternalStore(noSubscribe, () => typeof navigator.share === "function", () => false);
  const [facts, setFacts] = useState<CaseFacts>(() => {
    const kept = loadCase();
    if (kept && !sample && kept.facts.story === story) return kept.facts;
    return {
      when: found.when ?? (lost === "today" || sample ? isoDay(0) : lost === "days" ? isoDay(2) : ""),
      amount: found.amount ?? (sample ? "18000" : ""),
      how: found.how ?? "upi",
      ref: found.ref ?? "",
      other: "",
      story,
    };
  });
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<PaperId | null>(null);
  const [confirm, setConfirm] = useState<PaperId | null>(null);
  const saved = open && !sample;
  const autoFilled = Object.keys(found).length > 0;

  // The case is kept on this phone as soon as the papers are open, so the count and the drafts are there next time.
  useEffect(() => {
    if (!open || sample) return;
    saveCase(facts);
  }, [open, sample, facts]);

  const papers = writePapers(facts);
  const left = daysLeft(facts.when, new Date());
  const set = (patch: Partial<CaseFacts>) => setFacts((f) => ({ ...f, ...patch }));

  async function copy(id: PaperId) {
    try {
      await navigator.clipboard.writeText(papers[id]);
      setCopied(id);
      setTimeout(() => setCopied((c) => (c === id ? null : c)), 2500);
    } catch {
      /* the text is on screen and can be selected */
    }
  }

  async function share(id: PaperId) {
    setConfirm(null);
    try {
      await navigator.share({ text: papers[id] });
    } catch {
      /* cancelled */
    }
  }

  return (
    <section className={styles.papers} aria-labelledby="case-papers" data-testid="case-papers">
      <h3 id="case-papers" className={styles.papersTitle}>{k.papersTitle}</h3>

      {left !== null && (
        <div className={styles.clock} data-late={left < 0 || undefined} data-testid="case-clock">
          <p className={styles.clockBig}>{left < 0 ? k.clockLate : k.clock(left)}</p>
          <p className={styles.small}>{k.clockNote}</p>
        </div>
      )}

      {!open ? (
        <>
          <p>{k.papersIntro}</p>
          <button type="button" className={styles.secondary} onClick={() => setOpen(true)} data-testid="case-papers-open">
            {k.papersOpen}
          </button>
        </>
      ) : (
        <>
          <p className={styles.never} role="note">{k.fieldHint.never}</p>
          {autoFilled && <p className={styles.small} data-testid="case-autofilled">{k.autoFilled}</p>}
          <div className={styles.form}>
            <label className={styles.field}>
              <span>{k.field.when}</span>
              <input type="date" value={facts.when} max={isoDay(0)} onChange={(e) => set({ when: e.target.value })} data-testid="case-f-when" />
            </label>
            <label className={styles.field}>
              <span>{k.field.amount}</span>
              <input inputMode="decimal" value={facts.amount} onChange={(e) => set({ amount: e.target.value.replace(/[^0-9.,]/g, "").slice(0, 12) })} data-testid="case-f-amount" />
            </label>
            <fieldset className={styles.field}>
              <legend>{k.field.how}</legend>
              <div className={styles.choices}>
                {(["upi", "card", "netbanking", "other"] as const).map((h) => (
                  <label key={h} className={styles.radio}>
                    <input type="radio" name="case-how" checked={facts.how === h} onChange={() => set({ how: h })} />
                    <span>{k.howOptions[h]}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className={styles.field}>
              <span>{k.field.ref}</span>
              <input inputMode="numeric" value={facts.ref} aria-describedby="case-ref-hint" onChange={(e) => set({ ref: e.target.value.slice(0, 24) })} data-testid="case-f-ref" />
              <small id="case-ref-hint">{k.fieldHint.ref}</small>
            </label>
            <label className={styles.field}>
              <span>{k.field.other}</span>
              <textarea rows={2} value={facts.other} onChange={(e) => set({ other: redactSecrets(e.target.value.slice(0, 240)).text })} data-testid="case-f-other" />
            </label>
          </div>

          <p className={styles.small}>{k.draftNote}</p>
          {(["p1930", "portal", "bank"] as const).map((id) => (
            <article key={id} className={styles.paper} data-testid={`case-paper-${id}`}>
              <h4 className={styles.paperName}>{k.paper[id]}</h4>
              <pre className={styles.paperText} lang="en">{papers[id]}</pre>
              <div className={styles.resultRow}>
                <button type="button" className={styles.ghost} onClick={() => void copy(id)} data-testid={`case-copy-${id}`}>
                  {copied === id ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
                  {copied === id ? k.copied : k.copy}
                </button>
                {canShare && (
                  <button type="button" className={styles.ghost} onClick={() => setConfirm(id)} data-testid={`case-share-${id}`}>
                    <Share2 size={18} aria-hidden="true" /> {k.share}
                  </button>
                )}
              </div>
              {confirm === id && (
                <div className={styles.confirm} role="alertdialog" aria-labelledby={`confirm-${id}`} aria-describedby={`confirm-${id}-b`}>
                  <p id={`confirm-${id}`} className={styles.confirmTitle}>{k.confirmTitle}</p>
                  <p id={`confirm-${id}-b`}>{k.confirmBody}</p>
                  <div className={styles.resultRow}>
                    <button type="button" className={styles.primary} onClick={() => void share(id)}>{k.confirmYes}</button>
                    <button type="button" className={styles.ghost} onClick={() => setConfirm(null)} autoFocus>{k.confirmNo}</button>
                  </div>
                </div>
              )}
              <span className="sr-only" aria-live="polite">{copied === id ? k.copied : ""}</span>
            </article>
          ))}

          {!sample && saved && (
            <div className={styles.resultRow}>
              <p className={styles.small} role="status" data-testid="case-saved">{k.saved}</p>
              <button
                type="button"
                className={styles.ghost}
                onClick={() => {
                  forgetCase();
                  setOpen(false);
                }}
                data-testid="case-forget"
              >
                <Trash2 size={18} aria-hidden="true" /> {k.forget}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
