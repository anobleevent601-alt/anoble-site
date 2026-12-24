import type { Metadata } from "next";
import { Bricolage_Grotesque, Manrope } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { QuoteDrawer } from "@/components/QuoteDrawer";
import { JsonLd } from "@/components/JsonLd";
import { QuoteProvider } from "@/components/QuoteProvider";
import { LAUNCH, SITE } from "@/config/site";
import { BUSINESS_ID, WEBSITE_ID } from "@/lib/seo";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-manrope", display: "swap" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], weight: ["300", "500", "600"], variable: "--font-bricolage", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: Event Styling, Production and Event Hire Brisbane`, template: `%s · ${SITE.name}` },
  description:
    "Brisbane event company: event styling and theming, staging, lighting, exhibition stands, brand activations and event hire. Browse the hire shop and request a quote.",
  applicationName: SITE.name,
  formatDetection: { telephone: true },
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "en_AU", siteName: SITE.name, url: "/", images: [{ url: "/og.png", width: 1200, height: 630, alt: SITE.name }] },
  twitter: { card: "summary_large_image" },
  robots: LAUNCH.live ? undefined : { index: false, follow: false },
};

const ORG = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "EventPlanner"],
  "@id": BUSINESS_ID,
  name: SITE.name,
  slogan: SITE.tagline,
  description:
    "Full-service event company in Brisbane: event management, creative styling and theming, staging, lighting and audio visual, exhibition stands, brand activations, set design and construction, and event hire.",
  url: SITE.url,
  logo: `${SITE.url}/brand/anoble-logo.svg`,
  image: `${SITE.url}/og.png`,
  telephone: SITE.phone,
  // Client asked for Brisbane only, no street address (17 Dec 2026): a service-area business.
  address: { "@type": "PostalAddress", addressLocality: SITE.location.city, addressRegion: SITE.location.state, addressCountry: "AU" },
  areaServed: [
    { "@type": "City", name: "Brisbane" },
    { "@type": "City", name: "Gold Coast" },
    { "@type": "City", name: "Logan" },
    { "@type": "State", name: "Queensland" },
    { "@type": "Country", name: "Australia" },
  ],
  foundingDate: "2005", // TODO(client): confirm (Tony: the business turns 21 in 2026)
  founder: { "@type": "Person", name: "Tony Noble", jobTitle: "Founder and Event Technical Director" },
  sameAs: Object.values(SITE.social).filter((u) => u && !/facebook\.com\/?$/.test(u)),
  knowsAbout: ["Event management", "Event styling", "Event theming", "Event hire", "Staging hire", "Pipe and drape hire", "Truss hire", "Lighting hire", "Audio visual hire", "Exhibition stands", "Brand activations", "Set design and construction", "Theatre sets", "Christmas decorations"],
  hasOfferCatalog: { "@type": "OfferCatalog", name: "Event hire", url: `${SITE.url}/hire` },
};

const WEBSITE = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: SITE.url,
  name: SITE.name,
  inLanguage: "en-AU",
  publisher: { "@id": BUSINESS_ID },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU" className={`${manrope.variable} ${bricolage.variable}`}>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <QuoteProvider>
          {!LAUNCH.live && <div className="preview-flag">Private preview. Prices, photos and wording are still being finalised.</div>}
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <JsonLd data={[ORG, WEBSITE]} />
          <QuoteDrawer />
        </QuoteProvider>
      </body>
    </html>
  );
}
