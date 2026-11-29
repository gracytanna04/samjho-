import type { Metadata } from "next";
import { RukoScreen } from "@/components/screens/RukoScreen";

export const metadata: Metadata = { title: "RUKO · Samjho" };

export default function RukoPage() {
  return <RukoScreen />;
}
