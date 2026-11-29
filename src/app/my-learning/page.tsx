import type { Metadata } from "next";
import { MyLearningScreen } from "@/components/screens/MyLearningScreen";

export const metadata: Metadata = { title: "My learning · Samjho" };

export default function Page() {
  return <MyLearningScreen />;
}
