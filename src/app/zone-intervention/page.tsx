import type { Metadata } from "next";
import ZoneMap from "@/components/ZoneMap";
import { CtaBand, PageHero } from "@/components/Sections";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Zone d'intervention — Ain, Rhône, Isère",
  description:
    "Mécanicien à domicile à Bourg-en-Bresse et dans un rayon de 50 km : Ain, Rhône et Isère. Au-delà, sur demande.",
};

export default function Zone() {
  return (
    <>
      <PageHero
        crumb="Zone d'intervention"
        label="Secteur d'intervention"
        title={
          <>
            {site.city}
            <br />
            <span className="g">et {site.radiusKm} km autour</span>
          </>
        }
        sub="J'interviens principalement dans l'Ain, le Rhône et l'Isère. Au-delà de ce secteur, n'hésitez pas à me demander : je peux très bien m'adapter."
      />
      <section className="zone" style={{ borderTop: 0 }}>
        <div className="map" aria-hidden="true">
          <ZoneMap />
        </div>
        <div className="zt" style={{ paddingBottom: "clamp(40px,5vw,80px)" }}>
          <span className="lbl">[ Départements ]</span>
          <ul>
            {site.departments.map((d) => (
              <li key={d}>
                <b>{d}</b>
                <span>{d === "Ain" ? `${site.city} et alentours` : "Sur rendez-vous"}</span>
              </li>
            ))}
            <li>
              <b>Hors secteur</b>
              <span>Contactez-moi, on en parle</span>
            </li>
          </ul>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
