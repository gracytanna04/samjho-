"use client";

// Shows the current Undo offer. No timer: it stays until Undo or OK is pressed.

import { useState, useSyncExternalStore } from "react";
import { RotateCcw } from "lucide-react";
import { useSettings } from "./SettingsProvider";
import { getElderStrings } from "@/i18n/elder";
import { dismissUndo, getUndo, runUndo, subscribeUndo } from "@/lib/undo";

export function UndoBar() {
  const { settings } = useSettings();
  const e = getElderStrings(settings.language);
  const offer = useSyncExternalStore(subscribeUndo, getUndo, () => null);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="undo-bar" role="status" data-testid="undo-done">
        <span>{e.undoDone}</span>
        <button type="button" className="btn btn--ghost" onClick={() => setDone(false)}>{e.dismiss}</button>
      </div>
    );
  }
  if (!offer) return null;
  return (
    <div className="undo-bar" role="status" data-testid="undo-bar">
      <span>{offer.message}</span>
      <button
        type="button"
        className="btn btn--primary"
        onClick={async () => {
          if (await runUndo()) setDone(true);
        }}
        data-testid="undo-button"
      >
        <RotateCcw size={20} aria-hidden="true" /> {e.undo}
      </button>
      <button type="button" className="btn btn--ghost" onClick={dismissUndo}>{e.dismiss}</button>
    </div>
  );
}
