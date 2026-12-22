"use client";

// Comfort settings on one simple card: speech speed, text size, bright-light
// mode, soft mic sound and the optional family number. Each can also be set by
// voice on the Talk screen ("speak slowly", "bigger text").

import { useState } from "react";
import { Gauge, Landmark, MessageCircleHeart, Phone, Sun, Type, Volume2 } from "lucide-react";
import { getScanStrings } from "@/i18n/scan";
import { useSettings } from "./SettingsProvider";
import { getElderStrings } from "@/i18n/elder";
import { cleanBankPhone, cleanPhone, type SpeechRate, type TextSize } from "@/lib/settings";
import { speakText } from "@/voice/speak";

function Choice<T extends string>({ label, value, options, onChange, testid }: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  testid: string;
}) {
  return (
    <div className="choice" role="radiogroup" aria-label={label} data-testid={testid}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={`choice__option${value === o.value ? " choice__option--on" : ""}`}
          onClick={() => onChange(o.value)}
          data-value={o.value}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function ComfortSettings() {
  const { settings, updateSettings, voiceMode } = useSettings();
  const e = getElderStrings(settings.language);
  const [phone, setPhone] = useState(settings.familyPhone ?? "");
  const [name, setName] = useState(settings.familyName ?? "");
  const [phoneMsg, setPhoneMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [bank, setBank] = useState(settings.bankPhone ?? "");
  const [bankMsg, setBankMsg] = useState<{ ok: boolean; text: string } | null>(null);

  function saveBank() {
    const clean = cleanBankPhone(bank);
    if (!clean) return setBankMsg({ ok: false, text: e.bankPhoneInvalid });
    updateSettings({ bankPhone: clean });
    setBank(clean);
    setBankMsg({ ok: true, text: e.familyPhoneSaved });
  }

  function setRate(rate: SpeechRate) {
    updateSettings({ speechRate: rate });
    if (voiceMode === "live") {
      // Let the person hear the new speed straight away.
      setTimeout(() => void speakText(rate === "slow" ? e.saidSlower : e.saidNormal, settings.language).catch(() => {}), 0);
    }
  }

  function savePhone() {
    const clean = cleanPhone(phone);
    if (!clean) return setPhoneMsg({ ok: false, text: e.familyPhoneInvalid });
    updateSettings({ familyPhone: clean, familyName: name.replace(/[0-9૦-૯]/g, "").slice(0, 30).trim() || undefined });
    setPhone(clean);
    setPhoneMsg({ ok: true, text: e.familyPhoneSaved });
  }

  return (
    <section className="card comfort" id="comfort" aria-labelledby="comfort-title" data-testid="comfort">
      <h2 id="comfort-title" className="card__title">{e.comfortTitle}</h2>
      <p className="muted small">{e.comfortVoiceHint}</p>

      <h3 className="comfort__label"><Gauge size={22} aria-hidden="true" /> {e.speechSpeed}</h3>
      <Choice<SpeechRate>
        label={e.speechSpeed}
        value={settings.speechRate}
        options={[{ value: "slow", label: e.speedSlow }, { value: "normal", label: e.speedNormal }]}
        onChange={setRate}
        testid="speech-speed"
      />

      <h3 className="comfort__label"><Type size={22} aria-hidden="true" /> {e.textSize}</h3>
      <Choice<TextSize>
        label={e.textSize}
        value={settings.textSize}
        options={[{ value: "large", label: e.sizeLarge }, { value: "xl", label: e.sizeXl }, { value: "huge", label: e.sizeHuge }]}
        onChange={(v) => updateSettings({ textSize: v })}
        testid="text-size"
      />

      <label className="comfort__toggle">
        <input type="checkbox" checked={settings.bright} onChange={(ev) => updateSettings({ bright: ev.target.checked })} data-testid="bright-toggle" />
        <span><Sun size={22} aria-hidden="true" /> <strong>{e.bright}</strong><br /><span className="muted small">{e.brightHint}</span></span>
      </label>

      <label className="comfort__toggle">
        <input type="checkbox" checked={settings.sounds} onChange={(ev) => updateSettings({ sounds: ev.target.checked })} />
        <span><Volume2 size={22} aria-hidden="true" /> <strong>{e.sounds}</strong><br /><span className="muted small">{e.soundsHint}</span></span>
      </label>

      <label className="comfort__toggle">
        <input type="checkbox" checked={!settings.familyAlertOff} onChange={(ev) => updateSettings({ familyAlertOff: ev.target.checked ? undefined : true })} data-testid="family-alert-toggle" />
        <span><MessageCircleHeart size={22} aria-hidden="true" /> <strong>{getScanStrings(settings.language).family.settingLabel}</strong><br /><span className="muted small">{getScanStrings(settings.language).family.settingHint}</span></span>
      </label>

      <h3 className="comfort__label"><Phone size={22} aria-hidden="true" /> {e.familyPhone}</h3>
      <p className="muted small">{e.familyPhoneHint}</p>
      <label className="field-label" htmlFor="family-name">{e.familyNameLabel}</label>
      <input id="family-name" className="text-input" value={name} maxLength={30} onChange={(ev) => setName(ev.target.value)} autoComplete="off" />
      <label className="field-label" htmlFor="family-phone">{e.familyPhone}</label>
      <input id="family-phone" className="text-input" inputMode="tel" value={phone} onChange={(ev) => setPhone(ev.target.value)} autoComplete="off" data-testid="family-phone" />
      <div className="row">
        <button type="button" className="btn btn--secondary" onClick={savePhone} data-testid="family-phone-save">{e.familyPhoneSave}</button>
        {settings.familyPhone && (
          <button type="button" className="btn btn--ghost" onClick={() => { updateSettings({ familyPhone: undefined, familyName: undefined }); setPhone(""); setName(""); setPhoneMsg(null); }}>
            {e.familyPhoneRemove}
          </button>
        )}
      </div>
      {phoneMsg && <p className={phoneMsg.ok ? "label-safe" : "label-error"} role="status">{phoneMsg.text}</p>}

      <h3 className="comfort__label"><Landmark size={22} aria-hidden="true" /> {e.bankPhone}</h3>
      <p className="muted small">{e.bankPhoneHint}</p>
      <label className="field-label" htmlFor="bank-phone">{e.bankPhone}</label>
      <input id="bank-phone" className="text-input" inputMode="tel" value={bank} onChange={(ev) => setBank(ev.target.value)} autoComplete="off" data-testid="bank-phone" />
      <div className="row">
        <button type="button" className="btn btn--secondary" onClick={saveBank} data-testid="bank-phone-save">{e.familyPhoneSave}</button>
        {settings.bankPhone && (
          <button type="button" className="btn btn--ghost" onClick={() => { updateSettings({ bankPhone: undefined }); setBank(""); setBankMsg(null); }}>
            {e.familyPhoneRemove}
          </button>
        )}
      </div>
      {bankMsg && <p className={bankMsg.ok ? "label-safe" : "label-error"} role="status">{bankMsg.text}</p>}
    </section>
  );
}
