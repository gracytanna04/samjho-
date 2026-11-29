import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SettingsProvider } from "@/components/SettingsProvider";
import { DemoBanner } from "@/components/DemoBanner";

export const metadata: Metadata = {
  title: "Samjho · સમજો",
  description: "Understand before you trust: banking literacy and scam safety.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1f5f8b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="gu">
      <body>
        <SettingsProvider>
          <DemoBanner />
          {children}
        </SettingsProvider>
      </body>
    </html>
  );
}
