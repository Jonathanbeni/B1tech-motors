"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav } from "@/lib/site";
import LogoMark from "./LogoMark";

/**
 * En-tête commun : logo + menu en pilule rouge + bouton « Devis gratuit ».
 * Reste fixé en haut de l'écran et prend un fond sombre dès qu'on fait défiler.
 */
export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const inAccount = pathname.startsWith("/compte");
  const cls = ["site-head", scrolled && "scrolled", (pathname.startsWith("/admin") || pathname.startsWith("/compte")) && "on-light"].filter(Boolean).join(" ");

  return (
    <header className={cls}>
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
            <li className="only-m">
              <Link href="/compte" aria-current={inAccount ? "page" : undefined} onClick={() => setOpen(false)}>
                Espace client
              </Link>
            </li>
          </ul>
        </nav>

        <Link className="hacc" href="/compte" aria-current={inAccount ? "page" : undefined}>
          Espace client
        </Link>

        <Link className="hcta" href="/devis">
          Devis gratuit
        </Link>

        <button className="burger" aria-expanded={open} aria-controls="nav" onClick={() => setOpen((o) => !o)}>
          Menu <i />
        </button>
      </div>
    </header>
  );
}
