// The app's clock. Normally the real time.
// In developer TEST MODE, a day offset can be added so revision can be tried
// without waiting days. The UI always labels this clearly as simulated.

import type { KeyValueStorage } from "./settings";

export const CLOCK_KEY = "samjho.testclock.v1";

export function loadDayOffset(storage: KeyValueStorage): number {
  try {
    const v = Number(storage.getItem(CLOCK_KEY));
    return Number.isInteger(v) && v > 0 && v <= 365 ? v : 0;
  } catch {
    return 0;
  }
}

export function saveDayOffset(storage: KeyValueStorage & Pick<Storage, "removeItem">, days: number): void {
  try {
    if (days <= 0) storage.removeItem(CLOCK_KEY);
    else storage.setItem(CLOCK_KEY, String(Math.min(Math.floor(days), 365)));
  } catch {
    // ignore
  }
}

export function appNow(offsetDays: number, real: Date = new Date()): Date {
  return new Date(real.getTime() + offsetDays * 24 * 60 * 60 * 1000);
}
