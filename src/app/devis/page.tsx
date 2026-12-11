import type { Metadata } from "next";
import { Suspense } from "react";
import QuoteForm from "@/components/QuoteForm";
import { photos } from "@/lib/photos";
import { PageHero } from "@/components/Sections";
import { getPrefill } from "@/lib/session";
import { site } from "@/lib/site";
import { supabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Demande de devis gratuit",
  description: "Demandez un devis gratuit et sans engagement à B1 Tech Motors, mécanicien automobile à domicile.",
};

export default function Devis() {
  return (
    <>
      <PageHero
        image={photos.console}
        crumb="Devis"
        label="Devis gratuit"
        title={
          <>
            Décrivez
            <br />
            <span className="g">votre besoin</span>
          </>
        }
        sub="Je vous réponds avec un devis gratuit et sans engagement, directement sur place ou par écrit."
      />
      <section className="sec light">
        <div className="in-w form-grid">
          {supabaseConfigured ? (
            <Suspense fallback={<QuoteForm />}>
              <QuoteFormForUser />
            </Suspense>
          ) : (
            <QuoteForm />
          )}
          <aside className="aside-card" aria-label="Coordonnées">
            <h2>Plus rapide par téléphone</h2>
            <dl>
              <div>
                <dt>Téléphone</dt>
                <dd>
                  <a href={site.phoneHref}>{site.phone}</a>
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
            </dl>
          </aside>
        </div>
      </section>
    </>
  );
}

/** Lit la session (dans le Suspense) pour pré-remplir le formulaire d'un client connecté */
async function QuoteFormForUser() {
  return <QuoteForm prefill={await getPrefill()} />;
}
