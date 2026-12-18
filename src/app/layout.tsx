import type { Metadata } from "next";
import { Bricolage_Grotesque, Manrope } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { QuoteDrawer } from "@/components/QuoteDrawer";
import { JsonLd } from "@/components/JsonLd";
import { QuoteProvider } from "@/components/QuoteProvider";
import { LAUNCH, SITE } from "@/config/site";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-manrope", display: "swap" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], weight: ["300", "500", "600"], variable: "--font-bricolage", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: Event Management, Styling, Production and Event Hire Brisbane`, template: `%s · ${SITE.name}` },
  description:
    "Full-service event consultants in Brisbane. Event management, creative styling and theming, staging, lighting and audio visual, exhibition stands, brand activations and event hire. Browse our hire shop and request a quote.",
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "en_AU", siteName: SITE.name, images: [{ url: "/og.png", width: 1200, height: 630, alt: SITE.name }] },
  twitter: { card: "summary_large_image" },
  robots: LAUNCH.live ? undefined : { index: false, follow: false },
};

const ORG = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "EventPlanner"],
  "@id": `${SITE.url}/#business`,
  name: SITE.name,
  slogan: SITE.tagline,
  url: SITE.url,
  logo: `${SITE.url}/brand/anoble-logo.svg`,
  image: `${SITE.url}/og.png`,
  telephone: SITE.phone,
  address: { "@type": "PostalAddress", addressLocality: SITE.location.city, addressRegion: SITE.location.state, addressCountry: "AU" },
  areaServed: [{ "@type": "City", name: "Brisbane" }, { "@type": "State", name: "Queensland" }, { "@type": "Country", name: "Australia" }],
  sameAs: Object.values(SITE.social).filter(Boolean),
  knowsAbout: ["Event management", "Event styling", "Event theming", "Event hire", "Staging hire", "Lighting hire", "Audio visual hire", "Exhibition stands", "Brand activations", "Set design and construction"],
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
          <JsonLd data={ORG} />
          <QuoteDrawer />
        </QuoteProvider>
      </body>
    </html>
  );
}
