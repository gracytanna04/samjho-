"use client";

import { BadgeCheck, HeartHandshake, Mic, ShieldCheck, Trash2 } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { ScreenHeader } from "../ui/ScreenHeader";

export function FamilyScreen() {
  const { t } = useSettings();
  const rules = [
    { icon: <Mic size={22} />, text: t.familyRule1 },
    { icon: <BadgeCheck size={22} />, text: t.familyRule2 },
    { icon: <Trash2 size={22} />, text: t.familyRule3 },
  ];
  return (
    <main className="page page--narrow">
      <ScreenHeader title={t.familyTitle} subtitle={t.familyBody} icon={<HeartHandshake size={28} />} />
      <section className="card">
        <ul className="rule-list">
          {rules.map((r, i) => (
            <li key={i}>
              <span className="rule-list__icon">{r.icon}</span>
              <span>{r.text}</span>
            </li>
          ))}
        </ul>
      </section>
      <p className="coming-pill">
        <ShieldCheck size={18} aria-hidden="true" /> {t.familyComing}
      </p>
    </main>
  );
}
