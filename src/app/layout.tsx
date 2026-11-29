import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource/noto-sans-gujarati/400.css";
import "@fontsource/noto-sans-gujarati/500.css";
import "@fontsource/noto-sans-gujarati/600.css";
import "@fontsource/noto-sans-gujarati/700.css";
import "./globals.css";
import { SettingsProvider } from "@/components/SettingsProvider";
import { DemoBanner } from "@/components/DemoBanner";
import { AppHeader } from "@/components/AppHeader";

export const metadata: Metadata = {
  title: "Samjho · સમજો",
  description: "Understand Before You Trust: banking literacy and scam safety.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#142B45",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="gu">
      <body>
        <SettingsProvider>
          <AppHeader />
          <DemoBanner />
          {children}
        </SettingsProvider>
      </body>
    </html>
  );
}
