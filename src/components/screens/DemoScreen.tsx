"use client";

// /demo: the judge landing page. One QR code, three guided paths, an English
// toggle, a button to hear the Gujarati voice, and ONLY real evidence
// (from consented study sessions; src/content/evidence.json).

import { htmlLang } from "@/i18n/languages";
import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { BookOpen, ShieldQuestion, Hand, Volume2, ChevronRight } from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { getDemoStrings } from "@/i18n/demo";
import { speakText } from "@/voice/speak";
import { availableLanguages, getLanguage } from "@/i18n/languages";
import evidence from "@/content/evidence.json";
import { demoEvidence } from "@/lib/evidence";

const ICON = { learn: BookOpen, check: ShieldQuestion, ruko: Hand } as const;

export function DemoScreen() {
  const { settings, setLanguage, voiceMode, previewLangs } = useSettings();
  const d = getDemoStrings(settings.language);
  const [qr, setQr] = useState("");
  const [url, setUrl] = useState("");
  const [voiceNote, setVoiceNote] = useState("");

  useEffect(() => {
    const target = `${window.location.origin}/demo`;
    QRCode.toString(target, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#10243A", light: "#FFFFFF" } })
      .then((svg) => {
        setQr(svg);
        setUrl(target.replace(/^https?:\/\//, ""));
      })
      .catch(() => setUrl(target));
  }, []);

  async function hear() {
    if (voiceMode !== "live") {
      setVoiceNote(d.hearDemo);
      return;
    }
    setVoiceNote("");
    await speakText(d.hearGujaratiLine, "gu").catch(() => setVoiceNote(getDemoStrings(settings.language).hearDemo));
  }

  const e = demoEvidence(evidence);
  // Gujarati first; preview languages only once the server has their frozen text.
  const demoLangs = availableLanguages().filter((l) => !l.machine || previewLangs.includes(l.code));

  return (
    <main className="page page--narrow demo" data-testid="demo">
      <h1 className="demo__title">{d.title}</h1>
      <p className="demo__sub">{d.sub}</p>

      <div className="demo__langs" role="group" aria-label={d.langTitle}>
        {demoLangs.map((l) => (
          <button key={l.code} type="button" className={`demo__lang${settings.language === l.code ? " is-on" : ""}`} aria-pressed={settings.language === l.code} onClick={() => setLanguage(l.code)} lang={htmlLang(l.code)}>
            {l.nativeName}
          </button>
        ))}
      </div>
      <p className="demo__langstatus" data-testid="demo-langstatus">{d.langStatus(getLanguage("gu").nativeReviewed, previewLangs.length)}</p>

      <div className="demo__main">
      <section className="card demo__qr" aria-label={d.scan}>
        {qr ? <div className="demo__qrcode" data-testid="demo-qr" role="img" aria-label={`QR: ${url}`} dangerouslySetInnerHTML={{ __html: qr }} /> : <div className="demo__qrcode" />}
        <div>
          <p className="demo__scan">{d.scan}</p>
          <p className="demo__url" data-testid="demo-url">{url}</p>
        </div>
      </section>

      <ol className="demo__paths">
        {d.paths.map((p, i) => {
          const Icon = ICON[p.id];
          return (
            <li key={p.id}>
              <Link href={p.href} className={`demo__path${p.id === "ruko" ? " demo__path--ruko" : ""}`} data-testid={`demo-path-${p.id}`}>
                <span className="demo__num" aria-hidden="true">{i + 1}</span>
                <Icon size={28} aria-hidden="true" />
                <span className="demo__pathtext">
                  <strong>{p.title}</strong>
                  <span>{p.goal}</span>
                  <span className="muted small">{p.time}</span>
                </span>
                <ChevronRight size={22} aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ol>
      </div>

      <button type="button" className="btn btn--secondary demo__hear" onClick={() => void hear()} data-testid="demo-hear">
        <Volume2 size={22} aria-hidden="true" /> {d.hearGujarati}
      </button>
      {voiceNote && <p className="muted small" role="status">{voiceNote}</p>}

      <section className="card" id="evidence" data-testid="demo-evidence">
        <h2 className="card__title">{d.evidenceTitle}</h2>
        {e.participants === 0 ? (
          <p data-testid="evidence-pending">{d.evidencePending(e.resultsBy)}</p>
        ) : (
          <>
            <p><strong>{d.evidenceSome(e.participants)}</strong> · <span className="muted">{d.smallSample}</span></p>
            <ul className="simple-list" data-testid="evidence-numbers">
              {e.taskSuccessPct !== null && <li>{d.taskSuccess}: {e.taskSuccessPct}% ({d.small(e.taskSuccessN)})</li>}
              {e.recallDay3Pct !== null && <li>{d.recall3}: {e.recallDay3Pct}% ({d.small(e.recallDay3N)})</li>}
              {e.susMean !== null && <li>{d.sus}: {e.susMean} ({d.small(e.susN)})</li>}
            </ul>
            {e.quotes.length > 0 && (
              <ul className="simple-list" data-testid="evidence-quotes">
                {e.quotes.map((q) => <li key={q.code}>“{q.text}” ({q.code})</li>)}
              </ul>
            )}
            <p className="muted small">{d.honest}</p>
          </>
        )}
      </section>
    </main>
  );
}
