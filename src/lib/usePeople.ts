"use client";

// React access to "your people", shared by every screen in this tab.
import { useCallback, useSyncExternalStore } from "react";
import { PEOPLE_KEY, loadPeople, savePeople, type Person } from "./people";

const listeners = new Set<() => void>();
let cache: { raw: string | null; people: Person[] } = { raw: null, people: [] };
const EMPTY: Person[] = [];

function snapshot(): Person[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(PEOPLE_KEY);
  } catch {
    return EMPTY;
  }
  if (raw !== cache.raw) cache = { raw, people: loadPeople(localStorage) };
  return cache.people;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => { if (e.key === PEOPLE_KEY || e.key === null) cb(); };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(cb); window.removeEventListener("storage", onStorage); };
}

export function usePeople(): [Person[], (next: Person[]) => void] {
  const people = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  const set = useCallback((next: Person[]) => {
    savePeople(localStorage, next);
    listeners.forEach((l) => l());
  }, []);
  return [people, set];
}
