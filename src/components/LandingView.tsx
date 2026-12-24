import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import { WorkGrid } from "@/components/WorkGrid";
import { DELIVERY_ZONES, SHOP, SITE } from "@/config/site";
import { findLanding, landingHref, type Faq, type Landing } from "@/data/landing";
import { WORK } from "@/data/work";
import { SERVICES } from "@/data/copy";
import { getCatalog } from "@/lib/catalog";
import { rankProducts } from "@/lib/merch";
import { BUSINESS_ID, abs, breadcrumbs, faqLd } from "@/lib/seo";
import type { Category, Product } from "@/lib/rms/types";

const money = (n: number) => `$${n}`;

/** FAQs every landing page answers, built from the live shop settings so they stay true. */
export function commonFaqs(area?: string): Faq[] {
  const zone = area ? DELIVERY_ZONES.find((z) => z.name.toLowerCase().replace(/\s+/g, "-") === area || (area === "brisbane" && z.id === "city")) : undefined;
  const zones = DELIVERY_ZONES.map((z) => `${money(z.price)} ${z.name}`).join(", ");
  return [
    {
      q: "How do I get a quote?",
      a: `Browse the hire shop, add pieces to your quote and send it with your event details. Our team replies within ${SHOP.quoteTurnaround} with pricing. Nothing is booked or paid online.`,
    },
    ...(SHOP.showPrices
      ? [{ q: "How are hire prices worked out?", a: `Prices in the hire shop are per event, a ${SHOP.rateExplainer}. Items without a price are priced with your quote. Delivery, installation and any damage waiver are added by our team.` }]
      : []),
    {
      q: zone ? `Do you deliver to ${zone.name}?` : "Do you deliver?",
      a: zone
        ? `Yes. Van delivery to ${zone.name} starts from ${money(zone.price)}, or you can pick up from our Brisbane warehouse. For staging, drape and theming our crew can install and pack down.`
        : `Yes. Van delivery is priced by area (from ${zones}), or you can pick up from our Brisbane warehouse. For staging, drape and theming our crew can install and pack down.`,
    },
  ];
}

function matchesWords(name: string, words: string[]) {
  const n = name.toLowerCase();
  return words.some((w) => n.includes(w));
}

