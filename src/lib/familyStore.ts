// Family Voice storage. One genuine recording, saved ONLY on this device
// (IndexedDB), and only with the speaker's consent. Nothing is uploaded.

import type { KeyValueStorage } from "./settings";

export type FamilyRecording = {
  id: string;
  blob: Blob;
  mimeType: string;
  recordedBy: string; // name or relation, max 60 chars
  consentGiven: true;
  consentAt: string; // ISO
  createdAt: string; // ISO
  durationMs: number;
  /** Family circle: play once on the elder's Home as an encouragement note (opt-in). */
  playOnHome?: boolean;
};

export const RECORDING_ID = "family-voice";
export const MAX_RECORDED_BY = 60;

/** Minimal storage interface so tests can use an in-memory fake. */
export interface FamilyBackend {
  get(id: string): Promise<FamilyRecording | undefined>;
  put(record: FamilyRecording): Promise<void>;
  delete(id: string): Promise<void>;
}

export class ConsentRequiredError extends Error {
  constructor() {
    super("consent_required");
    this.name = "ConsentRequiredError";
  }
}

/** Validates and saves the recording. Throws without consent. */
export async function saveRecording(
  backend: FamilyBackend,
  input: { blob: Blob; recordedBy: string; consentGiven: boolean; durationMs: number },
  now: Date = new Date(),
): Promise<FamilyRecording> {
  if (input.consentGiven !== true) throw new ConsentRequiredError();
  if (!(input.blob instanceof Blob) || input.blob.size === 0) throw new Error("empty_recording");
  const recordedBy = input.recordedBy.trim().slice(0, MAX_RECORDED_BY);
  if (!recordedBy) throw new Error("recorded_by_required");
  const record: FamilyRecording = {
    id: RECORDING_ID,
    blob: input.blob,
    mimeType: input.blob.type || "audio/webm",
    recordedBy,
    consentGiven: true,
    consentAt: now.toISOString(),
    createdAt: now.toISOString(),
    durationMs: Math.max(0, Math.round(input.durationMs)),
  };
  await backend.put(record);
  return record;
}

export async function getRecording(backend: FamilyBackend): Promise<FamilyRecording | undefined> {
  const record = await backend.get(RECORDING_ID);
  // Ignore anything that somehow lacks consent.
  return record && record.consentGiven === true ? record : undefined;
}

/** Turn the "play once on Home" encouragement note on or off. */
export async function setPlayOnHome(backend: FamilyBackend, value: boolean): Promise<FamilyRecording | undefined> {
  const record = await getRecording(backend);
  if (!record) return undefined;
  const next = { ...record, playOnHome: value };
  await backend.put(next);
  return next;
}

export async function deleteRecording(backend: FamilyBackend): Promise<void> {
  await backend.delete(RECORDING_ID);
}

// ---------- IndexedDB backend (browser only) ----------

const DB_NAME = "samjho";
const STORE = "family";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: "id" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function withStore<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      req.onsuccess = () => resolve(req.result as T);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

export const indexedDbBackend: FamilyBackend = {
  get: (id) => withStore<FamilyRecording | undefined>("readonly", (s) => s.get(id)),
  put: async (record) => {
    await withStore("readwrite", (s) => s.put(record));
  },
  delete: async (id) => {
    await withStore("readwrite", (s) => s.delete(id));
  },
};

// ---------- Family report settings (localStorage) ----------

export const FAMILY_KEY = "samjho.family.v1";

export type FamilySettings = {
  reportSharingEnabled: boolean;
  enabledAt?: string;
  revokedAt?: string;
  retainRecording: boolean;
};

export const DEFAULT_FAMILY_SETTINGS: FamilySettings = {
  reportSharingEnabled: false,
  retainRecording: true,
};

const isDate = (v: unknown): v is string => typeof v === "string" && !Number.isNaN(Date.parse(v));

export function parseFamilySettings(raw: string | null): FamilySettings {
  if (!raw) return { ...DEFAULT_FAMILY_SETTINGS };
  try {
    const d = JSON.parse(raw) as Record<string, unknown>;
    if (typeof d !== "object" || d === null) return { ...DEFAULT_FAMILY_SETTINGS };
    const out: FamilySettings = {
      reportSharingEnabled: d.reportSharingEnabled === true,
      retainRecording: d.retainRecording !== false,
    };
    if (isDate(d.enabledAt)) out.enabledAt = d.enabledAt;
    if (isDate(d.revokedAt)) out.revokedAt = d.revokedAt;
    return out;
  } catch {
    return { ...DEFAULT_FAMILY_SETTINGS };
  }
}

export function loadFamilySettings(storage: KeyValueStorage): FamilySettings {
  try {
    return parseFamilySettings(storage.getItem(FAMILY_KEY));
  } catch {
    return { ...DEFAULT_FAMILY_SETTINGS };
  }
}

export function saveFamilySettings(storage: KeyValueStorage, settings: FamilySettings): void {
  try {
    storage.setItem(FAMILY_KEY, JSON.stringify(settings));
  } catch {
    // not fatal
  }
}

export const familyReportSettings = {
  key: FAMILY_KEY,
  parse: parseFamilySettings,
  load: loadFamilySettings,
  save: saveFamilySettings,
  defaults: DEFAULT_FAMILY_SETTINGS,
};

/** Clears the family recording and family settings from this device. */
export async function deleteAllFamilyData(
  backend: FamilyBackend = indexedDbBackend,
  storage: Pick<Storage, "removeItem"> | undefined = typeof window !== "undefined" ? window.localStorage : undefined,
): Promise<void> {
  try {
    storage?.removeItem(FAMILY_KEY);
  } catch {
    // ignore
  }
  try {
    await deleteRecording(backend);
  } catch {
    // IndexedDB may be unavailable; nothing stored then.
  }
}
