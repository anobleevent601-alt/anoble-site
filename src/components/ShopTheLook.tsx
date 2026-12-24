"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { priceLabel } from "@/lib/format";
import type { Product } from "@/lib/rms/types";
import { Picture } from "./Picture";
import { toCartProduct, useQuote } from "./QuoteProvider";

type Piece = { product: Product; qty: number; x?: number; y?: number; similar?: boolean };

export function ShopTheLook({ pieces, label, src, w = 16, h = 10 }: { pieces: Piece[]; label: string; src?: string; w?: number; h?: number }) {
  const { add, addMany, lines } = useQuote();
  const [sel, setSel] = useState(0);
  const rows = useRef<(HTMLDivElement | null)[]>([]);
  const has = (id: string) => lines.some((l) => l.product.id === id);
  const pinned = pieces.filter((p) => p.x != null && p.y != null).length;
  const pick = (i: number) => {
    setSel(i);
    rows.current[i]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  const cur = pieces[sel];
  // Keep pins clear of the photo's rounded edges.
  const at = (v: number) => `${Math.min(95, Math.max(5, v))}%`;

  return (
    <section className="wrap" style={{ display: "flex", flexWrap: "wrap", gap: 24, paddingBottom: 56, alignItems: "flex-start" }}>
      <div style={{ flex: "999 1 560px", minWidth: 0 }}>
        {/* Whole photo at its own shape (no crop), so each pin sits on its piece. */}
        <div style={{ position: "relative", width: `min(100%, calc(78vh * ${w} / ${h}))`, aspectRatio: `${w} / ${h}`, margin: "0 auto" }}>
          <Picture eager src={src} alt={label} label="Event photo" style={{ position: "absolute", inset: 0, fontSize: 14 }} />
          {pieces.map((p, i) => p.x == null || p.y == null ? null : (
            <button
              key={p.product.id}
              className="hot"
              style={{ left: at(p.x), top: at(p.y) }}
              aria-pressed={sel === i}
              aria-label={`${i + 1}. ${p.product.name}`}
              onClick={() => pick(i)}
            >
              {i + 1}
            </button>
          ))}
          {cur && cur.x != null && cur.y != null && (
            <Link
              href={`/hire/item/${cur.product.slug}`}
              className="hot__tag"
              style={{
                left: at(cur.x),
                top: at(cur.y),
                maxWidth: `min(260px, calc(${cur.x > 60 ? cur.x : 100 - cur.x}% - 34px))`, // stays inside the photo
                transform: `translate(${cur.x > 60 ? "calc(-100% - 26px)" : "26px"}, -50%)`,
              }}
            >
              {cur.product.name} <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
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
        {pinned > 0 && (
          <p className="small muted" style={{ margin: 0 }}>
            Tap a number on the photo to find the piece.{pinned < pieces.length ? " Pieces without a number were hired for this event but are out of shot." : ""}
          </p>
        )}
        {pieces.map((p, i) => (
          <div
            key={p.product.id}
            ref={(el) => { rows.current[i] = el; }}
            className="row"
            onMouseEnter={() => setSel(i)}
            style={{ flexWrap: "nowrap", gap: 12, padding: 10, borderRadius: 16, border: `1.5px solid ${sel === i ? "var(--red)" : "var(--line)"}` }}
          >
            <Picture variant="tile" src={p.product.images[0]} alt="" label="Cut-out" style={{ width: 64, height: 64, flex: "none", borderRadius: 12 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <Link href={`/hire/item/${p.product.slug}`} style={{ fontWeight: 600, fontSize: 14 }}>
                {p.x != null ? <span className="hot__num">{i + 1}</span> : null}
                {p.product.name}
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
