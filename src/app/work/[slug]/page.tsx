import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Picture } from "@/components/Picture";
import { ShopTheLook } from "@/components/ShopTheLook";
import { WORK } from "@/data/work";
import { findLookProduct, jobLookProducts } from "@/lib/catalog";
import { photosOf } from "@/lib/photos";
import type { Product } from "@/lib/rms/types";
import { JsonLd } from "@/components/JsonLd";
import { JOB_TYPE_SEO } from "@/data/landing";
import { jobBySlug } from "@/lib/photos";
import { BUSINESS_ID, abs, breadcrumbs, clip } from "@/lib/seo";

/** Plain job name, e.g. "SPAR Hollywood Gala" from "SPAR Hollywood Gala: a night in old". */
const plain = (title: string) => title.replace(/:.*$/, "").trim();

export const revalidate = 300; // shop the look fills in once the Current RMS job read is saved

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return WORK.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const w = WORK.find((x) => x.slug === slug);
  if (!w) return {};
  const label = JOB_TYPE_SEO[w.type].label;
  const name = plain(w.title);
  const cover = photosOf(w.photos)[0];
  const n = jobBySlug(w.photos)?.dims.length ?? 0;
  const venue = w.venue && !/^\[/.test(w.venue) ? ` at ${w.venue}` : "";
  return {
    title: `${name}: ${label}`,
    description: clip(
      w.brief && !/^\[/.test(w.brief)
        ? w.brief
        : `${name}: ${label.toLowerCase()} by A Noble Event${venue}, ${w.year}.${w.did ? ` We did the ${w.did.toLowerCase()}.` : ""} ${n > 1 ? `${n} photos from the job` : "Photos from the job"}, plus the hire pieces we used.`,
    ),
    alternates: { canonical: `/work/${w.slug}` },
    openGraph: cover ? { images: [{ url: abs(cover.src), alt: name }] } : undefined,
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const i = WORK.findIndex((w) => w.slug === slug);
  if (i < 0) notFound();
  const w = WORK[i];
  const next = WORK[(i + 1) % WORK.length];

  const products = await Promise.all(w.look.map((l) => findLookProduct(l)));
  const photos = photosOf(w.photos);
  const cover = photos[0];
  const facts = [
    ["Year", w.year],
    ["Venue", w.venue],
    ["Guests", w.guests],
    ["We did", w.did],
  ].filter(([, v]) => v && !/^\[/.test(v));
  const story = [
    ["The brief", w.brief],
    ["What we built", w.built],
    ["Result", w.result],
  ].filter(([, v]) => v) as [string, string][];
  // Hire items for this job (Current RMS order, checked against the photos), with pins on the cover.
  const fromOrder = await jobLookProducts(w.photos);
  // Hand-picked pieces from the case study write-up, unpinned unless the job list pins them.
  const placed = w.look.flatMap((l, j) =>
    products[j] && !fromOrder.some((x) => x.product.id === products[j]!.id) ? [{ product: products[j] as Product, qty: l.qty }] : [],
  );
  // Pinned pieces first, so the numbers on the photo match the top of the list.
  const all: { product: Product; qty: number; similar?: boolean; x?: number; y?: number }[] = [...fromOrder, ...placed];
  const pieces = [...all.filter((p) => p.x != null), ...all.filter((p) => p.x == null)];

  const name = plain(w.title);
  const seo = JOB_TYPE_SEO[w.type];
  // Notes still in [square brackets] are waiting on the client, so they stay off the page.
  const realStory = story.filter(([, v]) => !/^\[/.test(v));
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name,
      headline: `${w.title} ${w.accent}`.trim(),
      genre: seo.label,
      url: abs(`/work/${w.slug}`),
      creator: { "@id": BUSINESS_ID },
      dateCreated: jobBySlug(w.photos)?.date ?? w.year,
      ...(w.venue && !/^\[/.test(w.venue) ? { locationCreated: { "@type": "Place", name: w.venue } } : {}),
      ...(realStory.length ? { abstract: realStory.map(([, v]) => v).join(" ") } : {}),
      image: photos.slice(0, 12).map((p) => abs(p.src)),
      ...(pieces.length ? { mentions: pieces.slice(0, 20).map((p) => ({ "@type": "Product", name: p.product.name, url: abs(`/hire/item/${p.product.slug}`) })) } : {}),
    },
    breadcrumbs([["Our work", "/work"], [name, `/work/${w.slug}`]]),
  ];

  return (
    <>
      <JsonLd data={ld} />
      <section className="wrap" style={{ display: "flex", flexWrap: "wrap", gap: 32, justifyContent: "space-between", alignItems: "flex-end", padding: "40px var(--gutter) 28px" }}>
        <div style={{ flex: "999 1 600px" }} className="stack">
          <p className="crumbs">
            <Link href="/">Home</Link> / <Link href="/work">Our work</Link> / <Link href={seo.href}>{seo.label}</Link>
          </p>
          <h1 className="title" style={{ fontSize: "clamp(44px, 6vw, 96px)" }}>
            {w.title} <span style={{ color: "var(--red)" }}>{w.accent}</span>
          </h1>
        </div>
        <dl style={{ flex: "1 1 260px", margin: 0, display: "grid", gridTemplateColumns: "auto 1fr", gap: "8px 20px", fontSize: 14 }}>
          {facts.map(([k, v]) => (
            <div key={k} style={{ display: "contents" }}>
              <dt className="muted">{k}</dt>
              <dd style={{ margin: 0 }}>{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {pieces.length > 0 && cover ? (
        <ShopTheLook pieces={pieces} label={w.title} src={cover.src} w={cover.w} h={cover.h} />
      ) : cover ? (
        <section className="wrap" style={{ paddingBottom: 40 }}>
          <Picture eager src={cover.src} alt={`${name}, ${seo.label.toLowerCase()} by A Noble Event`} style={{ aspectRatio: "16 / 9" }} />
        </section>
      ) : null}

      {realStory.length === 0 && (
        <section className="wrap" style={{ paddingBottom: 24 }}>
          <p style={{ margin: 0, maxWidth: 760, fontSize: 17 }}>
            {name} ({w.year}): {seo.label.toLowerCase()} by A Noble Event{w.did ? `, covering ${w.did.toLowerCase()}` : ""}.
            {pieces.length > 0 ? " The hire pieces from the job are listed with the photo, so you can add them to your own quote." : " See the photos from the event below."}
            {" "}More about our <Link href={seo.href} style={{ textDecoration: "underline" }}>{seo.guide}</Link>.
          </p>
        </section>
      )}

      {realStory.length > 0 && (
      <section className="round panel-warm">
        <div className="wrap grid" style={{ ["--min" as string]: "260px", gap: 32, padding: "56px var(--gutter)" }}>
          {realStory.map(([k, v]) => (
            <div key={k} className="stack" style={{ ["--gap" as string]: "8px" }}>
              <p className="eyebrow eyebrow--red">{k}</p>
              <p style={{ margin: 0, fontSize: 17 }}>{v}</p>
            </div>
          ))}
        </div>
      </section>
      )}

      {photos.length > 1 && (
        <section className="wrap stack" style={{ padding: "40px var(--gutter)", ["--gap" as string]: "20px" }}>
          <h2 className="h h--m">
            From the <span className="acc">event</span>
          </h2>
          <div className="gallery">
            {photos.slice(1).map((p, k) => (
              <a key={p.i} href={p.src} className="gallery__item" style={{ aspectRatio: `${p.w} / ${p.h}` }}>
                <img src={p.thumb} alt={`${name}, ${seo.label.toLowerCase()}, photo ${k + 2}`} loading="lazy" width={p.w} height={p.h} />
              </a>
            ))}
          </div>
        </section>
      )}

      <section className="round panel-cherry">
        <div className="wrap row between" style={{ padding: "48px var(--gutter)", gap: 20 }}>
          <Link href={`/work/${next.slug}`} className="h h--m" style={{ color: "#fff" }}>
            Next: {next.title.replace(/:.*$/, "")} →
          </Link>
          <Link href="/contact" className="btn btn--red">Start a project like this</Link>
        </div>
      </section>
    </>
  );
}
