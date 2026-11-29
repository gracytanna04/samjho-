"use client";

// Small trust strip in the header: shield + "Your data stays on this phone".
// Tapping opens the plain-language privacy page (with a 30-second audio version).

import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { getCompanionStrings } from "@/i18n/companion";

export function TrustStrip() {
  const { settings } = useSettings();
  const c = getCompanionStrings(settings.language);
  return (
    <Link href="/privacy" className="trust-strip" data-testid="trust-strip">
      <ShieldCheck size={18} aria-hidden="true" />
      <span>{c.trustStrip}</span>
    </Link>
  );
}
