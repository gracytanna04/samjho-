"use client";

import Link from "next/link";
import { BookOpen, ChevronRight, CreditCard, KeyRound, Lock, MessageSquareLock, UserCheck } from "lucide-react";
import type { ReactNode } from "react";
import { useSettings } from "../SettingsProvider";
import { ScreenHeader } from "../ui/ScreenHeader";
import { CONCEPTS, contentLanguage, type ConceptId } from "@/content/concepts";

export const CONCEPT_ICONS: Record<ConceptId, ReactNode> = {
  otp: <MessageSquareLock size={28} />,
  "upi-pin": <KeyRound size={28} />,
  kyc: <UserCheck size={28} />,
  cvv: <CreditCard size={28} />,
  "account-blocked": <Lock size={28} />,
};

export function LearnScreen() {
  const { t, settings } = useSettings();
  const lang = contentLanguage(settings.language);
  return (
    <main className="page">
      <ScreenHeader title={t.learnTitle} subtitle={t.learnSubtitle} icon={<BookOpen size={28} />} />
      <ul className="concept-grid">
        {CONCEPTS.map((c) => (
          <li key={c.id}>
            <Link href={`/learn/${c.id}`} className="concept-card">
              <span className="concept-card__icon">{CONCEPT_ICONS[c.id]}</span>
              <span className="concept-card__body">
                <span className="concept-card__title">{c.text[lang].title}</span>
                <span className="concept-card__text">{c.text[lang].summary}</span>
              </span>
              <ChevronRight size={22} aria-hidden="true" className="concept-card__chevron" />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
