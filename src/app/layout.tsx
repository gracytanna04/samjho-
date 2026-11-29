import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@fontsource/noto-sans-gujarati/500.css";
import "@fontsource/noto-sans-gujarati/700.css";
// Other Indian scripts (planned languages). Each only downloads when used.
import "@fontsource/noto-sans-devanagari/500.css";
import "@fontsource/noto-sans-bengali/500.css";
import "@fontsource/noto-sans-tamil/500.css";
import "@fontsource/noto-sans-telugu/500.css";
import "@fontsource/noto-sans-kannada/500.css";
import "@fontsource/noto-sans-gurmukhi/500.css";
import "@fontsource/noto-sans-malayalam/500.css";
import "@fontsource/noto-sans-oriya/500.css";
import "./globals.css";
import { SettingsProvider } from "@/components/SettingsProvider";
import { LearningProvider } from "@/components/LearningProvider";
import { CompanionProvider } from "@/components/CompanionProvider";
import { Celebration } from "@/components/companion/Celebration";
import { OfflineBanner } from "@/components/companion/OfflineBanner";
import { VoiceRestingBanner } from "@/components/companion/VoiceRestingBanner";
import { LearningTracker } from "@/components/LearningTracker";
import { TestModeBanner } from "@/components/TestModeBanner";
import { DemoBanner } from "@/components/DemoBanner";
import { AppHeader } from "@/components/AppHeader";
import { GlobalRuko } from "@/components/GlobalRuko";
import { DevPanel } from "@/components/DevPanel";
import { OfflineSupport } from "@/components/OfflineSupport";

export const metadata: Metadata = {
  title: "Samjho · સમજો",
  description: "Understand Before You Trust: banking literacy and scam safety.",
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Samjho", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#10243A",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="gu">
      <body>
        <SettingsProvider>
          <LearningProvider>
            <CompanionProvider>
              <a href="#main" className="skip-link">Skip to content</a>
              <AppHeader />
              <OfflineBanner />
              <VoiceRestingBanner />
              <DemoBanner />
              <TestModeBanner />
              <div id="main">{children}</div>
              <GlobalRuko />
              <Celebration />
              <LearningTracker />
              <DevPanel />
              <OfflineSupport />
            </CompanionProvider>
          </LearningProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
