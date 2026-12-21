"use client";

import Link from "next/link";
import { SHOP } from "@/config/site";
import { money } from "@/lib/format";
import type { Kit } from "@/lib/merch";
import { Picture } from "./Picture";
import { toCartProduct, useQuote } from "./QuoteProvider";

/** Ready-made kits: items Current RMS shows are ordered together, added to the quote in one tap. */
export function KitRow({ kits, title = true }: { kits: Kit[]; title?: boolean }) {
  const { addMany, lines } = useQuote();
  if (!kits.length) return null;
  return (
    <section className="stack" style={{ ["--gap" as string]: "12px" }} aria-label="Ready-made kits">
      {title && (
        <div className="row between end" style={{ gap: 12 }}>
          <h2 className="h h--m">
            Ready-made <span className="acc">kits</span>
          </h2>
          <span className="small muted">Our most ordered combinations. We adjust quantities to your venue.</span>
        </div>
      )}
      <div className="kits">
        {kits.map((k) => {
          const added = k.lines.every((l) => lines.some((x) => x.product.id === l.product.id));
          return (
            <article key={k.id} className="kit">
              <Picture variant="tile" src={k.image} alt={k.name} label="Kit photo" style={{ aspectRatio: "4 / 3", borderRadius: 14 }} />
              <p className="card__name" style={{ margin: 0 }}>{k.name}</p>
              <p className="small" style={{ margin: 0, color: "#444" }}>{k.blurb}</p>
              <details className="small">
                <summary style={{ cursor: "pointer", fontWeight: 600 }}>{k.lines.length} items</summary>
                <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                  {k.lines.map((l) => (
                    <li key={l.product.id}>
                      {l.qty} × <Link href={`/hire/item/${l.product.slug}`} style={{ textDecoration: "underline" }}>{l.product.name}</Link>
                    </li>
                  ))}
                </ul>
              </details>
              <div className="card__foot">
                <span style={{ fontSize: 14 }}>{SHOP.showPrices && k.total !== null ? <>From <b>{money(k.total)}</b></> : "Priced with your quote"}</span>
                <button
                  className={`btn btn--sm ${added ? "btn--grey" : "btn--red"}`}
                  onClick={() => addMany(k.lines.map((l) => ({ product: toCartProduct(l.product), qty: l.qty })))}
                >
                  {added ? "Added ✓" : "Add kit"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
