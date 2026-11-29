// Opt-in daily reminder (OFF by default). Browser only.
//
// How it works, honestly: browsers cannot schedule an exact-time local
// notification. Installed PWAs in Chrome on Android support "periodic
// background sync", which wakes our service worker roughly a few times a day.
// The worker then shows ONE notification if it is inside the chosen time
// window and none was shown today. Elsewhere, reminders are reported as
// "not supported on this phone yet" instead of pretending.
//
// The choice is mirrored into Cache Storage because a service worker cannot
// read localStorage. Nothing leaves the phone.

import type { ReminderSlot } from "./companion";
import { REMINDER_WINDOWS } from "./companion";

export const PREFS_CACHE = "samjho-prefs-v1";
export const PREFS_URL = "/__samjho/reminder.json";
export const PERIODIC_TAG = "samjho-daily-talk";

export type WorkerReminder = {
  enabled: boolean;
  slot: ReminderSlot;
  window: [number, number];
  /** Set by the worker when the person tapped "Turn off" on a notification. */
  offByNotification?: boolean;
  lastShownDay?: string;
  title?: string;
  body?: string;
  offLabel?: string;
};

export async function readWorkerReminder(): Promise<WorkerReminder | null> {
  try {
    if (typeof caches === "undefined") return null;
    const cache = await caches.open(PREFS_CACHE);
    const res = await cache.match(PREFS_URL);
    return res ? ((await res.json()) as WorkerReminder) : null;
  } catch {
    return null;
  }
}

export async function syncReminderToWorker(
  reminder: { enabled: boolean; slot: ReminderSlot },
  text?: { title: string; body: string; offLabel: string },
): Promise<void> {
  try {
    if (typeof caches === "undefined") return;
    const prev = await readWorkerReminder();
    const data: WorkerReminder = {
      enabled: reminder.enabled,
      slot: reminder.slot,
      window: REMINDER_WINDOWS[reminder.slot],
      lastShownDay: prev?.lastShownDay,
      title: text?.title ?? prev?.title,
      body: text?.body ?? prev?.body,
      offLabel: text?.offLabel ?? prev?.offLabel,
    };
    const cache = await caches.open(PREFS_CACHE);
    await cache.put(PREFS_URL, new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json" } }));
    if (!reminder.enabled) await unregisterPeriodic();
  } catch {
    // not fatal
  }
}

type PeriodicRegistration = ServiceWorkerRegistration & {
  periodicSync?: {
    register(tag: string, opts: { minInterval: number }): Promise<void>;
    unregister(tag: string): Promise<void>;
  };
};

async function unregisterPeriodic(): Promise<void> {
  try {
    const reg = (await navigator.serviceWorker?.getRegistration()) as PeriodicRegistration | undefined;
    await reg?.periodicSync?.unregister(PERIODIC_TAG);
  } catch {
    // ignore
  }
}

export type EnableResult = "enabled" | "denied" | "unsupported";

/** Ask for notification permission and register the periodic wake-up. */
export async function enableReminders(): Promise<EnableResult> {
  if (typeof window === "undefined" || !("Notification" in window) || !("serviceWorker" in navigator)) {
    return "unsupported";
  }
  const reg = (await navigator.serviceWorker.getRegistration()) as PeriodicRegistration | undefined;
  if (!reg?.periodicSync) return "unsupported";
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return "denied";
  try {
    await reg.periodicSync.register(PERIODIC_TAG, { minInterval: 6 * 60 * 60 * 1000 });
    return "enabled";
  } catch {
    // Chrome only allows this for installed apps.
    return "unsupported";
  }
}
