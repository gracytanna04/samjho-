"use client";

// Living component sheet: tokens and every component state, in the current
// language. Voice states here are STATIC SAMPLES (no microphone, no audio).

import type { ReactNode } from "react";
import {
  AlertTriangle, CalendarClock, CheckCircle2, Hand, HelpCircle, Loader2, Mic, Pause, Play, RotateCcw,
  ShieldAlert, Square, Volume2,
} from "lucide-react";
import { useSettings } from "../SettingsProvider";
import { RevisionTimeline } from "../ui/RevisionTimeline";
import { SAFETY_STRINGS } from "@/i18n/safety";
import { getTalkStrings } from "@/i18n/talk";
import talk from "../screens/TalkScreen.module.css";
import css from "./DesignSheet.module.css";

const COLOURS: [string, string, string][] = [
  ["--surface-home", "#FBF7F0", "Everyday page (warm cream)"],
  ["--surface-card", "#FFFFFF", "Cards (1px #EFE6D8 border)"],
  ["--sandal", "#F3E7D3", "Today card"],
  ["--marigold", "#E8A33D", "Mic, celebration, gentle attention"],
  ["--tulsi", "#3E8E6A", "Success fills, progress (graphics only)"],
  ["--tulsi-text", "#2F6E52", "Success text"],
  ["--terracotta", "#B5654A", "Illustration accent only"],
  ["--ink-warm", "#2B2118", "Body text"],
  ["--navy", "#10243A", "Header band, voice dock, safety, RUKO"],
  ["--teal", "#167D78", "Primary actions"],
  ["--danger", "#C94B4B", "RUKO only"],
  ["--muted", "#65533F", "Small secondary text (role)"],
];

type DockSample = { state: string; mic: string; icon: ReactNode; wave: boolean };

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={css.section}>
      <h2 className={css.h2}>{title}</h2>
      {children}
    </section>
  );
}

