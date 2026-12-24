"use client";

import { useEffect, useMemo, useState } from "react";
import { MOMENTS } from "@/config/merch";
import { matchesMoment } from "@/lib/merch";
import type { Category, Department, Product } from "@/lib/rms/types";
import { FilterIcon, SearchIcon } from "./icons";
import { ProductCard } from "./ProductCard";

const PAGE = 48;

const COLOURS: Record<string, string> = {
  Black: "#111",
  White: "#fff",
  Gold: "#c9a54a",
  Silver: "#b8bcc2",
  Red: "#DD0024",
  Green: "#4f7a4a",
  Natural: "#c8a978",
  Clear: "linear-gradient(135deg,#eef4f7,#cfdde4)",
  Amber: "#c7792b",
};

const PRICE_BANDS = [
  { id: "u10", label: "Under $10", test: (p: number | null) => p !== null && p < 10 },
  { id: "10-55", label: "$10 to $55", test: (p: number | null) => p !== null && p >= 10 && p <= 55 },
  { id: "o55", label: "Over $55", test: (p: number | null) => p !== null && p > 55 },
  { id: "poa", label: "Price on request", test: (p: number | null) => p === null },
];

export const DEPTS: { id: Department | "all"; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "styling", label: "Styling" },
  { id: "production", label: "Production" },
  { id: "exhibition", label: "Exhibition" },
];

type Sort = "featured" | "orders" | "price-asc" | "price-desc" | "name";

/** Occasion filter entry, worked out on the server (see momentsWithStock). */
export type MomentOption = { id: string; name: string; headline: string; live: boolean; count: number };

