import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@fontsource/noto-sans-gujarati/500.css";
import "@fontsource/noto-sans-gujarati/700.css";
// Fonts for planned languages are added back when a language is actually offered
// (keeps the CSS every page downloads small on cheap phones).
import "./globals.css";
import { SettingsProvider } from "@/components/SettingsProvider";
import { LearningProvider } from "@/components/LearningProvider";
import { CompanionProvider } from "@/components/CompanionProvider";
import { OfflineBanner } from "@/components/companion/OfflineBanner";
import { VoiceRestingBanner } from "@/components/companion/VoiceRestingBanner";
import { LearningTracker } from "@/components/LearningTracker";
import { TestModeBanner } from "@/components/TestModeBanner";
import { DemoBanner } from "@/components/DemoBanner";
import { AppHeader } from "@/components/AppHeader";
import { GlobalRuko } from "@/components/GlobalRuko";
import { LazyExtras } from "@/components/LazyExtras";
import { OfflineSupport } from "@/components/OfflineSupport";
import { UndoBar } from "@/components/UndoBar";
import { DEFAULT_LANGUAGE, availableLanguages } from "@/i18n/languages";

// Applies the saved comfort settings (text size, bright mode) before the first paint,
// so the page never jumps when they load. Reads only this device's localStorage.
const COMFORT_SCRIPT = `try{var s=JSON.parse(localStorage.getItem("samjho.settings.v1")||"{}");var r=document.documentElement;r.dataset.textSize=["large","xl","huge"].indexOf(s.textSize)>=0?s.textSize:"large";if(s.bright===true)r.dataset.contrast="bright";if(${JSON.stringify(availableLanguages().map((l) => l.code))}.indexOf(s.language)>=0)r.lang=s.language;var c=JSON.parse(localStorage.getItem("samjho.companion.v1")||"{}");if(c.onboarded!==true)r.dataset.firstOpen="1";}catch(e){}`;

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
    <html lang={DEFAULT_LANGUAGE} data-text-size="large" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: COMFORT_SCRIPT }} />
      </head>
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
              <UndoBar />
              <LearningTracker />
              <LazyExtras />
              <OfflineSupport />
            </CompanionProvider>
          </LearningProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
