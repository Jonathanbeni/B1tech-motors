"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { nav } from "@/lib/site";
import LogoMark from "./LogoMark";

/** En-tête commun : logo + menu en pilule rouge (repliable sur mobile) */
export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className={`site-head${pathname.startsWith("/admin") ? " on-light" : ""}`}>
      <a className="skip" href="#contenu">
        Aller au contenu
      </a>
      <div className="in-w bar">
        <Link className="logo" href="/" aria-label="B1 Tech Motors, accueil">
          <LogoMark />
          <span>
            <b>
              B1 <span>TECH</span> MOTORS
            </b>
            <small>Mécanicien itinérant</small>
          </span>
        </Link>

        <nav className={`menu${open ? " open" : ""}`} id="nav" aria-label="Menu principal">
          <ul>
            {nav.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link href={item.href} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)}>
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <button className="burger" aria-expanded={open} aria-controls="nav" onClick={() => setOpen((o) => !o)}>
          Menu <i />
        </button>
      </div>
    </header>
  );
}