export async function LandingView({ landing: l }: { landing: Landing }) {
  const { products, categories } = await getCatalog();
  const groupName = new Map(categories.map((c) => [c.slug, c.name]));

  // Hire groups and best-selling stock for this service (ranked by real Current RMS orders).
  const groups: Category[] = l.hireWords.length ? categories.filter((c) => matchesWords(c.name, l.hireWords)) : [];
  const ranked = rankProducts(products, categories, new Date()).products;
  const stock: Product[] = l.hireWords.length
    ? ranked.filter((p) => groups.some((g) => g.slug === p.category) || matchesWords(`${p.name} ${groupName.get(p.category) ?? ""}`, l.hireWords)).slice(0, 8)
    : ranked.slice(0, 8);

  // Real jobs from the photo library.
  const jobs = l.jobSlugs
    ? l.jobSlugs.map((s) => WORK.find((w) => w.slug === s || w.photos === s)).filter((w): w is (typeof WORK)[number] => !!w)
    : (l.jobTypes ?? []).flatMap((t) => WORK.filter((w) => w.type === t)).slice(0, 9); // first type listed comes first

  const service = SERVICES.find((s) => s.slug === l.service);
  const related = l.related.map(findLanding).filter((x): x is Landing => !!x);
  const faqs = [...l.faqs, ...commonFaqs(l.kind === "area" ? l.slug : undefined)];
  const href = landingHref(l);
  const cta = l.kind === "area" || l.service === "production" ? { href: "/hire", label: "Browse the hire shop" } : { href: "/contact", label: "Start a project" };

  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${abs(href)}#service`,
      name: l.kind === "area" ? `Event hire and styling, ${l.name}` : l.title,
      serviceType: l.name,
      description: l.description,
      url: abs(href),
      provider: { "@id": BUSINESS_ID },
      areaServed: l.kind === "area" ? { "@type": "City", name: l.name, containedInPlace: { "@type": "State", name: "Queensland" } } : [{ "@type": "City", name: "Brisbane" }, { "@type": "City", name: "Gold Coast" }, { "@type": "State", name: "Queensland" }],
      ...(stock.length
        ? {
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: `${l.name} hire`,
              itemListElement: stock.map((p) => ({ "@type": "Offer", itemOffered: { "@type": "Product", name: p.name, url: abs(`/hire/item/${p.slug}`) } })),
            },
          }
        : {}),
    },
    faqLd(faqs),
    breadcrumbs(l.kind === "area" ? [["Event hire", "/hire"], [l.name, href]] : [["Services", "/services"], [l.name, href]]),
  ];

  return (
    <>
      <JsonLd data={ld} />
      <section className="wrap stack" style={{ paddingTop: 28, paddingBottom: 24, ["--gap" as string]: "20px" }}>
        <p className="crumbs">
          <Link href="/">Home</Link> / {l.kind === "area" ? <Link href="/hire">Event hire</Link> : <Link href="/services">Services</Link>} / {l.name}
        </p>
        <h1 className="title" style={{ fontSize: "clamp(40px, 5.4vw, 84px)" }}>
          {l.h1} <span className="acc">{l.accent}</span>
        </h1>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "24px 48px", alignItems: "flex-start" }}>
          <div className="stack" style={{ flex: "1 1 520px", ["--gap" as string]: "14px" }}>
            {l.intro.map((p, i) => (
              <p key={i} className={i === 0 ? "lead" : undefined} style={{ margin: 0, maxWidth: 700 }}>{p}</p>
            ))}
            <div className="row" style={{ ["--gap" as string]: "10px", marginTop: 8 }}>
              <Link href={cta.href} className="btn btn--ink">{cta.label}</Link>
              <Link href="/contact" className="btn btn--line">Talk to our team</Link>
            </div>
          </div>
          <ul className="ticks" style={{ flex: "1 1 300px" }}>
            {l.points.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </div>
      </section>

      {jobs.length > 0 && (
        <section className="round panel-ink">
          <div className="wrap stack" style={{ padding: "56px var(--gutter)", ["--gap" as string]: "24px" }}>
            <h2 className="h h--m">
              {l.kind === "area" ? <>Our work in <span className="acc">{l.name}</span></> : <>Recent <span className="acc">work</span></>}
            </h2>
            <WorkGrid work={jobs} filters={false} />
            <Link href="/work" className="btn btn--red" style={{ alignSelf: "flex-start" }}>See all our work</Link>
          </div>
        </section>
      )}

      {stock.length > 0 && (
        <section className="wrap stack" style={{ padding: "56px var(--gutter)", ["--gap" as string]: "20px" }}>
          <div className="row between end" style={{ gap: 16 }}>
            <h2 className="h h--m">
              Popular <span className="acc">to hire</span>
            </h2>
            <Link href="/hire" className="small" style={{ textDecoration: "underline" }}>All event hire</Link>
          </div>
          {groups.length > 0 && (
            <nav className="row" style={{ ["--gap" as string]: "8px" }} aria-label="Hire categories">
              {groups.map((g) => (
                <Link key={g.slug} href={`/hire/${g.slug}`} className="chip chip--line">{g.name}</Link>
              ))}
            </nav>
          )}
          <div className="grid grid--items grid--four" style={{ ["--min" as string]: "200px" }}>
            {stock.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      <section className="round panel-warm">
        <div className="wrap" style={{ display: "flex", flexWrap: "wrap", gap: 48, padding: "56px var(--gutter)" }}>
          <div className="stack" style={{ flex: "2 1 520px", ["--gap" as string]: "12px" }}>
            <h2 className="h h--m">
              Common <span className="acc">questions</span>
            </h2>
            {faqs.map((f) => (
              <details key={f.q} className="faq">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
          <nav className="stack" style={{ flex: "1 1 260px", ["--gap" as string]: "8px" }} aria-label="Related">
            <b>Related</b>
            {service && <Link href={`/services#${service.slug}`}>{service.t}</Link>}
            {l.service === "exhibition" && <Link href="/activations">Brand activations</Link>}
            {related.map((r) => (
              <Link key={r.slug} href={landingHref(r)}>{r.kind === "area" ? `Event hire ${r.name}` : r.name}</Link>
            ))}
            <Link href="/hire">Hire shop</Link>
            <Link href="/work">Our work</Link>
            <span className="small muted" style={{ marginTop: 8 }}>{SITE.name}, {SITE.location.label}. <a href={`tel:${SITE.phone.replace(/[^\d+]/g, "")}`}>{SITE.phone}</a></span>
          </nav>
        </div>
      </section>
    </>
  );
}