export function DesignSheet() {
  const { settings, t } = useSettings();
  const lang = settings.language === "en" ? "en" : "gu";
  const s = getTalkStrings(lang);
  const safety = SAFETY_STRINGS[lang];

  const docks: DockSample[] = [
    { state: "IDLE", mic: "", icon: <Mic size={40} />, wave: false },
    { state: "PERMISSION_REQUESTED", mic: "", icon: <Loader2 size={38} />, wave: false },
    { state: "LISTENING", mic: talk.mic_LISTENING, icon: <Square size={32} fill="currentColor" />, wave: true },
    { state: "PROCESSING", mic: "", icon: <Loader2 size={38} />, wave: false },
    { state: "RESPONDING", mic: talk.mic_RESPONDING, icon: <Loader2 size={38} />, wave: false },
    { state: "SPEAKING", mic: talk.mic_SPEAKING, icon: <Mic size={40} />, wave: true },
    { state: "INTERRUPTED", mic: "", icon: <Mic size={40} />, wave: false },
    { state: "ERROR", mic: "", icon: <Mic size={40} />, wave: false },
  ];

  return (
    <main className={`page ${css.sheet}`}>
      <header>
        <h1 className={css.h1}>Samjho design system</h1>
        <p className="muted">Voice-first · Gujarati-first · calm under stress. Language: {lang}. <span className="sample-tag">sample states, no audio</span></p>
      </header>

      <Section title="Colour tokens">
        <ul className={css.swatches}>
          {COLOURS.map(([name, hex, role]) => (
            <li key={name}>
              <span className={css.swatch} style={{ background: hex }} />
              <code>{name}</code>
              <span>{hex}</span>
              <span className="muted small">{role}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Type scale">
        <p style={{ fontSize: "var(--fs-h1)", fontWeight: 800, lineHeight: 1.25 }}>H1 40 · {t.heroTitle}</p>
        <p style={{ fontSize: "var(--fs-h2)", fontWeight: 800 }}>H2 32 · {s.title}</p>
        <p style={{ fontSize: "var(--fs-h3)", fontWeight: 800 }}>H3 26 · {t.todayReviseTitle}</p>
        <p>Body 18 (Gujarati 19, line-height 1.7) · {s.intro}</p>
        <p className="small muted">Small 15 minimum · {t.homePrivacy}</p>
      </Section>

      <Section title="Buttons">
        <div className="row">
          <button type="button" className="btn btn--primary">Primary</button>
          <button type="button" className="btn btn--secondary">Secondary</button>
          <button type="button" className="btn btn--accent">Accent</button>
          <button type="button" className="btn btn--danger">Danger</button>
          <button type="button" className="btn btn--danger-outline">Danger outline</button>
          <button type="button" className="btn btn--primary" disabled>Disabled</button>
          <button type="button" className="btn btn--secondary btn--sm">Small 48px</button>
        </div>
        <div className="row">
          <span className="mode-chip mode-chip--live"><span className="mode-chip__dot" aria-hidden="true" />{t.liveLabel}</span>
          <span className="mode-chip mode-chip--demo"><span className="mode-chip__dot" aria-hidden="true" />{t.demoLabel}</span>
          <span className="draft-pill">{t.draftPill}</span>
        </div>
      </Section>

      <Section title="Voice dock: all states (sample visuals)">
        <div className={css.dockGrid}>
          {docks.map((d) => (
            <div key={d.state} className={`${talk.dock} ${css.dockSample}`} data-sample-state={d.state}>
              <span className={css.dockState}>{d.state}</span>
              <div className={css.fakeWave} aria-hidden="true">
                {Array.from({ length: 18 }, (_, i) => (
                  <span key={i} style={{ transform: `scaleY(${d.wave ? 0.25 + ((i * 37) % 70) / 100 : 0.12})` }} />
                ))}
              </div>
              <p className={`${talk.status} ${d.state === "ERROR" ? talk.error : ""}`}>
                {d.state === "ERROR" && <AlertTriangle size={18} aria-hidden="true" />}
                {s.states[d.state as keyof typeof s.states]}
              </p>
              <div className={talk.dockRow}>
                <button type="button" className={talk.ctrl} disabled={d.state !== "SPEAKING"}>
                  {d.state === "SPEAKING" ? <Pause size={22} aria-hidden="true" /> : <Play size={22} aria-hidden="true" />}
                  <span>{d.state === "SPEAKING" ? s.pause : s.resume}</span>
                </button>
                <span className={`${talk.mic} ${d.mic}`} aria-hidden="true">{d.icon}</span>
                {d.state === "SPEAKING" || d.state === "LISTENING" ? (
                  <button type="button" className={`${talk.ctrl} ${talk.ctrlStop}`}>
                    <Square size={20} fill="currentColor" aria-hidden="true" /><span>{s.stop}</span>
                  </button>
                ) : (
                  <button type="button" className={talk.ctrl} disabled={d.state === "IDLE"}>
                    <RotateCcw size={22} aria-hidden="true" /><span>{s.replay}</span>
                  </button>
                )}
              </div>
            </div>
          ))}
          <div className={`${talk.dock} ${css.dockSample}`} data-sample-state="PAUSED">
            <span className={css.dockState}>PAUSED (playback)</span>
            <div className={css.fakeWave} aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <span key={i} />)}</div>
            <p className={talk.status}>{s.states.SPEAKING} · {s.pause}</p>
            <div className={talk.dockRow}>
              <button type="button" className={talk.ctrl}><Play size={22} aria-hidden="true" /><span>{s.resume}</span></button>
              <span className={`${talk.mic} ${talk.mic_SPEAKING}`} aria-hidden="true"><Mic size={40} /></span>
              <button type="button" className={`${talk.ctrl} ${talk.ctrlStop}`}><Square size={20} fill="currentColor" aria-hidden="true" /><span>{s.stop}</span></button>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Conversation bubbles">
        <div className={`${talk.log} ${css.log}`}>
          <div className={`${talk.bubble} ${talk.you}`}><span className={talk.who}>{s.you}</span><p>{lang === "gu" ? "મને OTP સમજાવો" : "Explain OTP to me"}</p></div>
          <div className={`${talk.bubble} ${talk.samjho}`}><span className={talk.who}>{s.samjho}</span><p>{lang === "gu" ? "OTP એક વખતનો ગુપ્ત કોડ છે." : "An OTP is a one-time secret code."}</p>
            <button type="button" className={talk.listen}><Volume2 size={16} aria-hidden="true" /> {s.listen}</button></div>
          <div className={`${talk.bubble} ${talk.samjho} ${talk.question}`}><span className={talk.who}>{s.samjho}</span><p>{lang === "gu" ? "હવે તમારા શબ્દોમાં કહો: OTP કોને આપી શકાય?" : "Now in your words: who can you give your OTP to?"}</p></div>
          <div className={`${talk.bubble} ${talk.samjho} ${talk.feedback}`}><span className={talk.who}>{s.samjho}</span><p>{lang === "gu" ? "સરસ! તમે સાચું કહ્યું." : "Well done! That's right."}</p></div>
          <div className={`${talk.bubble} ${talk.samjho} ${talk.safety}`}>
            <span className={talk.who}>{s.samjho}<span className={`${talk.level} ${talk.level_high_risk}`}><ShieldAlert size={14} aria-hidden="true" />{safety.levelHigh}</span></span>
            <p>{lang === "gu" ? "પહેલું, OTP કોઈને ન આપો." : "First, don't share the OTP with anyone."}</p>
          </div>
          <div className={`${talk.bubble} ${talk.heardBubble}`}>
            <span className={talk.who}>{s.samjho}</span>
            <p>{lang === "gu" ? "મેં આ સાંભળ્યું. બરાબર છે?" : "Did I hear right?"}</p>
            <p className={talk.heardQuote}>{lang === "gu" ? "“બેંકમાંથી ફોન આવ્યો, OTP માંગે છે.”" : "“Someone from the bank called and asked for my OTP.”"}</p>
            <div className={talk.heardActions}>
              <button type="button" className={talk.yesBtn}><CheckCircle2 size={18} aria-hidden="true" /> {lang === "gu" ? "હા, બરાબર" : "Yes, that's right"}</button>
              <button type="button" className={talk.fixBtn}>{lang === "gu" ? "સુધારો" : "Fix"}</button>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Voice command chips">
        <div className={talk.chips}>
          {s.quick.map((q) => <button key={q.say} type="button" className="chip">“{q.label}”</button>)}
        </div>
      </Section>

      <Section title="Safety level badges (words + icon + colour, never numbers)">
        <div className="row">
          <span className="level-badge level-badge--high_risk"><AlertTriangle size={20} aria-hidden="true" /> {safety.levelHigh}</span>
          <span className="level-badge level-badge--suspicious"><ShieldAlert size={20} aria-hidden="true" /> {safety.levelSuspicious}</span>
          <span className="level-badge level-badge--unclear"><HelpCircle size={20} aria-hidden="true" /> {safety.levelUnclear}</span>
          <span className="level-badge level-badge--likely_safe"><CheckCircle2 size={20} aria-hidden="true" /> {safety.levelSafe}</span>
        </div>
      </Section>

      <Section title="Revision timeline and progress">
        <div className={css.pair}>
          <div className="card"><RevisionTimeline currentIndex={1} label={t.timelineLabel} nowLabel={t.timelineNow} /></div>
          <div className="card" style={{ flexDirection: "row", alignItems: "center" }}>
            <svg className="ring" viewBox="0 0 80 80" role="img" aria-label="40%">
              <circle cx="40" cy="40" r="34" className="ring__track" />
              <circle cx="40" cy="40" r="34" className="ring__fill" strokeDasharray={213.6} strokeDashoffset={213.6 * 0.6} />
              <text x="40" y="45" textAnchor="middle" className="ring__text">40%</text>
            </svg>
            <span className="muted">{t.progressLearned}: 2/5</span>
          </div>
        </div>
      </Section>

      <Section title="Empty state">
        <div className="card empty-state">
          <CalendarClock size={40} aria-hidden="true" />
          <p>{t.reviseEmpty}</p>
          <button type="button" className="btn btn--primary">{t.learn}</button>
        </div>
      </Section>

      <Section title="RUKO pill (static sample)">
        <span className={css.rukoSample} aria-hidden="true">
          <Hand size={24} />
          <span><strong>RUKO</strong><small>{safety.rukoSub}</small></span>
        </span>
        <p className="muted small">Floating, ≥ 56px, bottom-centre on phones, bottom-right on desktop. Every page reserves a 96px safe zone.</p>
      </Section>
    </main>
  );
}
