import type { Metadata } from "next";
import Link from "next/link";
import { clientQuoteStatus } from "@/lib/compte";
import { serviceLabel } from "@/lib/quotes";
import { requireClient } from "@/lib/session";
import CompteNav from "../CompteNav";
import { CompteShell } from "../Shell";

export const metadata: Metadata = { title: "Mes devis" };

type Req = {
  id: string;
  created_at: string;
  statut: string;
  marque: string;
  modele: string;
  annee: number | null;
  prestation: string | null;
  description: string;
  date_souhaitee: string | null;
};

const fmt = (iso: string) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" }).format(new Date(iso));
const fmtDay = (d: string) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));

export default function MesDevis() {
  return (
    <CompteShell>
      <QuoteList />
    </CompteShell>
  );
}

async function QuoteList() {
  const { supabase } = await requireClient();
  await supabase.rpc("claim_my_requests");
  const { data, error } = await supabase
    .from("quote_requests")
    .select("id, created_at, statut, marque, modele, annee, prestation, description, date_souhaitee")
    .order("created_at", { ascending: false });
  const reqs = (data ?? []) as Req[];

  return (
    <>
      <CompteNav current="devis" title="Mes devis" />
      <div className="cpt-actions">
        <Link className="adm-btn" href="/devis">
          Nouvelle demande de devis
        </Link>
      </div>
      {error && <p className="ok bad">Erreur de chargement : {error.message}</p>}
      {!error && reqs.length === 0 && <p className="adm-empty">Vous n&apos;avez encore fait aucune demande de devis.</p>}

      <ul className="adm-list">
        {reqs.map((r) => (
          <li key={r.id} className={`q st-${r.statut}`}>
            <details>
              <summary>
                <span className={`pill st-${r.statut}`}>{clientQuoteStatus[r.statut] ?? r.statut}</span>
                <span className="who">
                  <b>
                    {r.marque} {r.modele}
                    {r.annee ? ` (${r.annee})` : ""}
                  </b>
                  <span>{serviceLabel(r.prestation)}</span>
                </span>
                <span className="when">Envoyée le {fmt(r.created_at)}</span>
              </summary>
              <div className="q-body">
                <p className="desc">{r.description}</p>
                {r.date_souhaitee && <p className="note">Date souhaitée : {fmtDay(r.date_souhaitee)}</p>}
              </div>
            </details>
          </li>
        ))}
      </ul>
      <p className="note cpt-foot">
        Le devis détaillé (pièces, main-d&apos;œuvre, prix) vous est remis par Christophe. Il apparaîtra ici dans une prochaine version.
      </p>
    </>
  );
}
