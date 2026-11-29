"use client";

import { Ban, Hand, Info, Phone, PhoneOff, ShieldAlert, ShieldCheck, Globe } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { ScreenHeader } from "../ui/ScreenHeader";
import { stopAudio } from "@/lib/audioPlayer";

export function CheckScreen() {
  const { t } = useSettings();
  const steps = [
    { icon: <Ban size={22} />, text: t.checkStep1 },
    { icon: <Hand size={22} />, text: t.checkStep2 },
    { icon: <PhoneOff size={22} />, text: t.checkStep3 },
    { icon: <ShieldCheck size={22} />, text: t.checkStep4 },
  ];
  return (
    <main className="page page--narrow">
      <ScreenHeader title={t.checkTitle} subtitle={t.checkSubtitle} icon={<ShieldAlert size={28} />} />

      <section className="card safety-card">
        <h2 className="card__title">{t.checkStepsTitle}</h2>
        <ol className="safety-steps">
          {steps.map((s, i) => (
            <li key={i}>
              <span className="safety-steps__icon">{s.icon}</span>
              <span>{s.text}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="card report-card">
        <h2 className="card__title">{t.reportTitle}</h2>
        <a href="tel:1930" className="report-link" onClick={stopAudio}>
          <Phone size={22} aria-hidden="true" />
          <span>{t.report1930}</span>
        </a>
        <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="report-link">
          <Globe size={22} aria-hidden="true" />
          <span>{t.reportPortal}</span>
        </a>
      </section>

      <p className="note">
        <Info size={18} aria-hidden="true" />
        <span>{t.limitsNote}</span>
      </p>
      <p className="coming-pill">{t.checkerComing}</p>
    </main>
  );
}
