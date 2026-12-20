"use client";

// "Ask a family member for help" after a STOP verdict.
// Explicit consent: a confirm step inside the page, then WhatsApp's official
// click-to-chat link (wa.me) opens with a short pre-filled message. The person
// picks the contact (or the saved family number) and presses send themselves.
// Nothing is sent automatically, and no screenshot, OTP or account number is included.

import { useState } from "react";
import { MessageCircleHeart } from "lucide-react";
import type { ScanStrings } from "@/i18n/scan";
import styles from "./check.module.css";

export function whatsappLink(message: string, phone?: string): string {
  const to = phone && /^[6-9]\d{9}$/.test(phone) ? `91${phone}` : "";
  return `https://wa.me/${to}?text=${encodeURIComponent(message)}`;
}

export function FamilyAlert({ s, phone }: { s: ScanStrings; phone?: string }) {
  const [asking, setAsking] = useState(false);
  return (
    <section className={styles.familyBox} data-testid="family-alert">
      {!asking ? (
        <button type="button" className={styles.familyBtn} onClick={() => setAsking(true)} data-testid="family-alert-button">
          <MessageCircleHeart size={26} aria-hidden="true" /> {s.family.button}
        </button>
      ) : (
        <div role="group" aria-labelledby="family-confirm-title" className={styles.familyConfirm} data-testid="family-alert-confirm">
          <h3 id="family-confirm-title" className={styles.familyTitle}>{s.family.confirmTitle}</h3>
          <p>{s.family.confirmBody}</p>
          <blockquote className={styles.familyQuote}>{s.family.message}</blockquote>
          <div className={styles.scanButtons}>
            <a className={styles.bigBtn} href={whatsappLink(s.family.message, phone)} target="_blank" rel="noopener noreferrer"
              onClick={() => setAsking(false)} data-testid="family-alert-open">
              {s.family.confirmYes}
            </a>
            <button type="button" className={`${styles.bigBtn} ${styles.bigBtnGhost}`} onClick={() => setAsking(false)}>
              {s.family.confirmNo}
            </button>
          </div>
          {!phone && <p className={styles.privacy}>{s.family.noContact}</p>}
        </div>
      )}
    </section>
  );
}
