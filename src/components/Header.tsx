"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SITE } from "@/config/site";
import { MenuIcon, PhoneIcon } from "./icons";
import { useQuote } from "./QuoteProvider";

const NAV = [
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/activations", label: "Activations" },
  { href: "/hire", label: "Hire shop" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const path = usePathname();
  const { count, ready } = useQuote();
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
          <a href={`tel:${SITE.phone.replace(/[^\d+]/g, "")}`} className="hdr__phone" aria-label={`Call us on ${SITE.phone}`}>
            <PhoneIcon />
            <span>{SITE.phone}</span>
          </a>
          <Link href="/quote" className="btn btn--red" aria-label={`Quote list, ${ready ? count : 0} items`}>
            Quote · {ready ? count : 0}
          </Link>
          <button className="btn btn--grey hdr__menu" style={{ padding: "0 12px" }} aria-expanded={menu} aria-controls="main-nav" onClick={() => setMenu(!menu)}>
            <MenuIcon />
            <span className="sr-only">Menu</span>
          </button>
        </div>
      </div>
    </header>
  );
}
