import type { Metadata } from "next";
import Link from "next/link";
import { ShopBrowser } from "@/components/ShopBrowser";
import { THEMES } from "@/data/catalog";
import { rms } from "@/lib/rms";

export const metadata: Metadata = {
  title: "Hire shop: styling",
  description: "Hire event styling stock in Brisbane: decor, table decor, linen, furniture, backdrops, props, flats, drapes and Christmas. Check dates and request a quote.",
};

export default async function HirePage({ searchParams }: { searchParams: Promise<{ group?: string; theme?: string }> }) {
  const sp = await searchParams;
  const [cats, products] = await Promise.all([rms().listCategories(), rms().listProducts({ department: "styling" })]);
  const groups = cats.filter((c) => c.department === "styling");
  const group = groups.some((g) => g.slug === sp.group) ? sp.group : undefined;
  const theme = THEMES.includes(sp.theme ?? "") ? sp.theme : undefined;

  return (
    <>
      <section className="wrap stack" style={{ ["--gap" as string]: "18px", paddingTop: 28 }}>
        <p className="crumbs">
          <Link href="/">Home</Link> / Hire shop / Styling
        </p>
        <div className="row between end" style={{ gap: 16 }}>
          <h1 className="title">Styling</h1>
          <div className="row small" style={{ ["--gap" as string]: "8px", fontWeight: 600 }}>
            <span className="chip is-on">Styling</span>
            <span className="chip" id="exhibition" style={{ cursor: "default", color: "#666" }}>Exhibition · coming next</span>
            <Link href="/hire/production" className="chip chip--line">Production · enquire</Link>
          </div>
        </div>
      </section>
      <ShopBrowser products={products} groups={groups} initialGroup={group} initialTheme={theme} themes={THEMES} />
    </>
  );
}
