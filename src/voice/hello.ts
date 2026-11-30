"use client";

// The spoken hello ("Namaste, Asha! I'm Samjho. Ask me anything about banking.")
// Said once when you land, on Home or Talk, not twice in a row.
// Browsers block sound before the first tap: then the first tap anywhere
// (not on a button or link) plays it.

import { useEffect, useRef } from "react";
import type { LanguageCode } from "@/i18n/languages";
import { speakText } from "./speak";
import { SpeechError } from "@/lib/speechErrors";

const KEY = "samjho.hello.at";
const QUIET_MS = 2 * 60_000;

export function helloSpokenRecently(): boolean {
  try {
    return Date.now() - Number(sessionStorage.getItem(KEY) ?? 0) < QUIET_MS;
  } catch {
    return false;
  }
}

export function markHelloSpoken(): void {
  try {
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    // private mode: fine
  }
}

/** Home: speak the hello once on arrival (live voice only). */
export function useSpokenHello(text: string, language: LanguageCode, enabled: boolean): void {
  const started = useRef(false);
  useEffect(() => {
    if (!enabled || !text || started.current || helloSpokenRecently()) return;
    started.current = true;
    let cancelled = false;
    let onTap: ((e: Event) => void) | null = null;
    const say = () => speakText(text, language).then(markHelloSpoken);
    say().catch((err) => {
      if (cancelled || !(err instanceof SpeechError) || err.code !== "playback_failed") return;
      onTap = (e: Event) => {
        if ((e.target as HTMLElement | null)?.closest("a, button, input, textarea, select")) return;
        window.removeEventListener("pointerdown", onTap!);
        void say().catch(() => {});
      };
      window.addEventListener("pointerdown", onTap);
    });
    return () => {
      cancelled = true;
      if (onTap) window.removeEventListener("pointerdown", onTap);
    };
  }, [enabled, text, language]);
}
