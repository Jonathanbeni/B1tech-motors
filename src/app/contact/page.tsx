import type { Metadata } from "next";
import Link from "next/link";
import { GoLink, PageHero } from "@/components/Sections";
import { photos } from "@/lib/photos";
import { site } from "@/lib/site";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contactez B1 Tech Motors au ${site.phone} ou par message. Mécanicien à domicile à ${site.city} et ${site.radiusKm} km autour.`,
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
        sub="Une question, un conseil, une panne ? Écrivez-moi ou appelez-moi : je vous réponds rapidement."
      />

      <section className="sec light">
        <div className="in-w form-grid">
          <div>
            <span className="lbl">[ Envoyer un message ]</span>
            <h2 className="H" style={{ margin: "18px 0 28px", fontSize: "clamp(28px,3vw,42px)" }}>
              Écrivez-moi
            </h2>
            <ContactForm />
          </div>

          <aside className="aside-card" aria-label="Coordonnées">
            <h2>Coordonnées</h2>
            <dl>
              <div>
                <dt>Téléphone</dt>
                <dd>
                  <a href={site.phoneHref} style={{ fontSize: 24, fontWeight: 600 }}>
                    {site.phone}
                  </a>
                </dd>
              </div>
              <div>
                <dt>E-mail</dt>
                <dd>
                  <a href={`mailto:${site.email}`}>{site.email}</a>
                </dd>
              </div>
              <div>
                <dt>Horaires</dt>
                <dd>
                  {site.hours.map((h) => (
                    <span key={h.days} style={{ display: "block" }}>
                      {h.days} : {h.time}
                    </span>
                  ))}
                </dd>
              </div>
              <div>
                <dt>Secteur</dt>
                <dd>
                  {site.city} et {site.radiusKm} km — {site.departments.join(", ")}.{" "}
                  <Link href="/zone-intervention">Voir la zone</Link>
                </dd>
              </div>
            </dl>
            <div style={{ display: "grid", gap: 14, marginTop: 30 }}>
              <GoLink href="/rendez-vous">Réserver un créneau</GoLink>
              <GoLink href="/devis">Demander un devis</GoLink>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
