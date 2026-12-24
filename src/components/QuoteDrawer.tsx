"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { priceLabel } from "@/lib/format";
import { Picture } from "./Picture";
import { useQuote } from "./QuoteProvider";

/** Slide-out confirmation after "Add to quote". */
export function QuoteDrawer() {
  const { panelOpen, setPanelOpen, lines, lastAdded } = useQuote();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!panelOpen) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPanelOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panelOpen, setPanelOpen]);

  if (!panelOpen) return null;
  const added = lines.filter((l) => lastAdded.includes(l.product.id));

  return (
    <>
      <div className="scrim" onClick={() => setPanelOpen(false)} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <div className="row between">
          <h2 className="h h--m" id="drawer-title">
            Added to <span className="acc">quote</span>
          </h2>
          <button ref={closeRef} className="iconbtn" aria-label="Close" onClick={() => setPanelOpen(false)}>
            ×
          </button>
        </div>
        {added.map((l) => (
          <div key={l.product.id} className="row" style={{ gap: 12, borderBottom: "1px solid var(--line)", paddingBottom: 12, flexWrap: "nowrap" }}>
            <Picture variant="tile" src={l.product.image} alt="" label="No photo yet" style={{ width: 64, height: 64, padding: 4, fontSize: 10, flex: "none", borderRadius: 12 }} />
            <div>
              <p style={{ margin: 0, fontWeight: 600, fontSize: 14 }}>{l.product.name}</p>
              <p className="small muted" style={{ margin: "2px 0 0" }}>
                Qty {l.qty} · {priceLabel(l.product.price)}
              </p>
            </div>
          </div>
        ))}
        <p className="small muted" style={{ margin: 0 }}>{lines.length} {lines.length === 1 ? "line" : "lines"} in your quote.</p>
        <Link href="/quote" className="btn btn--red" onClick={() => setPanelOpen(false)}>
          Review quote
        </Link>
        <button className="btn btn--line" onClick={() => setPanelOpen(false)}>
          Keep browsing
        </button>
        <p className="small muted" style={{ margin: 0 }}>No payment now. Our team checks your list and sends the quote.</p>
      </aside>
    </>
  );
}
