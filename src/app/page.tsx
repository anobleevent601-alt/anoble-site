import Link from "next/link";
import { Picture } from "@/components/Picture";
import { WorkGrid } from "@/components/WorkGrid";
import { Partners } from "@/components/Partners";
import { HOME_HERO, activeSeasons } from "@/config/site";
import { INTRO, SERVICES } from "@/data/copy";
import { WORK } from "@/data/work";
import { getCatalog, themesFor } from "@/lib/catalog";

const DEPTS = [
  { n: "01", t: "Styling", s: "Decor, furniture, props · add to quote", img: "Decor, table decor, linen, furniture, backdrops, props, flats, drapes", href: "/hire" },
  { n: "02", t: "Production", s: "Staging, lighting, audio visual", img: "Audio, lighting, vision, staging, rigging", href: "/hire/production" },
  { n: "03", t: "Exhibition", s: "Coming soon", img: "Exhibition and display", href: "/hire#exhibition" },
];

const MARQUEE = ["Event management", "Styling", "Theming", "Production", "Audio visual", "Staging hire", "Lighting", "Activations", "Exhibitions", "Set design"];

/** Home page "What we do" rows (Nia, 18 Dec 2026). */
const WHAT_WE_DO = [
  { t: "Event management", d: "Strategy, venues, suppliers and run sheets, on the day and every day before it.", href: "/services#event-management" },
  { t: "Activations", d: "Brand experiences people stop for, photograph and share. Custom quoted.", href: "/activations" },
  { t: "Theming and styling", d: "Concepts, styling and custom builds that turn a room into a world.", href: "/services#styling" },
  { t: "Staging and lighting", d: "Stages, truss, lighting, audio and vision for any venue size.", href: "/services#production" },
];

export default async function Home() {
  const catalog = await getCatalog();
  const themes = themesFor(catalog.products).slice(0, 6);
  const season = activeSeasons()[0];

  return (
    <>
      <div className="wrap" style={{ paddingTop: 8 }}>
        <section className="hero">
          {HOME_HERO.src ? (
            <img className="hero__img" src={HOME_HERO.src} alt={HOME_HERO.alt} fetchPriority="high" />
          ) : (
            <div className="hero__img hero__img--ph" role="img" aria-label="Hero photo to come">
              <span>Full-size hero photo (from Jodie)</span>
            </div>
          )}
          <div className="hero__body">
            <p className="eyebrow" style={{ color: "rgba(255,255,255,.85)", marginBottom: 18 }}>Full-service event consultants · Brisbane</p>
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
        <p className="lead" style={{ maxWidth: 860 }}>{INTRO}</p>
        <h2 className="h h--xl">
          What service do you <span className="acc">require?</span>
        </h2>
        <div className="grid grid--fit" style={{ ["--min" as string]: "240px" }}>
          {SERVICES.map((s, i) => (
            <Link key={s.slug} href={s.slug === "exhibition" ? "/activations" : `/services#${s.slug}`} className="svc">
              <span className="eyebrow eyebrow--red">0{i + 1}</span>
              <span className="h h--m">{s.t}</span>
              <span className="small">{s.short}</span>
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
          <WorkGrid work={WORK} />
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
                <Picture alt={c.t} label={c.img} style={{ height: 420 }} />
                <span className="h" style={{ position: "absolute", left: 16, bottom: 10, fontSize: 96, color: "#fff", mixBlendMode: "difference" }} aria-hidden="true">
                  {c.n}
                </span>
              </div>
              <p className="h h--m" style={{ margin: 0 }}>{c.t} →</p>
              <p className="eyebrow eyebrow--red" style={{ letterSpacing: ".06em" }}>{c.s}</p>
            </Link>
          ))}
        </div>
        <div className="row" style={{ ["--gap" as string]: "10px" }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>{season ? `${season.theme} is on. Shop by theme` : "Shop by theme"}</span>
          {themes.map((t) => (
            <Link key={t} href={`/hire?theme=${encodeURIComponent(t)}`} className={`chip ${season?.theme === t ? "chip--red" : "chip--line"}`}>
              {t}
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 80 }}>
        <p className="eyebrow" style={{ marginBottom: 12 }}>What we do</p>
        {WHAT_WE_DO.map((s) => (
          <Link key={s.t} href={s.href} className="srow">
            <span className="h h--l">{s.t}</span>
            <span style={{ fontSize: 14, maxWidth: 360 }}>{s.d}</span>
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
