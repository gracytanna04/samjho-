"use client";

import Link from "next/link";
import { Banknote, BookOpen, ChevronRight, CreditCard, HandCoins, Headset, KeyRound, Link2Off, Lock, MessageSquareLock, MonitorSmartphone, QrCode, ShieldAlert, SignalZero, UserCheck } from "lucide-react";
import type { ReactNode } from "react";
import { useSettings } from "../SettingsProvider";
import { useLearning } from "../LearningProvider";
import { ScreenHeader } from "../ui/ScreenHeader";
import { ConceptArt } from "../illustrations";
import { CONCEPTS, contentLanguage, type ConceptId } from "@/content/concepts";
import { getPack } from "@/content/packs";
import { getLearningStrings } from "@/i18n/learning";

export const CONCEPT_ICONS: Record<ConceptId, ReactNode> = {
  otp: <MessageSquareLock size={26} />,
  "upi-pin": <KeyRound size={26} />,
  kyc: <UserCheck size={26} />,
  cvv: <CreditCard size={26} />,
  "account-blocked": <Lock size={26} />,
  "upi-collect": <HandCoins size={26} />,
  "qr-scam": <QrCode size={26} />,
  "screen-share": <MonitorSmartphone size={26} />,
  "fake-loan-app": <Banknote size={26} />,
  "sim-swap": <SignalZero size={26} />,
  "fake-customer-care": <Headset size={26} />,
  "digital-arrest": <ShieldAlert size={26} />,
  "fake-kyc-link": <Link2Off size={26} />,
};

export function LearnScreen() {
  const { t, settings } = useSettings();
  const lang = contentLanguage(settings.language);
  const l = getLearningStrings(settings.language);
  const { progress } = useLearning();

  return (
    <main className="page">
      <ScreenHeader title={t.learnTitle} subtitle={t.learnSubtitle} icon={<BookOpen size={28} />} />
      <ul className="concept-grid">
        {CONCEPTS.map((c, i) => {
          const pack = getPack(c.id, lang);
          const status = progress.concepts[c.id]?.status;
          return (
            <li key={c.id} className={i === 0 ? "concept-grid__feature" : undefined}>
              <Link href={`/learn/${c.id}`} className="concept-card">
                <span className="concept-card__art"><ConceptArt conceptId={c.id} /></span>
                <span className="concept-card__body">
                  <span className={`status-pill status-pill--${status ?? "new"}`}>
                    {status === "learned" ? l.statusLearned : status ? l.statusInProgress : l.statusNew}
                  </span>
                  <span className="concept-card__title">{pack.title}</span>
                  <span className="concept-card__text">{pack.tagline}</span>
                </span>
                <ChevronRight size={22} aria-hidden="true" className="concept-card__chevron" />
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
