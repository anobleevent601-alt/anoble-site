"use client";

import Link from "next/link";
import { useState } from "react";
import { priceLabel } from "@/lib/format";
import type { Product } from "@/lib/rms/types";
import { Picture } from "./Picture";
import { toCartProduct, useQuote } from "./QuoteProvider";

type Piece = { product: Product; qty: number; x?: number; y?: number; similar?: boolean };

export function ShopTheLook({ pieces, label, src }: { pieces: Piece[]; label: string; src?: string }) {
  const { add, addMany, lines } = useQuote();
  const [sel, setSel] = useState(0);
  const has = (id: string) => lines.some((l) => l.product.id === id);

  return (
    <section className="wrap" style={{ display: "flex", flexWrap: "wrap", gap: 24, paddingBottom: 56 }}>
      <div style={{ flex: "999 1 560px", minWidth: 0, position: "relative" }}>
        <Picture src={src} alt={label} label="Wide event photo. Tap the dots to shop the pieces." style={{ aspectRatio: "16 / 10", fontSize: 14 }} />
        {pieces.map((p, i) => p.x == null || p.y == null ? null : (
          <button
            key={p.product.id}
            className="hot"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            aria-pressed={sel === i}
            aria-label={`Show ${p.product.name}`}
            onClick={() => setSel(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <aside style={{ flex: "1 1 340px", maxHeight: "min(80vh, 760px)", overflowY: "auto", paddingRight: 4 }} className="stack">
        <div className="row between">
          <h2 className="h h--m">
            Shop the <span className="acc">look</span>
          </h2>
          <span className="small muted">
            {pieces.every((p) => p.similar)
              ? `${pieces.length} pieces to get this look`
              : `${pieces.filter((p) => !p.similar).length} pieces from this event`}
          </span>
        </div>
        {pieces.map((p, i) => (
          <div
            key={p.product.id}
            className="row"
            onMouseEnter={() => setSel(i)}
            style={{ flexWrap: "nowrap", gap: 12, padding: 10, borderRadius: 16, border: `1.5px solid ${sel === i ? "var(--red)" : "var(--line)"}` }}
          >
            <Picture variant="tile" src={p.product.images[0]} alt="" label="Cut-out" style={{ width: 64, height: 64, flex: "none", borderRadius: 12 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <Link href={`/hire/item/${p.product.slug}`} style={{ fontWeight: 600, fontSize: 14 }}>
                {i + 1}. {p.product.name}
              </Link>
              <p className="small muted" style={{ margin: 0 }}>
                {priceLabel(p.product.price)}{p.similar ? " · Similar piece" : ` · ${p.qty} used`}
              </p>
            </div>
            <button className={`btn btn--sm ${has(p.product.id) ? "btn--grey" : "btn--red"}`} onClick={() => add(toCartProduct(p.product), p.qty)}>
              {has(p.product.id) ? "Added" : "Add"}
            </button>
          </div>
        ))}
        <button className="btn btn--ink" onClick={() => addMany(pieces.map((p) => ({ product: toCartProduct(p.product), qty: p.qty })))}>
          Add the whole look to quote
        </button>
        <p className="small muted" style={{ margin: 0 }}>
          Hire the look as is, or <Link href="/contact" style={{ textDecoration: "underline" }}>ask us to restyle it</Link> for your event.
        </p>
      </aside>
    </section>
  );
}
