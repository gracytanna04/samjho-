"use client";

// Developer mode: on when the address has ?dev=1 (remembered for this tab),
// off with ?dev=0. Read in an effect so server and client HTML match.

import { useEffect, useState } from "react";

const KEY = "samjho.dev";

export function useDevMode(): boolean {
  const [dev, setDev] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("dev");
    if (q === "1") sessionStorage.setItem(KEY, "1");
    if (q === "0") sessionStorage.removeItem(KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the browser address once
    setDev(sessionStorage.getItem(KEY) === "1");
  }, []);
  return dev;
}
