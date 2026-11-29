import type { Metadata } from "next";
import { PrivacyScreen } from "@/components/screens/PrivacyScreen";

export const metadata: Metadata = { title: "Privacy · Samjho" };

export default function Page() {
  return <PrivacyScreen />;
}
