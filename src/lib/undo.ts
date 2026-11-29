// A single, calm "Undo" offer after a destructive action.
// It does NOT disappear on a timer (elders may need longer than a few seconds):
// it stays until the person presses Undo or OK, or another action replaces it.

export type UndoOffer = {
  id: number;
  message: string;
  restore: () => void | Promise<void>;
  /** Runs when the offer ends WITHOUT undo (OK pressed, or replaced): finish the deletion then. */
  commit?: () => void | Promise<void>;
};

type Listener = (offer: UndoOffer | null) => void;

let current: UndoOffer | null = null;
let nextId = 1;
const listeners = new Set<Listener>();

function emit() {
  for (const l of listeners) l(current);
}

export function offerUndo(message: string, restore: () => void | Promise<void>, commit?: () => void | Promise<void>): UndoOffer {
  if (current?.commit) void current.commit();
  current = { id: nextId++, message, restore, commit };
  emit();
  return current;
}

export async function runUndo(): Promise<boolean> {
  const offer = current;
  if (!offer) return false;
  current = null;
  emit();
  await offer.restore();
  return true;
}

export function dismissUndo() {
  if (current?.commit) void current.commit();
  current = null;
  emit();
}

export function getUndo(): UndoOffer | null {
  return current;
}

export function subscribeUndo(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
