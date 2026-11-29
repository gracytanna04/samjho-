"use client";

// Opt-in daily reminder. OFF by default. One switch, three plain time choices.
// If this phone/browser can't do timed reminders, we say so instead of pretending.

import { useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { useCompanion } from "../CompanionProvider";
import { getCompanionStrings } from "@/i18n/companion";
import { REMINDER_SLOTS, type ReminderSlot } from "@/lib/companion";
import { enableReminders, syncReminderToWorker } from "@/lib/reminders";

export function ReminderToggle() {
  const { settings } = useSettings();
  const c = getCompanionStrings(settings.language);
  const { companion, setReminder } = useCompanion();
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { enabled, slot } = companion.reminder;
  const slotLabel: Record<ReminderSlot, string> = { morning: c.slotMorning, lunch: c.slotLunch, evening: c.slotEvening };
  const text = { title: c.notifTitle, body: c.notifBody, offLabel: c.notifTurnOff };

  async function toggle() {
    setNote(null);
    if (enabled) {
      setReminder(false);
      return;
    }
    setBusy(true);
    const result = await enableReminders();
    setBusy(false);
    if (result === "enabled") {
      setReminder(true, slot);
      void syncReminderToWorker({ enabled: true, slot }, text);
    } else {
      setNote(result === "denied" ? c.reminderDenied : c.reminderUnsupported);
    }
  }

  return (
    <section className="reminder card" aria-labelledby="reminder-title" data-testid="reminder">
      <div className="settings-row">
        <span className="settings-row__icon">{enabled ? <Bell size={22} aria-hidden="true" /> : <BellOff size={22} aria-hidden="true" />}</span>
        <h2 id="reminder-title" className="card__title">{c.reminderTitle}</h2>
      </div>
      <p className="muted small">{c.reminderBody}</p>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        className={`switch${enabled ? " switch--on" : ""}`}
        onClick={() => void toggle()}
        disabled={busy}
        data-testid="reminder-switch"
      >
        <span className="switch__track" aria-hidden="true"><span className="switch__thumb" /></span>
        <span>{c.reminderToggle}</span>
        <span className="switch__state">{enabled ? c.reminderOn : c.reminderOff}</span>
      </button>
      <fieldset className="slot-group">
        <legend className="sr-only">{c.reminderTitle}</legend>
        {REMINDER_SLOTS.map((s) => (
          <label key={s} className={`slot${slot === s ? " slot--on" : ""}`}>
            <input
              type="radio"
              name="reminder-slot"
              value={s}
              checked={slot === s}
              onChange={() => {
                setReminder(enabled, s);
                void syncReminderToWorker({ enabled, slot: s }, text);
              }}
            />
            <span>{slotLabel[s]}</span>
          </label>
        ))}
      </fieldset>
      {note && <p className="note small" role="status" data-testid="reminder-note">{note}</p>}
    </section>
  );
}
