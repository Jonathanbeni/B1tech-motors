import type { Metadata } from "next";
import { photos } from "@/lib/photos";
import { Check } from "@/components/Icons";
import { CtaBand, PageHero, Steps } from "@/components/Sections";

export const metadata: Metadata = {
  title: "Tarifs & devis gratuit",
  description:
    "Chez B1 Tech Motors, chaque intervention fait l'objet d'un devis gratuit et précis. Prix clair, pièces fournies ou non, paiement espèces, virement ou carte.",
};

const points = [
  { strong: "Devis gratuit", text: "avant toute intervention." },
  { strong: "Prix clair", text: "et sans surprise." },
  { strong: "Vos pièces ou les miennes :", text: "vous pouvez fournir les pièces ou me laisser m'en charger." },
  { strong: "Règlement", text: "en espèces, par virement ou par carte." },
];

export default function Tarifs() {
  return (
    <>
      <PageHero
        image={photos.console}
        crumb="Tarifs & devis"
        label="Tarifs & devis"
        title={
          <>
            Un prix juste,
            <br />
            <span className="g">annoncé</span> <span className="o">avant</span>
          </>
        }
        sub="Les tarifs sont établis au cas par cas. Chaque véhicule et chaque panne étant différents, je préfère vous proposer un devis gratuit et précis plutôt que des tarifs génériques incomplets."
      />

      <section className="sec in-w two">
        <div>
          <span className="lbl">[ Mes engagements ]</span>
          <h2 className="H" style={{ marginTop: 20, fontSize: "clamp(30px,3.4vw,50px)" }}>
            Pas de
            <br />
            <span className="g">mauvaise</span>
            <br />
            <span className="o">surprise</span>
          </h2>
        </div>
        <ul className="checks">
          {points.map((p) => (
            <li key={p.strong}>
              <Check />
              <span>
                <b>{p.strong}</b> {p.text}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="steps" aria-labelledby="t-st">
        <div className="in-w">
          <div className="head">
            <div>
              <span className="lbl">[ Comment ça marche ? ]</span>
              <h2 className="H" id="t-st" style={{ marginTop: 20 }}>
                4 étapes,
                <br />
                <span className="g">zéro déplacement</span>
              </h2>
            </div>
          </div>
          <Steps />
        </div>
      </section>

      <CtaBand title="N'hésitez pas : le devis est gratuit" />
    </>
  );
}
