import type { Metadata } from "next";
import Link from "next/link";
import { KitRow } from "@/components/KitRow";
import { ShopBrowser } from "@/components/ShopBrowser";
import { getCatalog } from "@/lib/catalog";
import { momentsWithStock, rankProducts, resolveKits } from "@/lib/merch";
import type { Department, Product } from "@/lib/rms/types";

export const metadata: Metadata = {
  title: "Event Hire Brisbane: Staging, Drape and Styling",
  description:
    "Browse and hire staging, pipe and drape, styling, decor, furniture, bars and exhibition stock in Brisbane. Add pieces or ready-made kits to a quote and our team sends your pricing.",
  alternates: { canonical: "/hire" },
};

const DEPTS: Department[] = ["styling", "production", "exhibition"];

/** What the browser needs per product (drops order history detail to keep the page small). */
const slim = (p: Product): Product => ({ ...p, ordersByMonth: undefined, hiredWith: undefined, accessories: p.accessories, tags: undefined });

export default async function HirePage({ searchParams }: { searchParams: Promise<{ dept?: string; group?: string; moment?: string; theme?: string }> }) {
  const sp = await searchParams;
  const { products, categories } = await getCatalog();
  const now = new Date();
  const ranked = rankProducts(products, categories, now);
  const moments = momentsWithStock(products, categories, now).map(({ id, name, headline, live, count }) => ({ id, name, headline, live, count }));
  const kits = resolveKits(products);

  const dept = DEPTS.find((d) => d === sp.dept);
  const group = categories.some((g) => g.slug === sp.group) ? sp.group : undefined;
  const moment = moments.find((m) => m.id === (sp.moment ?? sp.theme))?.id;

  return (
    <>
      <section className="wrap stack" style={{ ["--gap" as string]: "18px", paddingTop: 28 }}>
        <p className="crumbs">
          <Link href="/">Home</Link> / Hire shop
        </p>
        <h1 className="title">Event hire</h1>
        <div className="row" style={{ gap: "12px 40px", alignItems: "flex-start" }}>
          <p className="lead" style={{ flex: "1 1 420px" }}>
            Staging, pipe and drape, styling pieces, furniture, bars and exhibition stock, all ready to browse and add to a quote.
          </p>
          <p className="muted shop__aside" style={{ flex: "1 1 420px", margin: 0, maxWidth: 560 }}>
            Looking for something beyond the collection? We source specialist pieces through our supplier network across Australia, and
            when the perfect piece doesn&apos;t exist, our workshop designs and builds it for your event.
          </p>
        </div>
      </section>
      <ShopBrowser
        products={ranked.products.map(slim)}
        groups={categories}
        often={ranked.often}
        moments={moments}
        initialDept={dept}
        initialGroup={group}
        initialMoment={moment}
        intro={<KitRow kits={kits} />}
      />
      {/* Plain links to every hire group page, for search engines and anyone who prefers a list. */}
      <section className="wrap stack" style={{ padding: "8px var(--gutter) 56px", ["--gap" as string]: "14px" }}>
        <h2 className="h h--s">Browse by category</h2>
        <nav className="row" style={{ ["--gap" as string]: "8px" }} aria-label="Hire categories">
          {categories
            .filter((c) => c.slug !== "item" && c.slug !== "production" && products.some((p) => p.category === c.slug))
            .map((c) => (
              <Link key={c.slug} href={`/hire/${c.slug}`} className="chip chip--line">{c.name}</Link>
            ))}
        </nav>
      </section>
    </>
  );
}
