"use client";

import { useEffect, useMemo, useState } from "react";

const PAGE = 48;
import type { Category, Product } from "@/lib/rms/types";
import { SearchIcon } from "./icons";
import { ProductCard } from "./ProductCard";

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

type Sort = "featured" | "price-asc" | "price-desc" | "name";

export function ShopBrowser({
  products,
  groups,
  initialGroup,
  initialTheme,
  themes,
  season,
}: {
  products: Product[];
  groups: Category[];
  initialGroup?: string;
  initialTheme?: string;
  themes: string[];
  /** Seasonal push that is on right now (from SEASONS in config). */
  season?: { theme: string; headline: string };
}) {
  const [group, setGroup] = useState(initialGroup ?? "all");
  const [q, setQ] = useState("");
  const [themeSel, setThemeSel] = useState<string[]>(initialTheme ? [initialTheme] : []);
  const [colourSel, setColourSel] = useState<string[]>([]);
  const [bands, setBands] = useState<string[]>([]);
  const [sort, setSort] = useState<Sort>("featured");
  const [limit, setLimit] = useState(PAGE);

  const colours = useMemo(() => [...new Set(products.flatMap((p) => p.colours))].filter((c) => c in COLOURS), [products]);

  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let list = products.filter(
      (p) =>
        (group === "all" || p.category === group) &&
        (!needle || `${p.name} ${p.size ?? ""} ${p.themes.join(" ")}`.toLowerCase().includes(needle)) &&
        (!themeSel.length || themeSel.some((t) => p.themes.includes(t))) &&
        (!colourSel.length || colourSel.some((c) => p.colours.includes(c))) &&
        (!bands.length || PRICE_BANDS.filter((b) => bands.includes(b.id)).some((b) => b.test(p.price))),
    );
    const price = (p: Product) => p.price ?? Number.POSITIVE_INFINITY;
    if (sort === "price-asc") list = [...list].sort((a, b) => price(a) - price(b));
    if (sort === "price-desc") list = [...list].sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "featured") {
      const score = (p: Product) =>
        (season && p.themes.includes(season.theme) ? 4 : 0) + (p.featured ? 2 : 0) + (p.images.length ? 1 : 0);
      list = [...list].sort((a, b) => score(b) - score(a));
    }
    return list;
  }, [products, group, q, themeSel, colourSel, bands, sort, season]);

  // Back to the first page whenever the filters change.
  useEffect(() => setLimit(PAGE), [group, q, themeSel, colourSel, bands, sort]);

  const pickGroup = (slug: string) => {
    setGroup(slug);
    const url = new URL(window.location.href);
    if (slug === "all") url.searchParams.delete("group");
    else url.searchParams.set("group", slug);
    window.history.replaceState(null, "", url);
  };

  const clearAll = () => {
    setQ("");
    setThemeSel([]);
    setColourSel([]);
    setBands([]);
  };

  return (
    <>
      <div className="wrap stack" style={{ ["--gap" as string]: "18px", paddingTop: 8 }}>
        {season && (
          <div className="row between panel-red" style={{ padding: "14px 20px", borderRadius: 16, gap: 12 }}>
            <span style={{ fontSize: 16, fontWeight: 600 }}>
              {season.headline}. Shop the {season.theme} edit.
            </span>
            <button className="btn btn--white btn--sm" aria-pressed={themeSel.includes(season.theme)} onClick={() => setThemeSel(themeSel.includes(season.theme) ? [] : [season.theme])}>
              {themeSel.includes(season.theme) ? "Show everything" : `See ${season.theme}`}
            </button>
          </div>
        )}
        <div className="row">
          <label className="row" style={{ gap: 8, background: "var(--tile)", color: "var(--ink)", padding: "0 16px", minHeight: 48, borderRadius: 999, flex: "1 1 340px", maxWidth: 560 }}>
            <SearchIcon />
            <span className="sr-only">Search hire stock</span>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search: arch, lantern, 900mm…"
              style={{ border: 0, outline: 0, flex: 1, minWidth: 0, background: "transparent" }}
            />
          </label>
        </div>

        <div className="row" style={{ ["--gap" as string]: "8px" }} role="group" aria-label="Product groups">
          <button className="chip" aria-pressed={group === "all"} onClick={() => pickGroup("all")}>
            All styling
          </button>
          {groups.map((g) => (
            <button key={g.slug} className="chip" aria-pressed={group === g.slug} onClick={() => pickGroup(g.slug)}>
              {g.name}
            </button>
          ))}
        </div>
      </div>

      <section className="wrap" style={{ display: "flex", flexWrap: "wrap", gap: 32, paddingTop: 24, paddingBottom: 64 }}>
        <aside style={{ flex: "1 1 220px", maxWidth: 260 }} className="stack" aria-label="Filters">
          <FilterGroup title="Theme">
            {themes.map((t) => (
              <label key={t} className="check">
                <input type="checkbox" checked={themeSel.includes(t)} onChange={() => toggle(themeSel, setThemeSel, t)} /> {t}
              </label>
            ))}
          </FilterGroup>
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
            <span aria-live="polite">{shown.length} items</span>
            <label className="row" style={{ gap: 8 }}>
              Sort
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} style={{ height: 38, borderRadius: 12, border: "1.5px solid #cfcac4", padding: "0 10px" }}>
                <option value="featured">Featured</option>
                <option value="price-asc">Price, low to high</option>
                <option value="price-desc">Price, high to low</option>
                <option value="name">A to Z</option>
              </select>
            </label>
          </div>
          {shown.length ? (
            <div className="grid" style={{ ["--min" as string]: "210px", gap: "32px 20px" }}>
              {shown.slice(0, limit).map((p) => (
                <ProductCard key={p.id} product={p} />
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
    </>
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
