import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { photos, servicePhotos } from "@/lib/photos";
import { ServiceGlyph } from "@/components/Icons";
import { CtaBand, PageHero } from "@/components/Sections";
import { services } from "@/lib/site";

export const metadata: Metadata = {
  title: "Prestations — entretien, freinage, diagnostic à domicile",
  description:
    "Entretien courant, freinage, électricité, diagnostic multimarque, pneumatiques, embrayage, distribution : toutes les prestations de B1 Tech Motors à domicile.",
};

export default function Prestations() {
  return (
    <>
      <PageHero
        image={photos.atelier}
        crumb="Prestations"
        label="Mes prestations"
        title={
          <>
            Une solution
            <br />
            <span className="g">pour chaque panne</span>
          </>
        }
        sub="Toutes marques, avec une valise de diagnostic professionnelle et l'outillage d'un atelier dans mon utilitaire."
      />

      <section className="sec in-w">
        {services.map((s, i) => (
          <article className="svc" id={s.slug} key={s.slug}>
            <span className="num">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <span className="ic">
                <ServiceGlyph icon={s.icon} strokeWidth={1.6} />
              </span>
              <h2>{s.title}</h2>
              <p>{s.short}</p>
              <Link className="ask" href={`/devis?prestation=${s.slug}`}>
                Demander un devis →
              </Link>
            </div>
            <div>
              {servicePhotos[s.slug] && (
                <figure className="svc-img">
                  <Image src={servicePhotos[s.slug]!.src} alt={servicePhotos[s.slug]!.alt} fill sizes="(max-width: 900px) 100vw, 40vw" placeholder="blur" />
                </figure>
              )}
              <ul>
                {s.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </section>

      <CtaBand title="Votre besoin n'est pas dans la liste ?" />
    </>
  );
}
