"use client";

// Listens to learning events and keeps on-device counts for "My learning", and,
// only when researcher mode is on, the study log. The researcher panel's code is
// loaded only when study mode is actually switched on (keeps every page light).

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { onLearningEvent } from "@/lib/learningEvents";
import { applyEvent, loadMetrics, saveMetrics } from "@/lib/metrics";
import { applyStudyEvent, loadStudy, saveStudy } from "@/lib/study";

const StudyPanel = dynamic(() => import("./StudyPanel").then((m) => m.StudyPanel), { ssr: false });

export function LearningTracker() {
  const [study, setStudy] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("study");
    // Mount the panel when ?study is present (it switches mode on/off) or a study is active.
    const id = setTimeout(() => setStudy(q === "1" || q === "0" || loadStudy().active), 0);
    const off = onLearningEvent((e, at) => {
      saveMetrics(applyEvent(loadMetrics(), e));
      const s = loadStudy();
      if (s.active) {
        saveStudy(applyStudyEvent(s, e, at));
        window.dispatchEvent(new Event("samjho:study-changed"));
      }
    });
    return () => {
      clearTimeout(id);
      off();
    };
  }, []);
  return study ? <StudyPanel /> : null;
}
