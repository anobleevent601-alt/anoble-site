"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { formatDates } from "@/lib/format";
import { CalendarIcon, MenuIcon } from "./icons";
import { useQuote } from "./QuoteProvider";

const NAV = [
  { href: "/work", label: "Work" },
  { href: "/hire", label: "Hire shop" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const addDays = (iso: string, n: number) => {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

function DatesBar() {
  const { dates, setDates, setDatesOpen } = useQuote();
  const today = new Date().toISOString().slice(0, 10);
  const [event, setEvent] = useState(dates?.event ?? "");
  const [start, setStart] = useState(dates?.start ?? "");
  const [end, setEnd] = useState(dates?.end ?? "");
  const [err, setErr] = useState("");

  const onEvent = (v: string) => {
    setEvent(v);
    if (v && !start) setStart(addDays(v, -1));
    if (v && !end) setEnd(addDays(v, 1));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const s = start || event;
    const en = end || event;
    if (!event) return setErr("Pick your event date.");
    if (s > event || en < event) return setErr("Bump-in must be on or before the event, and bump-out on or after it.");
    if (s < today) return setErr("Dates can't be in the past.");
    setErr("");
    setDates({ start: s, event, end: en });
    setDatesOpen(false);
  };

  return (
    <div className="datesbar" id="event-dates">
      <form className="wrap" onSubmit={submit}>
        <label>
          Event date
          <input type="date" min={today} value={event} onChange={(e) => onEvent(e.target.value)} required />
        </label>
        <label>
          Bump-in (delivery)
          <input type="date" min={today} value={start} onChange={(e) => setStart(e.target.value)} />
        </label>
        <label>
          Bump-out (collection)
          <input type="date" min={today} value={end} onChange={(e) => setEnd(e.target.value)} />
        </label>
        <button type="submit" className="btn btn--red">Use these dates</button>
        {dates && (
          <button type="button" className="btn btn--line" style={{ color: "#fff" }} onClick={() => { setDates(null); setDatesOpen(false); }}>
            Clear dates
          </button>
        )}
        <p className={err ? "err" : ""} role={err ? "alert" : undefined}>
          {err || "Dates apply to everything you add. We show live availability and confirm stock with your quote."}
        </p>
      </form>
    </div>
  );
}

export function Header() {
  const path = usePathname();
  const { count, dates, datesOpen, setDatesOpen, ready } = useQuote();
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [path]);

  return (
    <header className="hdr">
      <div className="wrap hdr__in">
        <Link href="/" className="hdr__logo" aria-label="A Noble Event home">
          <img src="/brand/anoble-logo.svg" alt="A Noble Event" width={124} height={38} />
        </Link>
        <nav className={`hdr__nav ${menu ? "is-open" : ""}`} aria-label="Main" id="main-nav">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={path.startsWith(n.href) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hdr__actions">
          <button
            className="btn btn--grey"
            style={{ padding: "0 16px" }}
            aria-expanded={datesOpen}
            aria-controls="event-dates"
            onClick={() => setDatesOpen(!datesOpen)}
          >
            <CalendarIcon />
            <span className="hdr__dates-label">{ready ? formatDates(dates) : "Event dates"}</span>
            <span className="sr-only">{dates ? "Change event dates" : "Set event dates"}</span>
          </button>
          <Link href="/quote" className="btn btn--red" aria-label={`Quote list, ${count} items`}>
            Quote · {ready ? count : 0}
          </Link>
          <button className="btn btn--grey hdr__menu" style={{ padding: "0 12px" }} aria-expanded={menu} aria-controls="main-nav" onClick={() => setMenu(!menu)}>
            <MenuIcon />
            <span className="sr-only">Menu</span>
          </button>
        </div>
      </div>
      {datesOpen && <DatesBar />}
    </header>
  );
}
