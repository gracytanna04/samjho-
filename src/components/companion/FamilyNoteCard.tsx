"use client";

// Family circle: a child's voice note of encouragement that shows on Home ONCE.
// Genuine recording, made with consent, stored only on this phone (IndexedDB).
// After it has played it hides; it can be deleted any time.

import { useEffect, useRef, useState } from "react";
import { Heart, Play, Trash2 } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { useCompanion } from "../CompanionProvider";
import { getCompanionStrings } from "@/i18n/companion";
import { deleteRecording, getRecording, indexedDbBackend, type FamilyRecording } from "@/lib/familyStore";

export function FamilyNoteCard() {
  const { settings } = useSettings();
  const c = getCompanionStrings(settings.language);
  const { companion, loaded, setFamilyNotePlayed } = useCompanion();
  const [note, setNote] = useState<FamilyRecording | null>(null);
  const urlRef = useRef<string | null>(null);

  useEffect(() => {
    if (!loaded || companion.familyNotePlayed) return;
    let cancelled = false;
    getRecording(indexedDbBackend)
      .then((r) => !cancelled && setNote(r?.playOnHome ? r : null))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [loaded, companion.familyNotePlayed]);

  useEffect(() => () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
  }, []);

  if (!note || companion.familyNotePlayed) return null;

  function play() {
    if (!note) return;
    urlRef.current ??= URL.createObjectURL(note.blob);
    const audio = new Audio(urlRef.current);
    audio.onended = () => setFamilyNotePlayed(true);
    void audio.play().catch(() => setFamilyNotePlayed(true));
  }

  return (
    <section className="family-note" data-testid="family-note">
      <span className="family-note__icon"><Heart size={24} aria-hidden="true" /></span>
      <div className="family-note__body">
        <h2 className="family-note__title">{c.familyNoteTitle(note.recordedBy)}</h2>
        <p className="family-note__hint">{c.familyNoteOnce}</p>
        <div className="row">
          <button type="button" className="btn btn--primary" onClick={play}>
            <Play size={18} aria-hidden="true" /> {c.familyNotePlay}
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              void deleteRecording(indexedDbBackend).finally(() => setNote(null));
            }}
          >
            <Trash2 size={18} aria-hidden="true" /> {c.familyNoteDelete}
          </button>
        </div>
      </div>
    </section>
  );
}
