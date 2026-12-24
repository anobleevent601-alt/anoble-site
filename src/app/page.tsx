import Link from "next/link";
import { Picture } from "@/components/Picture";
import { WorkGrid } from "@/components/WorkGrid";
import { Partners } from "@/components/Partners";
import { ProductCard } from "@/components/ProductCard";
import { HOME_HERO } from "@/config/site";
import { SERVICES } from "@/data/copy";
import { FEATURED_WORK } from "@/data/work";
import { hero } from "@/lib/photos";
import { getCatalog } from "@/lib/catalog";
import { isPart, momentsWithStock, rankProducts } from "@/lib/merch";

const DEPTS = [
  { n: "01", t: "Production", s: "Staging, pipe and drape, truss, vision", img: "Staging, rigging, lighting, vision", src: hero(118, true), href: "/hire?dept=production" },
  { n: "02", t: "Styling", s: "Decor, furniture, bars, drapes, props", img: "Decor, table decor, linen, furniture, flats, drapes", src: hero(39, true), href: "/hire?dept=styling" },
  { n: "03", t: "Exhibition", s: "Flooring, frames, counters, modular bars", img: "Exhibition and display", src: hero(131, true), href: "/hire?dept=exhibition" },
];

const MARQUEE = ["Event management", "Styling", "Theming", "Production", "Audio visual", "Staging hire", "Lighting", "Activations", "Exhibitions", "Set design"];

/** Home page "What we do" rows (Nia, 18 Dec 2026). */
const WHAT_WE_DO = [
  { t: "Event management", d: "Strategy, venues, suppliers and run sheets, on the day and every day before it.", href: "/services/event-management-brisbane" },
  { t: "Activations", d: "Brand experiences people stop for, photograph and share. Custom quoted.", href: "/activations" },
  { t: "Theming and styling", d: "Concepts, styling and custom builds that turn a room into a world.", href: "/services/event-styling-brisbane" },
  { t: "Staging and lighting", d: "Stages, truss, lighting, audio and vision for any venue size.", href: "/services/stage-hire-brisbane" },
];

