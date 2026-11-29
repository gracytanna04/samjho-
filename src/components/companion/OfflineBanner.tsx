"use client";

// "No internet. Your saved lessons still work." Shown only while offline.

import { useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { getCompanionStrings } from "@/i18n/companion";

function subscribe(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

export function OfflineBanner() {
  const { settings } = useSettings();
  const c = getCompanionStrings(settings.language);
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  if (online) return null;
  return (
    <p className="offline-banner" role="status" data-testid="offline-banner">
      <WifiOff size={18} aria-hidden="true" />
      <span><strong>{c.offline}</strong> {c.offlineBody}</span>
    </p>
  );
}
