"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { SHOP } from "@/config/site";
import type { Availability, EventDates, Product } from "@/lib/rms/types";

/** What the cart keeps about each product (a snapshot, refreshed on the quote page). */
export type CartProduct = Pick<Product, "id" | "slug" | "name" | "price" | "size" | "department" | "accessories" | "category">;
export type CartLine = { product: CartProduct; qty: number };

type State = {
  lines: CartLine[];
  enquiry: CartProduct[]; // production shortlist
  dates: EventDates | null;
};

type Ctx = State & {
  ready: boolean;
  count: number;
  add: (p: CartProduct, qty?: number) => void;
  addMany: (items: { product: CartProduct; qty: number }[]) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  toggleEnquiry: (p: CartProduct) => void;
  clearEnquiry: () => void;
  setDates: (d: EventDates | null) => void;
  panelOpen: boolean;
  setPanelOpen: (b: boolean) => void;
  datesOpen: boolean;
  setDatesOpen: (b: boolean) => void;
  lastAdded: string[];
};

const KEY = "ane-quote-v1";
const QuoteCtx = createContext<Ctx | null>(null);

export const toCartProduct = (p: Product): CartProduct => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  price: p.price,
  size: p.size,
  department: p.department,
  accessories: p.accessories,
  category: p.category,
});

export function QuoteProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>({ lines: [], enquiry: [], dates: null });
  const [ready, setReady] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [datesOpen, setDatesOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ lines: [], enquiry: [], dates: null, ...JSON.parse(raw) });
    } catch {
      /* ignore broken storage */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, ready]);

  const clampQty = (n: number) => Math.max(0, Math.min(SHOP.maxQtyPerLine, Math.round(n)));

  const addMany = useCallback((items: { product: CartProduct; qty: number }[]) => {
    setState((s) => {
      const lines = [...s.lines];
      for (const { product, qty } of items) {
        const i = lines.findIndex((l) => l.product.id === product.id);
        if (i >= 0) lines[i] = { product, qty: clampQty(lines[i].qty + qty) };
        else lines.push({ product, qty: clampQty(qty) });
      }
      return { ...s, lines };
    });
    setLastAdded(items.map((i) => i.product.id));
    setPanelOpen(true);
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      ...state,
      ready,
      count: state.lines.reduce((a, l) => a + l.qty, 0),
      add: (product, qty = 1) => addMany([{ product, qty }]),
      addMany,
      setQty: (id, qty) =>
        setState((s) => ({
          ...s,
          lines: s.lines
            .map((l) => (l.product.id === id ? { ...l, qty: clampQty(qty) } : l))
            .filter((l) => l.qty > 0),
        })),
      remove: (id) => setState((s) => ({ ...s, lines: s.lines.filter((l) => l.product.id !== id) })),
      clear: () => setState((s) => ({ ...s, lines: [] })),
      toggleEnquiry: (p) =>
        setState((s) => ({
          ...s,
          enquiry: s.enquiry.some((e) => e.id === p.id) ? s.enquiry.filter((e) => e.id !== p.id) : [...s.enquiry, p],
        })),
      clearEnquiry: () => setState((s) => ({ ...s, enquiry: [] })),
      setDates: (dates) => setState((s) => ({ ...s, dates })),
      panelOpen,
      setPanelOpen,
      datesOpen,
      setDatesOpen,
      lastAdded,
    }),
    [state, ready, panelOpen, datesOpen, lastAdded, addMany],
  );

  return <QuoteCtx.Provider value={value}>{children}</QuoteCtx.Provider>;
}

export function useQuote() {
  const c = useContext(QuoteCtx);
  if (!c) throw new Error("useQuote must be inside QuoteProvider");
  return c;
}

/** Live availability for product ids on the chosen dates (null until dates are set). */
export function useAvailability(ids: string[]) {
  const { dates } = useQuote();
  const [data, setData] = useState<Record<string, Availability> | null>(null);
  const key = ids.join(",");

  useEffect(() => {
    if (!SHOP.liveAvailability || !dates || !key) {
      setData(null);
      return;
    }
    const ctrl = new AbortController();
    const q = new URLSearchParams({ ids: key, start: dates.start, end: dates.end });
    fetch(`/api/availability?${q}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((list: Availability[]) => setData(Object.fromEntries(list.map((a) => [a.productId, a]))))
      .catch(() => {});
    return () => ctrl.abort();
  }, [key, dates]);

  return data;
}

export function availabilityBadge(a: Availability | undefined) {
  if (!a) return null;
  if (a.available <= 0) return { label: "Booked out", tone: "out" as const };
  if (a.available <= SHOP.lowStockThreshold && a.available < a.stock) return { label: `Only ${a.available} left`, tone: "low" as const };
  return { label: "Available", tone: "ok" as const };
}
