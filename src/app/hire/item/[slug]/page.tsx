import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ItemBuy } from "@/components/ItemBuy";
import { Picture } from "@/components/Picture";
import { ProductCard } from "@/components/ProductCard";
import { SHOP, SITE } from "@/config/site";
import { WORK } from "@/data/work";
import { money } from "@/lib/format";
import { getCatalog, getProduct, listCategories, listProducts } from "@/lib/catalog";
import { JsonLd } from "@/components/JsonLd";

export const revalidate = 900;
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  // Review copies read Current RMS live; build item pages on first visit instead.
  if (process.env.VERCEL_ENV === "preview") return [];
  return (await getCatalog()).products.filter((p) => p.department !== "production").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  return p
    ? {
        title: `${p.name} Hire Brisbane`,
        description: p.description ?? `Hire ${p.name} for your event in Brisbane and South East Queensland. Add it to a quote online.`,
        alternates: { canonical: `/hire/item/${p.slug}` },
        openGraph: p.images?.[0] ? { images: [p.images[0]] } : undefined,
      }
    : {};
}

export default async function ItemPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product || product.department === "production") notFound();

  const [cats, sameGroup] = await Promise.all([listCategories(), listProducts({ category: product.category })]);
  const cat = cats.find((c) => c.slug === product.category);
  const all = await listProducts({ department: "styling" });
  const related = [
    ...sameGroup.filter((p) => p.id !== product.id),
    ...all.filter((p) => p.id !== product.id && p.category !== product.category && p.themes.some((t) => product.themes.includes(t))),
  ].slice(0, 4);
  const seenAt = WORK.filter((w) => w.look.some((l) => l.productSlug === product.slug));
  const gallery = ["Main photo (from Current RMS)", "Side angle", "Detail", "At an event"];

  const url = `${SITE.url}/hire/item/${product.slug}`;
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.description ?? `${product.name} for event hire in Brisbane.`,
      image: product.images.length ? product.images : undefined,
      sku: product.id,
      category: cat?.name,
      brand: { "@type": "Brand", name: SITE.name },
      offers:
        product.price !== null
          ? {
              "@type": "Offer",
              url,
              priceCurrency: "AUD",
              price: product.price.toFixed(2),
              availability: "https://schema.org/InStock",
              businessFunction: "http://purl.org/goodrelations/v1#LeaseOut",
              seller: { "@id": `${SITE.url}/#business` },
            }
          : undefined,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
        { "@type": "ListItem", position: 2, name: "Event hire", item: `${SITE.url}/hire` },
        ...(cat ? [{ "@type": "ListItem", position: 3, name: cat.name, item: `${SITE.url}/hire?group=${cat.slug}` }] : []),
        { "@type": "ListItem", position: cat ? 4 : 3, name: product.name, item: url },
      ],
    },
  ];

  return (
    <>
      <JsonLd data={ld} />
      <section className="wrap stack" style={{ ["--gap" as string]: "20px", paddingTop: 24, paddingBottom: 56 }}>
        <p className="crumbs">
          <Link href="/">Home</Link> / <Link href="/hire">Styling</Link> / <Link href={`/hire?group=${product.category}`}>{cat?.name}</Link>
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 48 }}>
          <div style={{ flex: "999 1 520px", minWidth: 0 }} className="stack">
            <Picture variant="tile" src={product.images[0]} alt={product.name} label={gallery[0]} style={{ aspectRatio: "1", fontSize: 14, maxWidth: 640 }} />
            {product.images.length > 1 || !product.images.length ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: 12 }}>
              {gallery.map((g, i) => (
                <Picture key={g} variant="tile" alt="" label={g} src={product.images[i]} style={{ aspectRatio: "1", fontSize: 11, outline: i === 0 ? "2px solid var(--red)" : "none", outlineOffset: -2 }} />
              ))}
            </div>
            ) : null}
          </div>
          <div style={{ flex: "1 1 360px" }} className="stack">
            <div>
              <p className="eyebrow eyebrow--red" style={{ fontSize: 12 }}>
                {cat?.name}
                {product.themes.length ? ` · ${product.themes.join(", ")}` : ""}
              </p>
              <h1 className="title title--sm" style={{ marginTop: 10 }}>{product.name}</h1>
            </div>
            <p style={{ margin: 0, fontSize: 22 }}>
              {SHOP.showPrices && product.price !== null ? (
                <>
                  <b>{money(product.price)}</b> <span className="small muted">{SHOP.rateLabel} ({SHOP.rateExplainer})</span>
                </>
              ) : (
                <>
                  <b>{SHOP.priceOnRequestLabel}</b> <span className="small muted">Add it to your quote and we&apos;ll price it.</span>
                </>
              )}
            </p>
            <p style={{ margin: 0, fontSize: 15, color: "#333" }}>
              {product.description ?? "[Short description, written for the web. Most Current RMS descriptions are empty, so the team writes these for launch items.]"}
            </p>
            <ItemBuy product={product} />
            <dl style={{ margin: 0 }}>
              {[
                ["Size", product.size ?? "Ask us"],
                ["Group", cat?.name ?? ""],
                ["Delivery", "Van from $60 by area, or pick up in Brisbane"],
                ["Damage waiver", SHOP.damageWaiver.mode === "percent" ? `${SHOP.damageWaiver.percent}% of hire` : "Added to your quote by our team"],
              ].map(([k, v]) => (
                <div key={k} className="sum">
                  <dt className="muted">{k}</dt>
                  <dd style={{ margin: 0, textAlign: "right" }}>{v}</dd>
                </div>
              ))}
            </dl>
            <Link href="/about#hire-terms" className="small" style={{ textDecoration: "underline" }}>
              Hire terms and delivery zones
            </Link>
          </div>
        </div>
      </section>

      {seenAt.length > 0 && (
        <section className="round panel-warm">
          <div className="wrap stack" style={{ padding: "56px var(--gutter)", ["--gap" as string]: "20px" }}>
            <h2 className="h h--m">
              Seen <span className="acc">at</span>
            </h2>
            <div className="grid" style={{ ["--min" as string]: "280px" }}>
              {seenAt.map((w) => (
                <Link key={w.slug} href={`/work/${w.slug}`} className="stack" style={{ ["--gap" as string]: "8px" }}>
                  <Picture alt={w.title} label="Event photo with this piece" style={{ height: 240 }} />
                  <span style={{ fontWeight: 600 }}>{w.title.replace(/:.*$/, "")} →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="wrap stack" style={{ padding: "56px var(--gutter) 72px", ["--gap" as string]: "20px" }}>
          <h2 className="h h--m">
            Complete the <span className="acc">look</span>
          </h2>
          <div className="grid" style={{ ["--min" as string]: "200px" }}>
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
