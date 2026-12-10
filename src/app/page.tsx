import Link from "next/link";
import { Picture } from "@/components/Picture";
import { WorkGrid } from "@/components/WorkGrid";
import { THEMES } from "@/data/catalog";
import { SERVICES, WORK } from "@/data/work";

const DEPTS = [
  { n: "01", t: "Styling", s: "500+ pieces · add to quote", img: "Decor, table decor, linen, furniture, backdrops, props, flats, drapes, Christmas", href: "/hire" },
  { n: "02", t: "Exhibition", s: "Coming next", img: "Exhibition and display", href: "/hire#exhibition" },
  { n: "03", t: "Production", s: "Enquire · we scope crew and power", img: "Audio, lighting, vision, staging, rigging", href: "/hire/production" },
];

const MARQUEE = "Theming ✦ Set design ✦ Staging ✦ Lighting ✦ Prop hire ✦ Activations ✦ Exhibitions ✦";

export default function Home() {
  return (
    <>
      <div className="wrap" style={{ paddingTop: 8 }}>
        <section className="panel-warm" style={{ borderRadius: "32px 32px 0 0", padding: "clamp(28px,4vw,48px) clamp(20px,4vw,48px) 0", display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-end" }}>
          <div style={{ flex: "999 1 560px", minWidth: 0 }}>
            <p className="eyebrow" style={{ marginBottom: 18 }}>Event design · theming · hire · Brisbane</p>
            <h1 className="title title--hero">
              We build
              <br />
              <span style={{ color: "var(--red)" }}>worlds.</span>
            </h1>
          </div>
          <div style={{ flex: "1 1 320px", position: "relative", height: "clamp(320px, 40vw, 520px)" }} aria-hidden="true">
            {["Event photo 1", "Event photo 2", "Event photo 3", "Event photo 4"].map((l, i) => (
              <Picture
                key={l}
                className="cas"
                alt=""
                label={l}
                style={{ left: `${i * 16}%`, top: `${i * 12}%`, animationDelay: `${i * 0.5}s`, ...(i === 3 ? { background: "var(--red)", color: "#fff" } : {}) }}
              />
            ))}
          </div>
        </section>
        <section className="panel-warm row between" style={{ borderRadius: "0 0 32px 32px", padding: "28px clamp(20px,4vw,48px) 48px", gap: 20 }}>
          <p className="lead">Theming, set builds, staging and the props to fill them. Designed, built and installed by one team in Meadowbrook.</p>
          <div className="row" style={{ ["--gap" as string]: "10px" }}>
            <Link href="/work" className="btn btn--ink">See the work</Link>
            <Link href="/hire" className="btn btn--line">Shop hire stock</Link>
          </div>
        </section>
      </div>

      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          <span>{MARQUEE}</span>
          <span>{MARQUEE}</span>
        </div>
      </div>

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
            Pick your dates, see what&apos;s free, add pieces to a quote. No payment online: our team checks it and sends your quote.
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
          <span style={{ fontSize: 13, fontWeight: 600 }}>Shop by theme</span>
          {THEMES.slice(0, 6).map((t) => (
            <Link key={t} href={`/hire?theme=${encodeURIComponent(t)}`} className="chip chip--line">
              {t}
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 80 }}>
        <p className="eyebrow" style={{ marginBottom: 12 }}>What we do</p>
        {SERVICES.map((s) => (
          <Link key={s.slug} href={`/services#${s.slug}`} className="srow">
            <span className="h h--l">{s.t}</span>
            <span style={{ fontSize: 14, maxWidth: 360 }}>{s.d}</span>
          </Link>
        ))}
      </section>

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