export default async function Home() {
  const catalog = await getCatalog();
  const now = new Date();
  const live = momentsWithStock(catalog.products, catalog.categories, now).filter((m) => m.live).slice(0, 2);
  const ranked = rankProducts(catalog.products, catalog.categories, now);
  const groupName = new Map(catalog.categories.map((c) => [c.slug, c.name]));
  const oftenSet = new Set(ranked.often);
  const top = ranked.products.filter((p) => p.images.length && !isPart(p, groupName.get(p.category))).slice(0, 4);

  return (
    <>
      <div style={{ margin: "8px clamp(8px, 1.5vw, 20px) 0" }}>
        <section className="hero">
          {HOME_HERO.src ? (
            <img className="hero__img" src={HOME_HERO.src} alt={HOME_HERO.alt} fetchPriority="high" />
          ) : (
            <div className="hero__img hero__img--ph" role="img" aria-label="Hero photo to come">
              <span>Full-size hero photo (from Jodie)</span>
            </div>
          )}
          <div className="hero__body wrap">
            <p className="eyebrow" style={{ color: "#fff", marginBottom: 18 }}>Full-service event consultants</p>
            <h1 className="title title--hero" style={{ color: "#fff" }}>
              We build
              <br />
              <span style={{ color: "var(--red)" }}>worlds.</span>
            </h1>
            <div className="row" style={{ ["--gap" as string]: "10px", marginTop: 28 }}>
              <Link href="/work" className="btn btn--white">See the work</Link>
              <Link href="/hire" className="btn btn--glass">Shop hire stock</Link>
            </div>
          </div>
        </section>
      </div>

      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {[0, 1].map((k) => (
            <span key={k} className="marquee__set">
              {MARQUEE.map((m) => (
                <span key={m} className="marquee__item">
                  {m}
                  <span className="marquee__star">✦</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <section className="wrap section stack" style={{ ["--gap" as string]: "28px" }}>
        <h2 className="h h--xl">
          What service do you <span className="acc">require?</span>
        </h2>
        <div className="grid grid--fit" style={{ ["--min" as string]: "240px" }}>
          {SERVICES.map((s, i) => (
            <Link key={s.slug} href={s.slug === "exhibition" ? "/activations" : `/services#${s.slug}`} className="svc">
              <span className="eyebrow eyebrow--red">0{i + 1}</span>
              <span className="h h--m">{s.t}</span>
              <span style={{ fontSize: 15 }}>{s.short}</span>
              <span className="svc__go" aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="round panel-cherry">
        <div className="wrap section stack" style={{ ["--gap" as string]: "32px" }}>
          <h2 className="h h--xl">
            Selected <span className="acc">work</span>
          </h2>
          <WorkGrid work={FEATURED_WORK.slice(0, 3)} filters={false} />
          <div className="row" style={{ justifyContent: "center" }}>
            <Link href="/work" className="btn btn--white">Explore more work →</Link>
          </div>
        </div>
      </section>

      <section className="wrap section stack" style={{ ["--gap" as string]: "32px" }}>
        <div className="row between end" style={{ gap: 20 }}>
          <h2 className="h h--xl">
            Hire <span className="acc">shop</span>
          </h2>
          <p style={{ margin: 0, maxWidth: 380, fontSize: 15 }}>
            Browse the collection and add pieces to a quote. No payment online: our team checks your list and sends your quote.
          </p>
        </div>
        <div className="grid grid--fit" style={{ ["--min" as string]: "280px" }}>
          {DEPTS.map((c) => (
            <Link key={c.n} href={c.href} className="wk stack" style={{ ["--gap" as string]: "8px" }}>
              <div style={{ overflow: "hidden", position: "relative", borderRadius: 20 }}>
                <Picture src={c.src} alt={c.t} label={c.img} style={{ height: 420 }} />
                <span className="h" style={{ position: "absolute", inset: "auto 0 0", padding: "72px 18px 14px", fontSize: 88, color: "#fff", background: "linear-gradient(transparent, rgba(0,0,0,.6))" }} aria-hidden="true">
                  {c.n}
                </span>
              </div>
              <p className="h h--m" style={{ margin: 0 }}>{c.t} →</p>
              <p className="eyebrow eyebrow--red" style={{ letterSpacing: ".06em" }}>{c.s}</p>
            </Link>
          ))}
        </div>
        {live.length > 0 && (
          <div className="row" style={{ gap: 12, alignItems: "stretch" }}>
            {live.map((m, i) => (
              <Link
                key={m.id}
                href={`/hire?moment=${m.id}`}
                className={`row between ${i === 0 ? "panel-red" : "panel-warm"}`}
                style={{ padding: i === 0 ? "22px 26px" : "18px 22px", borderRadius: 20, gap: 12, flex: i === 0 ? "2 1 420px" : "1 1 280px" }}
              >
                <span className={i === 0 ? "h h--m" : ""} style={{ fontWeight: 600, fontSize: i === 0 ? undefined : 16 }}>{m.headline}</span>
                <span className={`btn btn--sm ${i === 0 ? "btn--white" : "btn--ink"}`}>Shop {m.name.toLowerCase()} →</span>
              </Link>
            ))}
          </div>
        )}
        {top.length > 0 && (
          <div className="stack" style={{ ["--gap" as string]: "16px" }}>
            <div className="row between end">
              <p className="eyebrow">Featured right now</p>
              <Link href="/hire" className="small" style={{ textDecoration: "underline" }}>See the whole shop</Link>
            </div>
            <div className="grid grid--items grid--four" style={{ ["--min" as string]: "210px", gap: "32px 20px" }}>
              {top.map((p) => (
                <ProductCard key={p.id} product={p} badge={oftenSet.has(p.id) ? "Often hired" : undefined} />
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="wrap" style={{ paddingBottom: 80 }}>
        <p className="eyebrow" style={{ marginBottom: 12 }}>What we do</p>
        {WHAT_WE_DO.map((s) => (
          <Link key={s.t} href={s.href} className="srow">
            <span className="h h--l">{s.t}</span>
            <span className="srow__d">{s.d}</span>
          </Link>
        ))}
      </section>

      <Partners />

      <section className="round panel-red">
        <div className="wrap row between end" style={{ padding: "64px var(--gutter)", gap: 24 }}>
          <h2 className="h h--xl">
            Got a big <span className="acc">idea?</span>
          </h2>
          <Link href="/contact" className="btn btn--white">Start a project ↗</Link>
        </div>
      </section>
    </>
  );
}
