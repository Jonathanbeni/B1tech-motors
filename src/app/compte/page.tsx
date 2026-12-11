import type { Metadata } from "next";
import Link from "next/link";
import { formatDateTime } from "@/lib/booking";
import { clientAppointmentStatus, clientQuoteStatus, type Profile } from "@/lib/compte";
import { serviceLabel } from "@/lib/quotes";
import { PROFILE_COLUMNS, requireClient } from "@/lib/session";
import { site } from "@/lib/site";
import CompteNav from "./CompteNav";
import { CompteShell } from "./Shell";

export const metadata: Metadata = { title: "Mon espace client" };

export default function Compte({ searchParams }: PageProps<"/compte">) {
  return (
    <CompteShell loading="Chargement de votre espace…">
      <Dashboard searchParams={searchParams} />
    </CompteShell>
  );
}

type Appt = { id: string; debut: string; statut: string; adresse: string; ville: string; marque: string; modele: string };
type Req = { id: string; created_at: string; statut: string; marque: string; modele: string; prestation: string | null };

async function Dashboard({ searchParams }: { searchParams: PageProps<"/compte">["searchParams"] }) {
  const { supabase, user } = await requireClient();
  // Rattache les demandes faites avant la création du compte (même e-mail confirmé)
  await supabase.rpc("claim_my_requests");

  const now = new Date().toISOString();
  const [profileRes, apptRes, reqRes, vehRes, sp] = await Promise.all([
    supabase.from("profiles").select(PROFILE_COLUMNS).eq("id", user.id).maybeSingle(),
    supabase
      .from("appointments")
      .select("id, debut, statut, adresse, ville, marque, modele")
      .gte("fin", now)
      .in("statut", ["demande", "confirme"])
      .order("debut")
      .limit(3),
    supabase.from("quote_requests").select("id, created_at, statut, marque, modele, prestation").order("created_at", { ascending: false }).limit(3),
    supabase.from("vehicles").select("id", { count: "exact", head: true }),
    searchParams,
  ]);
  const profile = profileRes.data as Profile | null;
  const appts = (apptRes.data ?? []) as Appt[];
  const reqs = (reqRes.data ?? []) as Req[];
  const vehicleCount = vehRes.count ?? 0;
  const incomplete = !profile?.telephone || !profile?.adresse;

  return (
    <>
      <CompteNav current="accueil" title={profile?.prenom ? `Bonjour ${profile.prenom}` : "Mon espace"} />

      {sp.mdp === "ok" && (
        <p className="ok" role="status">
          Votre nouveau mot de passe est enregistré.
        </p>
      )}
      {incomplete && (
        <p className="warn">
          Complétez <Link href="/compte/profil">vos informations</Link> (téléphone, adresse) : elles seront reprises
          automatiquement dans vos demandes.
        </p>
      )}

      <div className="cpt-actions">
        <Link className="adm-btn" href="/devis">
          Demander un devis
        </Link>
        <Link className="adm-btn ghosty" href="/rendez-vous">
          Prendre rendez-vous
        </Link>
        <a className="adm-btn ghosty" href={site.phoneHref}>
          Appeler {site.phone}
        </a>
      </div>

      <div className="cpt-grid">
        <section className="adm-panel" aria-labelledby="t-rdv">
          <h2 id="t-rdv">Prochains rendez-vous</h2>
          {appts.length === 0 ? (
            <p className="note">Aucun rendez-vous prévu.</p>
          ) : (
            <ul className="cpt-mini">
              {appts.map((a) => (
                <li key={a.id}>
                  <b>{formatDateTime(a.debut)}</b>
                  <span>
                    {a.marque} {a.modele} · {a.adresse}, {a.ville}
                  </span>
                  <span className={`pill ag-${a.statut}`}>{clientAppointmentStatus[a.statut]}</span>
                </li>
              ))}
            </ul>
          )}
          <Link className="go-more" href="/compte/rendez-vous">
            Tous mes rendez-vous →
          </Link>
        </section>

        <section className="adm-panel" aria-labelledby="t-devis">
          <h2 id="t-devis">Dernières demandes de devis</h2>
          {reqs.length === 0 ? (
            <p className="note">Aucune demande pour le moment.</p>
          ) : (
            <ul className="cpt-mini">
              {reqs.map((r) => (
                <li key={r.id}>
                  <b>
                    {r.marque} {r.modele}
                  </b>
                  <span>{serviceLabel(r.prestation)}</span>
                  <span className={`pill st-${r.statut}`}>{clientQuoteStatus[r.statut]}</span>
                </li>
              ))}
            </ul>
          )}
          <Link className="go-more" href="/compte/devis">
            Toutes mes demandes →
          </Link>
        </section>

        <section className="adm-panel" aria-labelledby="t-veh">
          <h2 id="t-veh">Mes véhicules</h2>
          <p className="note">
            {vehicleCount === 0
              ? "Ajoutez votre véhicule : vous n'aurez plus à le décrire à chaque demande."
              : `${vehicleCount} véhicule${vehicleCount > 1 ? "s" : ""} enregistré${vehicleCount > 1 ? "s" : ""}.`}
          </p>
          <Link className="go-more" href="/compte/vehicules">
            {vehicleCount === 0 ? "Ajouter un véhicule →" : "Gérer mes véhicules →"}
          </Link>
        </section>
      </div>
    </>
  );
}
