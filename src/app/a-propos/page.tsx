import type { Metadata } from "next";
import Image from "next/image";
import { photos } from "@/lib/photos";
import { Check } from "@/components/Icons";
import { Badges, CtaBand, PageHero } from "@/components/Sections";
import { reasons } from "@/lib/site";

export const metadata: Metadata = {
  title: "À propos — Christophe Bahati, mécanicien itinérant",
  description:
    "Christophe Bahati, mécanicien de maintenance automobile titulaire du titre professionnel, intervient à domicile autour de Bourg-en-Bresse.",
};

export default function APropos() {
  return (
    <>
      <PageHero
        crumb="À propos"
        label="À propos"
        title={
          <>
            Christophe Bahati
            <br />
            <span className="g">mécanicien</span> <span className="o">itinérant</span>
          </>
        }
        sub="Titulaire du titre professionnel de mécanicien de maintenance automobile, je mets la qualité d'un garage au service de votre emploi du temps."
      />

      <section className="sec light">
        <div className="in-w two">
          <div>
            <span className="lbl">[ Qui suis-je ]</span>
            <h2 className="H" style={{ marginTop: 20, fontSize: "clamp(30px,3.4vw,50px)" }}>
              Rigoureux,
              <br />
              <span className="g">passionné,</span>
              <br />
              <span className="o">honnête</span>
            </h2>
            <p className="lead-p" style={{ marginTop: 24 }}>
              Bonjour, je suis Christophe, mécanicien de maintenance automobile, titulaire du titre professionnel.
              Passionné et rigoureux, j&apos;ai à cœur de proposer un service de qualité, clair et honnête.
            </p>
            <p className="lead-p">
              Mon engagement : vous offrir la qualité d&apos;un garage, avec le confort d&apos;une intervention à
              votre porte.
            </p>
            <p className="sig" style={{ font: '28px/1 "Kaushan Script",cursive', color: "var(--o)", marginTop: 26 }}>
              Christophe
            </p>
          </div>
          <figure className="pic" style={{ margin: 0, minHeight: 460 }}>
            <Image src={photos.mains} alt="Mains d'un mécanicien resserrant un collier sur un moteur" fill sizes="(max-width: 860px) 100vw, 50vw" placeholder="blur" style={{ objectFit: "cover" }} />
          </figure>
        </div>
      </section>

      <section className="sec in-w two">
        <div>
          <span className="lbl">[ Pourquoi un mécanicien itinérant ? ]</span>
          <h2 className="H" style={{ marginTop: 20, fontSize: "clamp(30px,3.4vw,50px)" }}>
            Le garage
            <br />
            <span className="g">sans les</span>
            <br />
            <span className="g">contraintes</span>
          </h2>
        </div>
        <ul className="checks">
          {reasons.map((r) => (
            <li key={r.strong}>
              <Check />
              <span>
                <b>{r.strong}</b> {r.text}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="gar in-w" aria-label="Garanties">
        <Badges />
      </section>

      <CtaBand />
    </>
  );
}
