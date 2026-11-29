import type { Metadata } from "next";
import { AboutScreen } from "@/components/screens/AboutScreen";

export const metadata: Metadata = { title: "About · Samjho" };

export default function Page() {
  return <AboutScreen />;
}
