import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getAdmin } from "@/lib/auth";
import { serviceLabel, STATUSES, statusLabel } from "@/lib/quotes";
import { supabaseConfigured } from "@/lib/supabase/server";
import { signOut, updateQuote } from "./actions";

export const metadata: Metadata = { title: "Back-office — demandes de devis", robots: { index: false } };

type Quote = {
  id: string;
  created_at: string;
  nom: string;
  telephone: string;
  email: string | null;
  ville: string | null;
  marque: string;
  modele: string;
  annee: number | null;
  prestation: string | null;
  description: string;
  date_souhaitee: string | null;
  statut: string;
  note_interne: string | null;
};

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" }).format(
    new Date(iso),
  );
const fmtDay = (d: string) =>
  new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <section className="adm">
      <div className="in-w">
        {!supabaseConfigured ? (
          <div className="adm-card">
            <h1>Back-office</h1>
            <p>Supabase n&apos;est pas encore configuré. Renseignez les clés dans le fichier .env.local (voir README).</p>
          </div>
        ) : (
          <Suspense fallback={<p className="note">Chargement des demandes…</p>}>
            <Dashboard searchParams={searchParams} />
          </Suspense>
        )}
      </div>
    </section>
  );
}

async function Dashboard({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  const admin = await getAdmin();
  if (!admin) {
    return (
      <div className="adm-card">
        <h1>Accès refusé</h1>
        <p>Ce compte n&apos;a pas les droits d&apos;administration.</p>
        <form action={signOut}>
          <button className="adm-btn">Se déconnecter</button>
        </form>
      </div>
    );
  }

  const sp = await searchParams;
  const filter = typeof sp.statut === "string" && STATUSES.some((s) => s.value === sp.statut) ? sp.statut : null;

  const { data, error } = await admin.supabase
    .from("quote_requests")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(300);
  const all = (data ?? []) as Quote[];
  const quotes = filter ? all.filter((q) => q.statut === filter) : all.filter((q) => q.statut !== "archivee");
  const count = (s: string) => all.filter((q) => q.statut === s).length;

  return (
    <>
      <div className="adm-top">
        <div>
          <span className="lbl">[ Back-office ]</span>
          <h1>Demandes de devis</h1>
        </div>
        <form action={signOut}>
          <button className="adm-btn ghosty">Se déconnecter</button>
        </form>
      </div>

      <nav className="adm-tabs" aria-label="Filtrer par statut">
        <Link href="/admin" aria-current={!filter ? "page" : undefined}>
          À traiter <b>{all.filter((q) => q.statut !== "archivee").length}</b>
        </Link>
        {STATUSES.map((s) => (
          <Link key={s.value} href={`/admin?statut=${s.value}`} aria-current={filter === s.value ? "page" : undefined}>
            {s.label} <b>{count(s.value)}</b>
          </Link>
        ))}
      </nav>

      {error && <p className="ok" style={{ borderColor: "#B3261E" }}>Erreur de chargement : {error.message}</p>}
      {!error && quotes.length === 0 && <p className="adm-empty">Aucune demande dans cette catégorie.</p>}

      <ul className="adm-list">
        {quotes.map((q) => (
          <li key={q.id} className={`q st-${q.statut}`}>
            <details>
              <summary>
                <span className={`pill st-${q.statut}`}>{statusLabel(q.statut)}</span>
                <span className="who">
                  <b>{q.nom}</b>
                  <span>
                    {q.marque} {q.modele}
                    {q.annee ? ` (${q.annee})` : ""} · {serviceLabel(q.prestation)}
                  </span>
                </span>
                <span className="when">{fmtDate(q.created_at)}</span>
              </summary>
              <div className="q-body">
                <dl>
                  <div>
                    <dt>Téléphone</dt>
                    <dd>
                      <a href={`tel:${q.telephone.replace(/[\s.-]/g, "")}`}>{q.telephone}</a>
                    </dd>
                  </div>
                  <div>
                    <dt>E-mail</dt>
                    <dd>{q.email ? <a href={`mailto:${q.email}`}>{q.email}</a> : "—"}</dd>
                  </div>
                  <div>
                    <dt>Ville</dt>
                    <dd>{q.ville || "—"}</dd>
                  </div>
                  <div>
                    <dt>Date souhaitée</dt>
                    <dd>{q.date_souhaitee ? fmtDay(q.date_souhaitee) : "—"}</dd>
                  </div>
                </dl>
                <p className="desc">{q.description}</p>
                <form action={updateQuote} className="q-form">
                  <input type="hidden" name="id" value={q.id} />
                  <label>
                    Statut
                    <select name="statut" defaultValue={q.statut}>
                      {STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="grow">
                    Note interne
                    <input name="note_interne" defaultValue={q.note_interne ?? ""} placeholder="Ex. : rappelé le 12/12, attend pièces" />
                  </label>
                  <button className="adm-btn">Enregistrer</button>
                </form>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
