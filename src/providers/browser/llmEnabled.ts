"use client";

// Does the server have an AI key? Asked once per visit. In its own file so Home stays small.

import { useEffect, useState } from "react";

let enabledPromise: Promise<boolean> | null = null;

export function llmEnabled(): Promise<boolean> {
  enabledPromise ??= fetch("/api/speech/status", { cache: "no-store" })
    .then((r) => r.json())
    .then((d: { llm?: boolean }) => Boolean(d.llm))
    .catch(() => false);
  return enabledPromise;
}

/** False until the server says yes, so nothing is offered that does not work. */
export function useLlmEnabled(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let here = true;
    void llmEnabled().then((v) => { if (here) setOn(v); });
    return () => { here = false; };
  }, []);
  return on;
}
