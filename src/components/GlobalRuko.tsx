"use client";

// Global RUKO ("stop") control, shown on every page except /ruko itself.
// Pressing it: stops all speech at once (including queued chunks), tells
// screens to cancel recording and pending requests ("samjho:ruko" event),
// then opens the calm safety screen. It never plays audio by itself.

import { usePathname, useRouter } from "next/navigation";
import { Hand } from "lucide-react";
import { useSettings } from "./SettingsProvider";
import { stopAudio } from "@/lib/audioPlayer";
import { SAFETY_STRINGS } from "@/i18n/safety";
import styles from "./GlobalRuko.module.css";
import { LostButton } from "./LostButton";

export const RUKO_EVENT = "samjho:ruko";

export function triggerRuko() {
  stopAudio();
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(RUKO_EVENT));
}

export function GlobalRuko() {
  const pathname = usePathname();
  const router = useRouter();
  const { settings } = useSettings();
  const s = SAFETY_STRINGS[settings.language === "en" ? "en" : "gu"];

  if (pathname === "/ruko") {
    return (
      <div className={styles.bar}>
        <LostButton />
      </div>
    );
  }

  return (
    <div className={styles.bar}>
    <LostButton />
    <button
      type="button"
      className={styles.ruko}
      aria-label={s.rukoAria}
      onClick={() => {
        triggerRuko();
        router.push("/ruko");
      }}
    >
      <Hand size={24} aria-hidden="true" />
      <span className={styles.text}>
        <span className={styles.main}>RUKO</span>
        <span className={styles.sub}>{s.rukoSub}</span>
      </span>
    </button>
    </div>
  );
}
