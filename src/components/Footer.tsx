import Link from "next/link";
import { SITE } from "@/config/site";
import { AREA_LANDINGS, SERVICE_LANDINGS, landingHref } from "@/data/landing";

export function Footer() {
  return (
    <footer className="round panel-ink" style={{ marginTop: 16 }}>
      <div className="wrap" style={{ paddingTop: 48 }}>
        <div className="grid ftr__cols" style={{ ["--min" as string]: "200px", gap: 32, fontSize: 14, color: "#bbb" }}>
          <div className="stack" style={{ ["--gap" as string]: "8px" }}>
            <img src="/brand/anoble-logo-reversed.svg" alt="A Noble Event" style={{ height: 40, width: "auto", alignSelf: "flex-start" }} />
            <span style={{ marginTop: 8 }}>{SITE.tagline}.</span>
          </div>
          <div className="stack" style={{ ["--gap" as string]: "6px" }}>
            <b style={{ color: "#fff" }}>Get in touch</b>
            <span>
              {SITE.location.label}
            </span>
            <a href={`tel:${SITE.phone.replace(/[^\d+]/g, "")}`}>{SITE.phone}</a>
            {SITE.email && <a href={`mailto:${SITE.email}`}>{SITE.email}</a>}
            <Link href="/contact">Contact us</Link>
          </div>
          <div className="stack" style={{ ["--gap" as string]: "6px" }}>
            <b style={{ color: "#fff" }}>Hire</b>
            <Link href="/hire">Hire shop</Link>
            <Link href="/hire?dept=production">Production</Link>
            <Link href="/about#hire-terms">Hire terms</Link>
            <Link href="/about#delivery">Delivery zones</Link>
          </div>
          <nav className="stack" style={{ ["--gap" as string]: "6px" }} aria-label="Services">
            <b style={{ color: "#fff" }}>Services</b>
            {SERVICE_LANDINGS.map((l) => (
              <Link key={l.slug} href={landingHref(l)}>{l.name}</Link>
            ))}
            {AREA_LANDINGS.map((l) => (
              <Link key={l.slug} href={landingHref(l)}>Event hire {l.name}</Link>
            ))}
          </nav>
          <div className="stack" style={{ ["--gap" as string]: "6px" }}>
            <b style={{ color: "#fff" }}>Studio</b>
            <Link href="/work">Our work</Link>
            <Link href="/services">Services</Link>
            <Link href="/activations">Activations</Link>
            <Link href="/about">About us</Link>
            <Link href="/about#sustainability">Sustainability</Link>
            <a href={SITE.social.instagram} rel="noopener">Instagram</a>
            <a href={SITE.social.facebook} rel="noopener">Facebook</a>
          </div>
        </div>
        <p className="small" style={{ color: "#a3a3a3", marginTop: 32 }}>
          © {new Date().getFullYear()} {SITE.name}. Sister company of {SITE.sisterCompany.name}.
        </p>
      </div>
      <p className="ftr__big" aria-hidden="true">Noble</p>
    </footer>
  );
}
