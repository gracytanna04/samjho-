import type { Metadata } from "next";
import { FamilySummaryView } from "@/components/screens/FamilySummaryView";

export const metadata: Metadata = { title: "Samjho · learning summary", robots: { index: false } };

export default function Page() {
  return <FamilySummaryView />;
}
