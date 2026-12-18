import { PARTNERS, type Partner } from "@/data/partners";

function Tile({ p }: { p: Partner }) {
  return (
    <div className="logo-tile" title={p.name}>
      {p.file ? <img src={`/partners/${p.file}`} alt={p.name} /> : <span>{p.name}</span>}
    </div>
  );
}

/** Scrolling logo strip. Pauses on hover; still for reduced-motion users. */
export function Partners({ title = true }: { title?: boolean }) {
  const list = PARTNERS.filter((p) => p.home !== false);
  if (!list.length) return null;
  return (
    <section className="round panel-warm" aria-labelledby="partners-h">
      <div className="wrap stack" style={{ padding: "56px var(--gutter)", ["--gap" as string]: "28px" }}>
        {title && (
          <div className="row between end" style={{ gap: 16 }}>
            <h2 id="partners-h" className="h h--l">
              Our <span className="acc">partners</span>
            </h2>
            <a href="/about#clients" className="small" style={{ fontWeight: 600 }}>
              All our clients →
            </a>
          </div>
        )}
        <div className="logos">
          <div className="logos__track" style={{ ["--dur" as string]: `${list.length * 2.5}s` }}>
            {[0, 1].map((k) => (
              <div key={k} className="logos__set" aria-hidden={k === 1 || undefined}>
                {list.map((p) => (
                  <Tile key={p.name} p={p} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function LogoWall() {
  if (!PARTNERS.length) return null;
  return (
    <div className="logo-wall">
      {PARTNERS.map((p) => (
        <Tile key={p.name} p={p} />
      ))}
    </div>
  );
}
