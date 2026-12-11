import type { Metadata } from "next";
import { Suspense } from "react";
import { getAdmin } from "@/lib/auth";
import { vehicleLabel, type Vehicle } from "@/lib/compte";
import { supabaseConfigured } from "@/lib/supabase/server";
import AdminNav from "../AdminNav";
import { signOut } from "../actions";

export const metadata: Metadata = { title: "Back-office — clients", robots: { index: false } };

type Client = {
  id: string;
  created_at: string;
  prenom: string | null;
  nom: string | null;
  telephone: string | null;
  email: string | null;
  adresse: string | null;
  code_postal: string | null;
  ville: string | null;
  vehicles: Vehicle[];
  quote_requests: { count: number }[];
  appointments: { count: number }[];
};

const fmt = (iso: string) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "Europe/Paris" }).format(new Date(iso));

export default function ClientsPage() {
  return (
    <section className="adm">
      <div className="in-w">
        {!supabaseConfigured ? (
          <div className="adm-card">
            <h1>Back-office</h1>
            <p>Supabase n&apos;est pas encore configuré.</p>
          </div>
        ) : (
          <Suspense fallback={<p className="note">Chargement des clients…</p>}>
            <Clients />
          </Suspense>
        )}
      </div>
    </section>
  );
}

async function Clients() {
  const admin = await getAdmin();
  if (!admin) {
    return (
      <div className="adm-card">
        <h1>Accès refusé</h1>
        <form action={signOut}>
          <button className="adm-btn">Se déconnecter</button>
        </form>
      </div>
    );
  }

  // Les « !nom_du_lien » indiquent à Supabase quel lien suivre (noms définis dans comptes-clients.sql)
  const { data, error } = await admin.supabase
    .from("profiles")
    .select(
      "id, created_at, prenom, nom, telephone, email, adresse, code_postal, ville, vehicles!vehicles_client_id_fkey(id, marque, modele, annee, immatriculation, motorisation, kilometrage), quote_requests!quote_requests_client_profile_fkey(count), appointments!appointments_client_profile_fkey(count)",
    )
    .eq("role", "client")
    .order("created_at", { ascending: false })
    .limit(500);
  const clients = (data ?? []) as unknown as Client[];

  return (
    <>
      <AdminNav current="clients" title="Clients" />
      {error && <p className="ok bad">Erreur de chargement : {error.message}</p>}
      {!error && clients.length === 0 && <p className="adm-empty">Aucun compte client pour le moment.</p>}

      <ul className="adm-list">
        {clients.map((c) => {
          const name = [c.prenom, c.nom].filter(Boolean).join(" ") || c.email || "Sans nom";
          return (
            <li key={c.id} className="q">
              <details>
                <summary>
                  <span className="pill">{c.vehicles.length} véh.</span>
                  <span className="who">
                    <b>{name}</b>
                    <span>
                      {c.ville || "Ville non renseignée"} · {c.quote_requests[0]?.count ?? 0} devis · {c.appointments[0]?.count ?? 0} RDV
                    </span>
                  </span>
                  <span className="when">Inscrit le {fmt(c.created_at)}</span>
                </summary>
                <div className="q-body">
                  <dl>
                    <div>
                      <dt>Téléphone</dt>
                      <dd>{c.telephone ? <a href={`tel:${c.telephone.replace(/[\s.-]/g, "")}`}>{c.telephone}</a> : "—"}</dd>
                    </div>
                    <div>
                      <dt>E-mail</dt>
                      <dd>{c.email ? <a href={`mailto:${c.email}`}>{c.email}</a> : "—"}</dd>
                    </div>
                    <div>
                      <dt>Adresse</dt>
                      <dd>{[c.adresse, [c.code_postal, c.ville].filter(Boolean).join(" ")].filter(Boolean).join(", ") || "—"}</dd>
                    </div>
                    <div>
                      <dt>Véhicules</dt>
                      <dd>
                        {c.vehicles.length
                          ? c.vehicles.map((v) => (
                              <span key={v.id} style={{ display: "block" }}>
                                {vehicleLabel(v)}
                              </span>
                            ))
                          : "—"}
                      </dd>
                    </div>
                  </dl>
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </>
  );
}
