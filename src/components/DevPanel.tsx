"use client";

// Developer panel: per-turn voice timings. Only shown with ?dev=1
// (remembered for this browser tab). Shows numbers only, never what was said.

import { useEffect, useState, useSyncExternalStore } from "react";
import { clearTimings, getTimings, subscribeTimings } from "@/voice/timing";
import { clearAudioCache } from "@/voice/audioCache";

const KEY = "samjho.dev";
const EMPTY: never[] = [];

export function useDevMode(): boolean {
  const [dev, setDev] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("dev");
    if (q === "1") sessionStorage.setItem(KEY, "1");
    if (q === "0") sessionStorage.removeItem(KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the URL once on the client
    setDev(sessionStorage.getItem(KEY) === "1");
  }, []);
  return dev;
}

const ms = (v?: number) => (v === undefined ? "—" : `${v} ms`);

export function DevPanel() {
  const dev = useDevMode();
  const turns = useSyncExternalStore(subscribeTimings, getTimings, () => EMPTY);
  const [open, setOpen] = useState(true);
  if (!dev) return null;
  return (
    <aside className="dev-panel" aria-label="Developer timings">
      <div className="dev-panel__head">
        <strong>Dev · voice timings</strong>
        <button type="button" onClick={() => setOpen((o) => !o)}>{open ? "Hide" : "Show"}</button>
      </div>
      {open && (
        <>
          <table>
            <thead>
              <tr><th>#</th><th>Input</th><th>STT</th><th>First audio</th><th>Total</th><th>Chunks (cache/live)</th></tr>
            </thead>
            <tbody>
              {turns.length === 0 && <tr><td colSpan={6}>No turns yet. Speak or type on Talk to Samjho.</td></tr>}
              {turns.map((t) => (
                <tr key={t.id}>
                  <td>{t.id}</td><td>{t.source}</td><td>{ms(t.sttMs)}</td><td>{ms(t.firstAudioMs)}</td><td>{ms(t.totalMs)}</td>
                  <td>{t.cachedChunks}/{t.liveChunks}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="dev-panel__actions">
            <button type="button" onClick={clearTimings}>Clear timings</button>
            <button type="button" onClick={() => void clearAudioCache()}>Clear audio cache</button>
          </div>
        </>
      )}
    </aside>
  );
}
