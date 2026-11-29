import type { Metadata } from "next";
import { WelcomeScreen } from "@/components/screens/WelcomeScreen";

export const metadata: Metadata = { title: "Welcome · Samjho" };

export default function WelcomePage() {
  return <WelcomeScreen />;
}
