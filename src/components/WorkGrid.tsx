"use client";

import Link from "next/link";
import { useState } from "react";
import type { CaseStudy } from "@/data/work";
import { Picture } from "./Picture";

const TYPES = ["All", "Corporate", "Gala", "Activation", "Exhibition"] as const;

export function WorkGrid({ work, dark = true }: { work: CaseStudy[]; dark?: boolean }) {
  const [filter, setFilter] = useState<(typeof TYPES)[number]>("All");
  const list = work.filter((w) => filter === "All" || w.type === filter);
  return (
    <div className="stack" style={{ ["--gap" as string]: "28px" }}>
      <div className="row" style={{ ["--gap" as string]: "8px" }} role="group" aria-label="Filter by event type">
        {TYPES.map((t) => (
          <button key={t} className={`chip ${dark ? "chip--dark" : ""}`} aria-pressed={filter === t} onClick={() => setFilter(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="grid grid--fit" style={{ ["--min" as string]: "340px", gap: "32px 20px" }}>
        {list.map((w, i) => (
          <Link key={w.slug} href={`/work/${w.slug}`} className="wk stack" style={{ ["--gap" as string]: "12px", color: "inherit" }}>
            <div style={{ overflow: "hidden", borderRadius: 20 }}>
              <Picture variant={dark ? "dark" : undefined} alt={w.title} label={`${w.meta} photo`} style={{ height: 400 }} />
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
    </div>
  );
}
