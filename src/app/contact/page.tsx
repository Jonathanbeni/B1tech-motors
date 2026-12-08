import type { Metadata } from "next";
import Link from "next/link";
import { photos } from "@/lib/photos";
import { GoLink, PageHero } from "@/components/Sections";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contactez B1 Tech Motors au ${site.phone} ou par e-mail. Mécanicien à domicile à Bourg-en-Bresse et 50 km autour.`,
};

export default function Contact() {
  return (
    <>
      <PageHero
        image={photos.atelier}
        crumb="Contact"
        label="Contact"
        title={
          <>
            Parlons de
            <br />
            <span className="o">votre voiture</span>
          </>
        }
        sub="Par téléphone, c'est le plus rapide. Vous pouvez aussi m'écrire ou remplir le formulaire de devis."
      />

      <section className="sec light">
        <div className="in-w two">
          <div>
            <span className="lbl">[ Coordonnées ]</span>
            <ul className="checks" style={{ marginTop: 24 }}>
              <li>
                <span />
                <span>
                  <b>Téléphone</b>
                  <br />
                  <a href={site.phoneHref} style={{ fontSize: 26, fontWeight: 600, color: "#111", textDecoration: "none" }}>
                    {site.phone}
                  </a>
                </span>
              </li>
              <li>
                <span />
                <span>
                  <b>E-mail</b>
                  <br />
                  <a href={`mailto:${site.email}`}>{site.email}</a>
                </span>
              </li>
              <li>
                <span />
                <span>
                  <b>Horaires</b>
                  <br />
                  {site.hours.map((h) => (
                    <span key={h.days} style={{ display: "block" }}>
                      {h.days} : {h.time}
                    </span>
                  ))}
                </span>
              </li>
              <li>
                <span />
                <span>
                  <b>Secteur</b>
                  <br />
                  {site.city} et {site.radiusKm} km autour — {site.departments.join(", ")}.{" "}
                  <Link href="/zone-intervention">Voir la zone</Link>
                </span>
              </li>
            </ul>
          </div>
          <div className="aside-card">
            <h2>Demande de devis</h2>
            <p style={{ color: "#B5BBBF", margin: "0 0 26px" }}>
              Indiquez votre véhicule et votre besoin : je reviens vers vous avec un devis gratuit, sans engagement.
            </p>
            <GoLink href="/devis">Remplir le formulaire</GoLink>
            <p style={{ color: "#B5BBBF", margin: "26px 0 18px" }}>Vous savez déjà ce qu&apos;il vous faut ?</p>
            <GoLink href="/rendez-vous">Réserver un créneau</GoLink>
          </div>
        </div>
      </section>

    </>
  );
}
