import type { Metadata } from "next";
import Gallery from "@/components/Gallery";
import { CtaBand, PageHero } from "@/components/Sections";
import { gallery } from "@/lib/gallery";
import { photos } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Galerie",
  description: "Entretien, freinage, diagnostic, électricité : le métier de mécanicien à domicile en images.",
};

export default function Galerie() {
  return (
    <>
      <PageHero
        image={photos.atelier}
        crumb="Galerie"
        label="Galerie"
        title={
          <>
            Le métier
            <br />
            <span className="g">en images</span>
          </>
        }
        sub="Entretien, freinage, diagnostic, électricité : un aperçu du travail réalisé sur chaque voiture."
      />
      <section className="sec in-w">
        <Gallery items={gallery} />
        <p className="gal2-note">Photos d&apos;illustration.</p>
      </section>
      <CtaBand />
    </>
  );
}
