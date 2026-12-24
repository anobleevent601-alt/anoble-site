import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import { SERVICE_LANDINGS, landingHref } from "@/data/landing";
import { getCatalog } from "@/lib/catalog";
import { rankProducts } from "@/lib/merch";
import { abs, breadcrumbs, clip } from "@/lib/seo";

/**
 * Crawlable page per Current RMS hire group (e.g. /hire/staging), so each
 * group can rank for "<group> hire Brisbane". The main shop at /hire keeps
 * the filters; this is the plain, linkable version of one filter.
 */
export const revalidate = 900;
export const dynamicParams = true;

type Props = { params: Promise<{ group: string }> };

async function load(slug: string) {
  const { products, categories } = await getCatalog();
  const group = categories.find((c) => c.slug === slug);
  if (!group) return null;
  const items = rankProducts(products, categories, new Date()).products.filter((p) => p.category === slug);
  return items.length ? { group, items } : null;
}

export async function generateStaticParams() {
  if (process.env.VERCEL_ENV === "preview") return [];
  return (await getCatalog()).categories.filter((c) => c.slug !== "item" && c.slug !== "production").map((c) => ({ group: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load((await params).group);
  if (!d) return {};
  const examples = d.items.slice(0, 3).map((p) => p.name).join(", ");
  return {
    title: `${d.group.name} Hire Brisbane`,
    description: clip(`${d.group.name} hire in Brisbane and South East Queensland: ${d.items.length} items including ${examples}. Add pieces to a quote online and our team sends your pricing.`),
    alternates: { canonical: `/hire/${d.group.slug}` },
  };
}

export default async function HireGroupPage({ params }: Props) {
  const d = await load((await params).group);
  if (!d) notFound();
  const { group, items } = d;
  const words = group.name.toLowerCase();
  const guides = SERVICE_LANDINGS.filter((l) => l.hireWords.some((w) => words.includes(w))).slice(0, 3);
  const url = `/hire/${group.slug}`;
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `${group.name} hire`,
      url: abs(url),
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: items.length,
        itemListElement: items.slice(0, 60).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/hire/item/${p.slug}`), name: p.name })),
      },
    },
    breadcrumbs([["Event hire", "/hire"], [group.name, url]]),
  ];

  return (
    <>
      <JsonLd data={ld} />
      <section className="wrap stack" style={{ ["--gap" as string]: "18px", paddingTop: 28 }}>
        <p className="crumbs">
          <Link href="/">Home</Link> / <Link href="/hire">Hire shop</Link> / {group.name}
        </p>
        <h1 className="title">
          {group.name} <span className="acc">hire</span>
        </h1>
        <p className="lead" style={{ maxWidth: 820 }}>
          {group.blurb || `${items.length} ${group.name.toLowerCase()} pieces for hire in Brisbane, ranked by how often our clients book them.`} Add what you need to a quote and our team sends your pricing, with van delivery across South East Queensland or pick up in Brisbane.
        </p>
        <div className="row" style={{ ["--gap" as string]: "8px" }}>
          <Link href={`/hire?group=${group.slug}`} className="chip chip--line">Filter and search in the shop</Link>
          {guides.map((g) => (
            <Link key={g.slug} href={landingHref(g)} className="chip chip--line">{g.name}</Link>
          ))}
        </div>
      </section>
      <section className="wrap" style={{ padding: "28px var(--gutter) 72px" }}>
        <div className="grid grid--items" style={{ ["--min" as string]: "200px" }}>
          {items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </>
  );
}
