import { Suspense } from "react";
import type { Metadata } from "next";
import { TodayScreen } from "@/components/screens/TodayScreen";

export const metadata: Metadata = { title: "Today's talk · Samjho" };

export default function TodayPage() {
  return (
    <Suspense fallback={<main className="page page--narrow" />}>
      <TodayScreen />
    </Suspense>
  );
}
