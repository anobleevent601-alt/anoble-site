"use client";

import Link from "next/link";
import { useState } from "react";
import type { CaseStudy } from "@/data/work";
import { coverOf } from "@/lib/photos";
import { Picture } from "./Picture";

const TYPES = ["All", "Corporate", "Gala", "Activation", "Exhibition", "Production", "Theatre", "Seasonal"] as const;
const PAGE = 24;

export function WorkGrid({ work, dark = true, filters = true }: { work: CaseStudy[]; dark?: boolean; filters?: boolean }) {
  const [filter, setFilter] = useState<(typeof TYPES)[number]>("All");
  const [shown, setShown] = useState(PAGE);
  const types = TYPES.filter((t) => t === "All" || work.some((w) => w.type === t));
  const list = work.filter((w) => filter === "All" || w.type === filter);
  return (
    <div className="stack" style={{ ["--gap" as string]: "28px" }}>
      {filters && types.length > 2 && (
        <div className="row" style={{ ["--gap" as string]: "8px" }} role="group" aria-label="Filter by event type">
          {types.map((t) => (
            <button key={t} className={`chip ${dark ? "chip--dark" : ""}`} aria-pressed={filter === t} onClick={() => { setFilter(t); setShown(PAGE); }}>
              {t}
            </button>
          ))}
        </div>
      )}
      <div className="grid grid--fit" style={{ ["--min" as string]: "340px", gap: "32px 20px" }}>
        {list.slice(0, shown).map((w) => (
          <Link key={w.slug} href={`/work/${w.slug}`} className="wk stack" style={{ ["--gap" as string]: "12px", color: "inherit" }}>
            <div style={{ overflow: "hidden", borderRadius: 20 }}>
              <Picture variant={dark ? "dark" : undefined} src={coverOf(w.photos)} alt={w.title} label={`${w.meta} photo`} style={{ height: 400 }} />
            </div>
            <div className="row between" style={{ alignItems: "baseline" }}>
              <p className="h h--s" style={{ margin: 0 }}>
                {w.title.replace(/:.*$/, "")}
              </p>
              <span className="eyebrow" style={{ fontSize: 12, color: dark ? "#ff8a9b" : "var(--red-text)" }}>
                Shop the look ↗
              </span>
            </div>
            <p className="small" style={{ margin: 0, color: dark ? "var(--cherry-muted)" : "var(--muted)" }}>{w.meta}</p>
          </Link>
        ))}
      </div>
      {list.length > shown && (
        <button className={`btn ${dark ? "btn--red" : "btn--line"}`} style={{ alignSelf: "center" }} onClick={() => setShown((n) => n + PAGE)}>
          Show more ({list.length - shown})
        </button>
      )}
    </div>
  );
}