export function ShopBrowser({
  products,
  groups,
  often,
  moments,
  initialDept,
  initialGroup,
  initialMoment,
  intro,
}: {
  /** Already in Featured order. */
  products: Product[];
  groups: Category[];
  /** Ids that get the "Often hired" label. */
  often: string[];
  moments: MomentOption[];
  initialDept?: Department;
  initialGroup?: string;
  initialMoment?: string;
  /** Shown under the season band while nothing is filtered (kits). */
  intro?: React.ReactNode;
}) {
  const [dept, setDept] = useState<Department | "all">(initialDept ?? "all");
  const [group, setGroup] = useState(initialGroup ?? "all");
  const [q, setQ] = useState("");
  const [momentSel, setMomentSel] = useState<string[]>(initialMoment ? [initialMoment] : []);
  const [colourSel, setColourSel] = useState<string[]>([]);
  const [bands, setBands] = useState<string[]>([]);
  const [sort, setSort] = useState<Sort>("featured");
  const [limit, setLimit] = useState(PAGE);
  const [filtersOpen, setFiltersOpen] = useState(false); // phones only; always shown on wide screens

  const groupName = useMemo(() => new Map(groups.map((g) => [g.slug, g.name])), [groups]);
  const oftenSet = useMemo(() => new Set(often), [often]);
  const colours = useMemo(() => [...new Set(products.flatMap((p) => p.colours))].filter((c) => c in COLOURS), [products]);
  const live = moments.filter((m) => m.live).slice(0, 2);

  const deptCount = useMemo(() => {
    const n: Record<string, number> = { all: products.length };
    for (const p of products) n[p.department] = (n[p.department] ?? 0) + 1;
    return n;
  }, [products]);
  const groupCount = useMemo(() => {
    const n = new Map<string, number>();
    for (const p of products) n.set(p.category, (n.get(p.category) ?? 0) + 1);
    return n;
  }, [products]);
  const shownGroups = groups.filter((g) => (dept === "all" || g.department === dept) && groupCount.get(g.slug));

  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const picked = MOMENTS.filter((m) => momentSel.includes(m.id));
    let list = products.filter(
      (p) =>
        (dept === "all" || p.department === dept) &&
        (group === "all" || p.category === group) &&
        (!needle || `${p.name} ${p.size ?? ""} ${groupName.get(p.category) ?? ""}`.toLowerCase().includes(needle)) &&
        (!picked.length || picked.some((m) => matchesMoment(p, groupName.get(p.category) ?? "", m))) &&
        (!colourSel.length || colourSel.some((c) => p.colours.includes(c))) &&
        (!bands.length || PRICE_BANDS.filter((b) => bands.includes(b.id)).some((b) => b.test(p.price))),
    );
    const price = (p: Product) => p.price ?? Number.POSITIVE_INFINITY;
    if (sort === "orders") list = [...list].sort((a, b) => (b.orders ?? 0) - (a.orders ?? 0));
    if (sort === "price-asc") list = [...list].sort((a, b) => price(a) - price(b));
    if (sort === "price-desc") list = [...list].sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, dept, group, q, momentSel, colourSel, bands, sort, groupName]);

  // Back to the first page whenever the filters change.
  useEffect(() => setLimit(PAGE), [dept, group, q, momentSel, colourSel, bands, sort]);

  const setParam = (k: string, v: string | null) => {
    const url = new URL(window.location.href);
    if (v) url.searchParams.set(k, v);
    else url.searchParams.delete(k);
    window.history.replaceState(null, "", url);
  };
  const pickDept = (d: Department | "all") => {
    setDept(d);
    setGroup("all");
    setParam("dept", d === "all" ? null : d);
    setParam("group", null);
  };
  const pickGroup = (slug: string) => {
    setGroup(slug);
    setParam("group", slug === "all" ? null : slug);
  };
  const pickMoment = (id: string) => {
    const next = momentSel.length === 1 && momentSel[0] === id ? [] : [id];
    setMomentSel(next);
    setParam("moment", next[0] ?? null);
  };

  const clearAll = () => {
    setQ("");
    setMomentSel([]);
    setColourSel([]);
    setBands([]);
    pickDept("all");
  };
  const picks = momentSel.length + colourSel.length + bands.length;
  const filtered = dept !== "all" || group !== "all" || q || momentSel.length || colourSel.length || bands.length;

  return (
    <div className="shop">
        {live.length > 0 && (
          <div className="wrap row shop__season" style={{ gap: 12, alignItems: "stretch" }}>
            {live.map((m, i) => (
              <div
                key={m.id}
                className={`row between ${i === 0 ? "panel-red" : "panel-warm"}`}
                style={{ padding: "14px 20px", borderRadius: 16, gap: 12, flex: i === 0 ? "2 1 420px" : "1 1 280px" }}
              >
                <span style={{ fontSize: i === 0 ? 17 : 15, fontWeight: 600 }}>{m.headline}</span>
                <button
                  className={`btn btn--sm ${i === 0 ? "btn--white" : "btn--ink"}`}
                  aria-pressed={momentSel.includes(m.id)}
                  onClick={() => pickMoment(m.id)}
                >
                  {momentSel.includes(m.id) ? "Show everything" : `Shop ${m.name.toLowerCase()}`}
                </button>
              </div>
            ))}
          </div>
        )}

        {!filtered && intro && <div className="wrap shop__kits">{intro}</div>}

      <div className="wrap stack shop__find" style={{ ["--gap" as string]: "18px" }}>
        <div className="row">
          <label className="row" style={{ gap: 8, background: "var(--tile)", color: "var(--ink)", padding: "0 16px", minHeight: 48, borderRadius: 999, flex: "1 1 340px", maxWidth: 560 }}>
            <SearchIcon />
            <span className="sr-only">Search hire stock</span>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search: stage, drape, bollard, 900mm…"
              style={{ border: 0, outline: 0, flex: 1, minWidth: 0, background: "transparent" }}
            />
          </label>
        </div>

        <div className="row shop__swipe" style={{ ["--gap" as string]: "8px" }} role="group" aria-label="Departments">
          {DEPTS.filter((d) => deptCount[d.id]).map((d) => (
            <button key={d.id} className="chip chip--line" aria-pressed={dept === d.id} onClick={() => pickDept(d.id)}>
              {d.label} <span style={{ opacity: 0.6, marginLeft: 6 }}>{deptCount[d.id]}</span>
            </button>
          ))}
        </div>

        <div className="row shop__swipe" style={{ ["--gap" as string]: "8px" }} role="group" aria-label="Product groups">
          <button className="chip" aria-pressed={group === "all"} onClick={() => pickGroup("all")}>
            All {dept === "all" ? "groups" : DEPTS.find((d) => d.id === dept)?.label.toLowerCase()}
          </button>
          {shownGroups.map((g) => (
            <button key={g.slug} className="chip" aria-pressed={group === g.slug} onClick={() => pickGroup(g.slug)}>
              {g.name} <span style={{ opacity: 0.55, marginLeft: 6 }}>{groupCount.get(g.slug)}</span>
            </button>
          ))}
        </div>
      </div>

      <section className="wrap shop__results">
        <aside id="shop-filters" className={`stack shop__filters ${filtersOpen ? "is-open" : ""}`} aria-label="Filters">
          {moments.length > 0 && (
            <FilterGroup title="Occasion">
              {moments.map((m) => (
                <label key={m.id} className="check">
                  <input type="checkbox" checked={momentSel.includes(m.id)} onChange={() => toggle(momentSel, setMomentSel, m.id)} /> {m.name}
                  {m.live ? <span className="small" style={{ color: "var(--red-text)", marginLeft: 6, fontWeight: 600 }}>now</span> : null}
                </label>
              ))}
            </FilterGroup>
          )}
          {colours.length > 0 && (
            <FilterGroup title="Colour">
              <div className="row" style={{ ["--gap" as string]: "8px" }}>
                {colours.map((c) => (
                  <button
                    key={c}
                    aria-label={c}
                    aria-pressed={colourSel.includes(c)}
                    title={c}
                    onClick={() => toggle(colourSel, setColourSel, c)}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      background: COLOURS[c],
                      border: "1px solid #ccc",
                      cursor: "pointer",
                      boxShadow: colourSel.includes(c) ? "0 0 0 3px #fff, 0 0 0 5px var(--ink)" : "none",
                    }}
                  />
                ))}
              </div>
            </FilterGroup>
          )}
          <FilterGroup title="Price per event">
            {PRICE_BANDS.map((b) => (
              <label key={b.id} className="check">
                <input type="checkbox" checked={bands.includes(b.id)} onChange={() => toggle(bands, setBands, b.id)} /> {b.label}
              </label>
            ))}
          </FilterGroup>
        </aside>

        <div style={{ flex: "999 1 600px", minWidth: 0 }} className="stack">
          <div className="row between small muted">
            <button className="btn btn--grey btn--sm shop__toggle" aria-expanded={filtersOpen} aria-controls="shop-filters" onClick={() => setFiltersOpen(!filtersOpen)}>
              <FilterIcon /> Filters{picks ? ` (${picks})` : ""}
            </button>
            <span aria-live="polite">{shown.length} items</span>
            <label className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
              <span className="shop__sort">Sort</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} style={{ height: 38, borderRadius: 12, border: "1.5px solid #cfcac4", padding: "0 10px" }}>
                <option value="featured">Featured</option>
                <option value="orders">Most ordered</option>
                <option value="price-asc">Price, low to high</option>
                <option value="price-desc">Price, high to low</option>
                <option value="name">A to Z</option>
              </select>
            </label>
          </div>
          {shown.length ? (
            <div className="grid grid--items" style={{ ["--min" as string]: "210px", gap: "32px 20px" }}>
              {shown.slice(0, limit).map((p) => (
                <ProductCard key={p.id} product={p} badge={oftenSet.has(p.id) ? "Often hired" : undefined} />
              ))}
            </div>
          ) : null}
          {shown.length > limit ? (
            <div className="row" style={{ justifyContent: "center", paddingTop: 8 }}>
              <button className="btn btn--ink" onClick={() => setLimit(limit + PAGE)}>
                Show more ({shown.length - limit} left)
              </button>
            </div>
          ) : null}
          {shown.length ? null : (
            <div className="notice notice--grey" style={{ flexDirection: "column", alignItems: "flex-start" }}>
              <b>Nothing matches those filters.</b>
              <span>Try fewer filters, or ask us: we hold far more stock than is online.</span>
              <button className="btn btn--ink btn--sm" onClick={clearAll}>Clear filters</button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="stack" style={{ ["--gap" as string]: "8px" }}>
      <p className="eyebrow" style={{ fontSize: 12 }}>{title}</p>
      {children}
    </div>
  );
}
