"use client";

import { useMemo, useState } from "react";
import { formatDates } from "@/lib/format";
import type { Category, Product } from "@/lib/rms/types";
import { CalendarIcon, SearchIcon } from "./icons";
import { ProductCard } from "./ProductCard";
import { useAvailability, useQuote } from "./QuoteProvider";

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
}: {
  products: Product[];
  groups: Category[];
  initialGroup?: string;
  initialTheme?: string;
  themes: string[];
}) {
  const { dates, setDatesOpen } = useQuote();
  const [group, setGroup] = useState(initialGroup ?? "all");
  const [q, setQ] = useState("");
  const [themeSel, setThemeSel] = useState<string[]>(initialTheme ? [initialTheme] : []);
  const [colourSel, setColourSel] = useState<string[]>([]);
  const [bands, setBands] = useState<string[]>([]);
  const [hideOut, setHideOut] = useState(false);
  const [sort, setSort] = useState<Sort>("featured");

  const avail = useAvailability(products.map((p) => p.id));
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
        (!bands.length || PRICE_BANDS.filter((b) => bands.includes(b.id)).some((b) => b.test(p.price))) &&
        (!hideOut || !avail || (avail[p.id]?.available ?? 1) > 0),
    );
    const price = (p: Product) => p.price ?? Number.POSITIVE_INFINITY;
    if (sort === "price-asc") list = [...list].sort((a, b) => price(a) - price(b));
    if (sort === "price-desc") list = [...list].sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "featured") list = [...list].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    return list;
  }, [products, group, q, themeSel, colourSel, bands, hideOut, avail, sort]);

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
    setHideOut(false);
  };

  return (
    <>
      <div className="wrap stack" style={{ ["--gap" as string]: "18px", paddingTop: 8 }}>
        <div className="row panel-ink" style={{ padding: "12px 16px", borderRadius: 12, gap: 12 }}>
          <CalendarIcon size={18} />
          <span style={{ fontSize: 14, flex: "1 1 260px" }}>
            {dates ? (
              <>
                Showing live availability for <b>{formatDates(dates, "long")}</b>{" "}
              </>
            ) : (
              <>Add your event dates to see what&apos;s free. </>
            )}
            <button
              onClick={() => { setDatesOpen(true); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              style={{ background: "none", border: 0, color: "#ff8a9b", textDecoration: "underline", cursor: "pointer", padding: 0 }}
            >
              {dates ? "Change" : "Set dates"}
            </button>
          </span>
          {dates && (
            <label className="row" style={{ gap: 8, fontSize: 14 }}>
              <input type="checkbox" checked={hideOut} onChange={() => setHideOut(!hideOut)} /> Hide booked-out items
            </label>
          )}
          <label className="row" style={{ gap: 8, background: "#fff", color: "var(--ink)", padding: "0 14px", minHeight: 42, borderRadius: 999, flex: "0 1 340px" }}>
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
              {shown.map((p) => (
                <ProductCard key={p.id} product={p} availability={avail?.[p.id]} />
              ))}
            </div>
          ) : (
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
