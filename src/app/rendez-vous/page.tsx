import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageHero } from "@/components/Sections";
import { getFreeDays } from "@/lib/booking-server";
import { getPrefill } from "@/lib/session";
import { photos } from "@/lib/photos";
import { site } from "@/lib/site";
import { supabaseConfigured } from "@/lib/supabase/server";
import BookingForm from "./BookingForm";

export const metadata: Metadata = {
  title: "Prendre rendez-vous",
  description: `Réservez en ligne un créneau d'intervention à domicile avec B1 Tech Motors, mécanicien à ${site.city}.`,
};

export default function RendezVous() {
  return (
    <>
      <PageHero
        image={photos.console}
        crumb="Rendez-vous"
        label="Rendez-vous en ligne"
        title={
          <>
            Choisissez
            <br />
            <span className="g">votre créneau</span>
          </>
        }
        sub="Je viens chez vous ou sur votre lieu de travail. Choisissez un jour et une heure : je vous recontacte pour confirmer."
      />
      <section className="sec light">
        <div className="in-w form-grid">
          <Suspense fallback={<p className="note">Chargement des créneaux disponibles…</p>}>
            <Slots />
          </Suspense>
          <aside className="aside-card" aria-label="Informations pratiques">
            <h2>Bon à savoir</h2>
            <dl>
              <div>
                <dt>Durée</dt>
                <dd>Créneaux de 2 heures, adaptés à la plupart des interventions courantes.</dd>
              </div>
              <div>
                <dt>Secteur</dt>
                <dd>
                  {site.city} et {site.radiusKm} km autour — {site.departments.join(", ")}.
                </dd>
              </div>
              <div>
                <dt>Samedi ou urgence</dt>
                <dd>
                  Sur rendez-vous par téléphone : <a href={site.phoneHref}>{site.phone}</a>
                </dd>
              </div>
              <div>
                <dt>Prix</dt>
                <dd>Devis gratuit avant toute intervention.</dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>
    </>
  );
}

async function Slots() {
  if (!supabaseConfigured) {
    return (
      <div className="bk-done">
        <h2>Réservation en ligne bientôt disponible</h2>
        <p>
          En attendant, appelez le <a href={site.phoneHref}>{site.phone}</a> ou écrivez à{" "}
          <a href={`mailto:${site.email}`}>{site.email}</a> pour fixer un rendez-vous.
        </p>
      </div>
    );
  }
  await connection(); // créneaux calculés à chaque visite (jamais mis en cache)
  const [{ days, error }, prefill] = await Promise.all([getFreeDays(), getPrefill()]);
  if (error) {
    console.error("Créneaux illisibles :", error);
    return (
      <div className="bk-done">
        <h2>Agenda momentanément indisponible</h2>
        <p>
          Appelez le <a href={site.phoneHref}>{site.phone}</a> pour prendre rendez-vous.
        </p>
      </div>
    );
  }
  return <BookingForm days={days} prefill={prefill} />;
}
