import Link from "next/link";
import { site } from "@/lib/site";
import LogoMark from "./LogoMark";
import { Phone } from "./Icons";

export default function Footer() {
  return (
    <>
      <footer>
        <div className="in-w ft">
          <Link className="logo" href="/" aria-label="B1 Tech Motors, accueil">
            <LogoMark />
            <span>
              <b>
                B1 <span>TECH</span> MOTORS
              </b>
            </span>
          </Link>
          <span>
            © 2026 {site.name} · {site.owner}, mécanicien itinérant · {site.phone}
          </span>
          <nav aria-label="Liens légaux">
            <Link href="/mentions-legales">Mentions légales</Link>
            <Link href="/confidentialite">Confidentialité</Link>
            <Link href="/cgv">Conditions générales</Link>
            <Link href="/galerie">Galerie</Link>
            <Link href="/zone-intervention">Zone d&apos;intervention</Link>
          </nav>
        </div>
      </footer>

      {/* Bouton d'appel fixé en bas de l'écran sur mobile */}
      <a className="sticky" href={site.phoneHref}>
        <Phone />
        Appeler maintenant
      </a>
    </>
  );
}
