import type { Metadata } from "next";
import Link from "next/link";
import { ShopBrowser } from "@/components/ShopBrowser";
import { activeSeasons } from "@/config/site";
import { listCategories, listProducts, themesFor } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Event Hire Brisbane: Styling, Decor, Furniture and Props",
  description:
    "Browse and hire premium event styling, decor, furniture, bars, backdrops and props in Brisbane. Add pieces to a quote and our team will send you pricing.",
  alternates: { canonical: "/hire" },
};

export default async function HirePage({ searchParams }: { searchParams: Promise<{ group?: string; theme?: string }> }) {
  const sp = await searchParams;
  const [groups, products] = await Promise.all([listCategories("styling"), listProducts({ department: "styling" })]);
  const themes = themesFor(products);
  const group = groups.some((g) => g.slug === sp.group) ? sp.group : undefined;
  const theme = themes.includes(sp.theme ?? "") ? sp.theme : undefined;
  const season = activeSeasons().find((s) => themes.includes(s.theme));

  return (
    <>
      <section className="wrap stack" style={{ ["--gap" as string]: "18px", paddingTop: 28 }}>
        <p className="crumbs">
          <Link href="/">Home</Link> / Hire shop / Styling
        </p>
        <div className="row between end" style={{ gap: 16 }}>
          <h1 className="title">Event hire</h1>
          <div className="row small" style={{ ["--gap" as string]: "8px", fontWeight: 600 }}>
            <span className="chip is-on">Styling</span>
            <Link href="/hire/production" className="chip chip--line">Production</Link>
            <span className="chip" id="exhibition" style={{ cursor: "default", color: "#666" }}>Exhibition · coming soon</span>
          </div>
        </div>
        <div className="row" style={{ gap: "12px 40px", alignItems: "flex-start" }}>
          <p className="lead" style={{ flex: "1 1 420px" }}>
            Our hire collection is curated to give you premium styling pieces, decor, bars, staging, props and event infrastructure, all
            ready to browse and add to a quote.
          </p>
          <p className="muted" style={{ flex: "1 1 420px", margin: 0, maxWidth: 560 }}>
            Looking for something beyond the collection? We source specialist pieces through our supplier network across Australia, and
            when the perfect piece doesn&apos;t exist, our workshop designs and builds it for your event.
          </p>
        </div>
      </section>
      <ShopBrowser
        products={products}
        groups={groups}
        initialGroup={group}
        initialTheme={theme}
        themes={themes}
        season={season ? { theme: season.theme, headline: season.headline } : undefined}
      />
    </>
  );
}
