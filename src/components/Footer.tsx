import Link from "next/link";
import { nav, services, site } from "@/lib/site";
import LogoMark from "./LogoMark";
import { Phone } from "./Icons";

export default function Footer() {
  return (
    <>
      <footer className="foot">
        <div className="in-w foot-g">
          <div className="foot-brand">
            <Link className="logo" href="/" aria-label="B1 Tech Motors, accueil">
              <LogoMark />
              <span>
                <b>
                  B1 <span>TECH</span> MOTORS
                </b>
                <small>Mécanicien itinérant</small>
              </span>
            </Link>
            <p>
              Entretien, réparation et diagnostic automobile à domicile ou sur votre lieu de travail, par{" "}
              {site.owner}, mécanicien de maintenance automobile diplômé.
            </p>
            <Link className="foot-cta" href="/rendez-vous">
              Prendre rendez-vous en ligne →
            </Link>
          </div>

          <nav aria-label="Plan du site">
            <h2>Navigation</h2>
            <ul>
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href}>{n.label}</Link>
                </li>
              ))}
              <li>
                <Link href="/rendez-vous">Prendre rendez-vous</Link>
              </li>
              <li>
                <Link href="/galerie">Galerie</Link>
              </li>
              <li>
                <Link href="/zone-intervention">Zone d&apos;intervention</Link>
              </li>
              <li>
                <Link href="/compte">Espace client</Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Prestations">
            <h2>Prestations</h2>
            <ul>
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/prestations#${s.slug}`}>{s.title}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2>Contact</h2>
            <ul className="foot-contact">
              <li>
                <a className="foot-tel" href={site.phoneHref}>
                  {site.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </li>
              <li>
                {site.city} et {site.radiusKm} km autour
                <br />
                {site.departments.join(" · ")}
              </li>
              {site.hours.map((h) => (
                <li key={h.days}>
                  <span className="muted">{h.days}</span> {h.time}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="in-w foot-b">
          <span>© 2026 {site.name} · {site.owner}</span>
          <nav aria-label="Liens légaux">
            <Link href="/mentions-legales">Mentions légales</Link>
            <Link href="/confidentialite">Confidentialité</Link>
            <Link href="/cgv">Conditions générales</Link>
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
