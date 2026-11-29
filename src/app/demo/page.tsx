import type { Metadata } from "next";
import { DemoScreen } from "@/components/screens/DemoScreen";

export const metadata: Metadata = { title: "Try Samjho in 3 minutes" };

export default function Page() {
  return <DemoScreen />;
}
