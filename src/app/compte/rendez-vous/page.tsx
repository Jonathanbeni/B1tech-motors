import type { Metadata } from "next";
import Link from "next/link";
import { formatDateTime } from "@/lib/booking";
import { clientAppointmentStatus } from "@/lib/compte";
import { serviceLabel } from "@/lib/quotes";
import { requireClient } from "@/lib/session";
import { site } from "@/lib/site";
import CompteNav from "../CompteNav";
import { CompteShell } from "../Shell";

export const metadata: Metadata = { title: "Mes rendez-vous" };

type Appt = {
  id: string;
  debut: string;
  fin: string;
  statut: string;
  adresse: string;
  ville: string;
  marque: string;
  modele: string;
  prestation: string | null;
  description: string;
};

const hm = (iso: string) => new Intl.DateTimeFormat("fr-FR", { timeStyle: "short", timeZone: "Europe/Paris" }).format(new Date(iso));

export default function MesRendezVous() {
  return (
    <CompteShell>
      <AppointmentList />
    </CompteShell>
  );
}

async function AppointmentList() {
  const { supabase } = await requireClient();
  await supabase.rpc("claim_my_requests");
  const { data, error } = await supabase
    .from("appointments")
    .select("id, debut, fin, statut, adresse, ville, marque, modele, prestation, description")
    .order("debut", { ascending: false });
  const all = (data ?? []) as Appt[];
  const now = new Date().getTime();
  const upcoming = all.filter((a) => new Date(a.fin).getTime() >= now && a.statut !== "annule" && a.statut !== "termine").reverse();
  const past = all.filter((a) => !upcoming.includes(a));

  const item = (a: Appt) => (
    <li key={a.id} className={`q ag-${a.statut}`}>
      <details>
        <summary>
          <span className={`pill ag-${a.statut}`}>{clientAppointmentStatus[a.statut] ?? a.statut}</span>
          <span className="who">
            <b>
              {formatDateTime(a.debut)} → {hm(a.fin)}
            </b>
            <span>
              {a.marque} {a.modele} · {serviceLabel(a.prestation)}
            </span>
          </span>
          <span className="when">{a.ville}</span>
        </summary>
        <div className="q-body">
          <p className="note">
            Adresse : {a.adresse}, {a.ville}
          </p>
          <p className="desc">{a.description}</p>
        </div>
      </details>
    </li>
  );

  return (
    <>
      <CompteNav current="rendez-vous" title="Mes rendez-vous" />
      <div className="cpt-actions">
        <Link className="adm-btn" href="/rendez-vous">
          Prendre un rendez-vous
        </Link>
      </div>
      {error && <p className="ok bad">Erreur de chargement : {error.message}</p>}

      <h2 className="cpt-h2">À venir</h2>
      {upcoming.length ? <ul className="adm-list">{upcoming.map(item)}</ul> : <p className="adm-empty">Aucun rendez-vous à venir.</p>}
      <p className="note cpt-foot">
        Pour déplacer ou annuler un rendez-vous, appelez le <a href={site.phoneHref}>{site.phone}</a>.
      </p>

      {past.length > 0 && (
        <>
          <h2 className="cpt-h2">Historique</h2>
          <ul className="adm-list">{past.map(item)}</ul>
        </>
      )}
    </>
  );
}
