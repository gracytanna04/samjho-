"use client";

// Things that are never needed for the first screen load after it, so the
// first-open page becomes usable sooner on slow phones and networks (Part 5).
import dynamic from "next/dynamic";

const DevPanel = dynamic(() => import("./DevPanel").then((m) => m.DevPanel), { ssr: false });
const Celebration = dynamic(() => import("./companion/Celebration").then((m) => m.Celebration), { ssr: false });

export function LazyExtras() {
  return (
    <>
      <Celebration />
      <DevPanel />
    </>
  );
}
