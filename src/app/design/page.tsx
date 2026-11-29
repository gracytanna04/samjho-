import type { Metadata } from "next";
import { DesignSheet } from "@/components/design/DesignSheet";

// Component sheet for the voice-first design system. Not linked from the app.
export const metadata: Metadata = {
  title: "Samjho · Design system",
  robots: { index: false },
};

export default function Page() {
  return <DesignSheet />;
}
