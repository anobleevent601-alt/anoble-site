import type { Metadata } from "next";
import Link from "next/link";
import { ProductionBrowser } from "@/components/ProductionBrowser";
import { listCategories, listProducts } from "@/lib/catalog";

export const revalidate = 900;

export const metadata: Metadata = {
  title: "Staging, Lighting and Audio Visual Hire Brisbane",
  alternates: { canonical: "/hire/production" },
  description: "Shortlist audio, lighting, vision, staging and rigging, and our production team scopes crew, power and transport for your venue.",
};

export default async function ProductionPage() {
  const [groups, products] = await Promise.all([listCategories("production"), listProducts({ department: "production" })]);
  return (
    <div className="round panel-ink" style={{ marginTop: 8 }}>
      <section className="wrap row between end" style={{ gap: 24, padding: "40px var(--gutter) 28px" }}>
        <div className="stack">
          <p className="crumbs" style={{ color: "#bbb" }}>
            <Link href="/hire">Hire shop</Link> / Production
          </p>
          <h1 className="title">Production</h1>
        </div>
        <p style={{ margin: 0, maxWidth: 460, color: "#ccc" }}>
          Audio, lighting, vision, staging and rigging. These jobs need crew, power and transport planned around your venue, so instead of a cart
          price, shortlist what you need and our production team scopes it.
        </p>
      </section>
      <ProductionBrowser products={products} groups={groups} />
    </div>
  );
}
