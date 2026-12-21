import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ItemBuy } from "@/components/ItemBuy";
import { Picture } from "@/components/Picture";
import { ProductCard } from "@/components/ProductCard";
import { SHOP, SITE } from "@/config/site";
import { WORK } from "@/data/work";
import { coverOf } from "@/lib/photos";
import { money } from "@/lib/format";
import { getCatalog, getProduct, listCategories, listProducts } from "@/lib/catalog";
import { JsonLd } from "@/components/JsonLd";
import { isPart, norm } from "@/lib/merch";
import { abs, clip } from "@/lib/seo";
import type { Product } from "@/lib/rms/types";

export const revalidate = 900;
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  // Review copies read Current RMS live; build item pages on first visit instead.
  if (process.env.VERCEL_ENV === "preview") return [];
  return (await getCatalog()).products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  const cat = (await listCategories()).find((c) => c.slug === p.category);
  const price = SHOP.showPrices && p.price !== null ? ` From ${money(p.price)} ${SHOP.rateLabel}.` : "";
  const fallback = `Hire ${p.name}${p.size ? ` (${p.size})` : ""} for your event in Brisbane, the Gold Coast and South East Queensland.${price} Add it to a quote online${cat ? ` with more ${cat.name.toLowerCase()} hire` : ""}.`;
  return {
    title: `${p.name} Hire Brisbane`,
    description: clip(p.description ? `${p.description}${price}` : fallback),
    alternates: { canonical: `/hire/item/${p.slug}` },
    openGraph: p.images?.[0] ? { images: [{ url: abs(p.images[0]), alt: p.name }] } : undefined,
  };
}

export default async function ItemPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const [cats, sameGroup, all] = await Promise.all([listCategories(), listProducts({ category: product.category }), listProducts()]);
  const cat = cats.find((c) => c.slug === product.category);
  const groupName = (p: { category: string }) => cats.find((c) => c.slug === p.category)?.name ?? "";
  // Items most often on the same Current RMS orders, parts left out; then the same group.
  const byId = new Map(all.map((p) => [p.id, p]));
  const hiredWith = (product.hiredWith ?? []).map((id) => byId.get(id)).filter((p): p is Product => !!p && !isPart(p, groupName(p))).slice(0, 4);
  const related = hiredWith.length >= 2 ? hiredWith : [...hiredWith, ...sameGroup.filter((p) => p.id !== product.id && !hiredWith.includes(p) && !isPart(p, groupName(p)))].slice(0, 4);
  const seenAt = WORK.filter((w) => w.look.some((l) => l.productSlug === product.slug || (l.name && norm(product.name).startsWith(norm(l.name).trimEnd()))));
  const gallery = ["Main photo (from Current RMS)", "Side angle", "Detail", "At an event"];

  const url = `${SITE.url}/hire/item/${product.slug}`;
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.description ?? `${product.name} for event hire in Brisbane.`,
      image: product.images.length ? product.images.map(abs) : undefined,
      sku: product.id,
      category: cat?.name,
      ...(product.size ? { size: product.size } : {}),
      brand: { "@type": "Brand", name: SITE.name },
      offers:
        product.price !== null
          ? {
              "@type": "Offer",
              url,
              priceCurrency: "AUD",
              price: product.price.toFixed(2),
              priceSpecification: {
                "@type": "UnitPriceSpecification",
                price: product.price.toFixed(2),
                priceCurrency: "AUD",
                valueAddedTaxIncluded: SHOP.pricesIncludeGst,
                unitText: SHOP.rateExplainer,
              },
              areaServed: { "@type": "State", name: "Queensland" },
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
        ...(cat ? [{ "@type": "ListItem", position: 3, name: cat.name, item: `${SITE.url}/hire/${cat.slug}` }] : []),
        { "@type": "ListItem", position: cat ? 4 : 3, name: product.name, item: url },
      ],
    },
  ];

  return (
    <>
      <JsonLd data={ld} />
      <section className="wrap stack" style={{ ["--gap" as string]: "20px", paddingTop: 24, paddingBottom: 56 }}>
        <p className="crumbs">
          <Link href="/">Home</Link> / <Link href="/hire">Hire shop</Link> / <Link href={`/hire/${product.category}`}>{cat?.name}</Link>
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 48 }}>
          <div style={{ flex: "1 1 480px", maxWidth: 640, minWidth: 0 }} className="stack">
            <Picture variant="tile" src={product.images[0]} alt={product.name} label={gallery[0]} style={{ aspectRatio: "1", fontSize: 14 }} />
            {product.images.length > 1 || !product.images.length ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: 12 }}>
              {gallery.map((g, i) => (
                <Picture key={g} variant="tile" alt={product.images[i] ? `${product.name}, photo ${i + 1}` : ""} label={g} src={product.images[i]} style={{ aspectRatio: "1", fontSize: 11, outline: i === 0 ? "2px solid var(--red)" : "none", outlineOffset: -2 }} />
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
                  <Picture src={coverOf(w.photos)} alt={w.title} label="Event photo with this piece" style={{ height: 240 }} />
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
            {hiredWith.length >= 2 ? (
              <>
                Often hired <span className="acc">with this</span>
              </>
            ) : (
              <>
                Complete the <span className="acc">look</span>
              </>
            )}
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
