// Progress backup: a small JSON file the user can save and load again (for a
// new phone, or after clearing the browser). It holds only settings and
// learning progress: no recordings, conversations, answers or secrets.

import { parseProgress, type Progress } from "./progress";
import { parseSettings, type Settings } from "./settings";

export const BACKUP_KIND = "samjho-progress-backup";
const MAX_BYTES = 200_000;

export function buildBackup(settings: Settings, progress: Progress, now: Date): string {
  // The family phone number is personal: it never leaves the phone in a backup.
  const { familyPhone: _p, familyName: _n, bankPhone: _b, ...safe } = settings;
  void _p;
  void _n;
  void _b;
  return JSON.stringify(
    { kind: BACKUP_KIND, version: 1, exportedAt: now.toISOString(), settings: safe, progress },
    null,
    2,
  );
}

export function backupFileName(now: Date): string {
  return `samjho-progress-${now.toISOString().slice(0, 10)}.json`;
}

/** Validates a backup file. Returns null for anything that isn't a Samjho backup. */
export function parseBackup(raw: string): { settings: Settings; progress: Progress; learned: number } | null {
  if (raw.length > MAX_BYTES) return null;
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    if (data?.kind !== BACKUP_KIND || data.version !== 1) return null;
    const settings = parseSettings(JSON.stringify(data.settings ?? {}));
    const progress = parseProgress(JSON.stringify(data.progress ?? {}));
    const learned = Object.values(progress.concepts).filter((c) => c?.status === "learned").length;
    return { settings, progress, learned };
  } catch {
    return null;
  }
}
