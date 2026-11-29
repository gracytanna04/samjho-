"use client";

// Warm empty / offline / error state: a calm illustration, plain words, one action.

import type { ReactNode } from "react";
import { QuietHomeScene } from "../scenes";

export function StatePanel({ title, body, action, testId }: { title: string; body: string; action?: ReactNode; testId?: string }) {
  return (
    <section className="state-panel" data-testid={testId}>
      <QuietHomeScene alt="" className="state-panel__scene" />
      <h1 className="state-panel__title">{title}</h1>
      <p>{body}</p>
      {action}
    </section>
  );
}
