import type { Metadata } from "next";
import { Bricolage_Grotesque, Manrope } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { QuoteDrawer } from "@/components/QuoteDrawer";
import { QuoteProvider } from "@/components/QuoteProvider";
import { LAUNCH, SITE } from "@/config/site";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-manrope", display: "swap" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-bricolage", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} · Event theming, styling and prop hire, Brisbane`, template: `%s · ${SITE.name}` },
  description:
    "Event management, theming, set design and builds, staging, lighting and prop hire. Browse our hire stock, check availability for your dates and request a quote.",
  robots: LAUNCH.live ? undefined : { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU" className={`${manrope.variable} ${bricolage.variable}`}>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <QuoteProvider>
          {!LAUNCH.live && <div className="preview-flag">Private preview. Stock, prices and photos are samples.</div>}
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <QuoteDrawer />
        </QuoteProvider>
      </body>
    </html>
  );
}
