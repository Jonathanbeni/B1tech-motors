import type { Metadata } from "next";
import { Camera } from "@/components/Icons";
import { CtaBand, PageHero } from "@/components/Sections";

export const metadata: Metadata = {
  title: "Galerie des interventions",
  description: "Photos des interventions de B1 Tech Motors : entretien, freinage, diagnostic et réparations à domicile.",
};

/**
 * Pour ajouter une photo : la placer dans public/images/galerie/
 * puis remplacer l'emplacement correspondant par
 * <Image src="/images/galerie/nom.jpg" alt="Description" fill sizes="(max-width: 800px) 100vw, 33vw" />
 * (import Image from "next/image").
 */
const slots = [
  "Remplacement de plaquettes et disques",
  "Vidange et filtres",
  "Diagnostic électronique",
  "Remplacement de batterie",
  "Changement de pneus",
  "Courroie de distribution",
  "Le véhicule atelier",
];

export default function Galerie() {
  return (
    <>
      <PageHero
        crumb="Galerie"
        label="Galerie"
        title={
          <>
            Mes interventions
            <br />
            <span className="g">en images</span>
          </>
        }
        sub="Un aperçu du travail réalisé chez mes clients."
      />
      <section className="sec in-w">
        <div className="gal">
          {slots.map((s) => (
            <figure key={s}>
              <Camera />
              <figcaption>Photo à venir — {s}</figcaption>
            </figure>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
