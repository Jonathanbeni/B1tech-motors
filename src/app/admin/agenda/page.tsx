import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getAdmin } from "@/lib/auth";
import { addDays, formatDay, parisDate, TZ } from "@/lib/booking";
import { serviceLabel } from "@/lib/quotes";
import { supabaseConfigured } from "@/lib/supabase/server";
import AdminNav from "../AdminNav";
import { addBlockedDay, removeBlockedDay, saveRules, signOut, updateAppointment } from "../actions";

export const metadata: Metadata = { title: "Back-office — agenda", robots: { index: false } };

type Appt = {
  id: string;
  debut: string;
  fin: string;
  nom: string;
  telephone: string;
  email: string | null;
  adresse: string;
  ville: string;
  marque: string;
  modele: string;
  annee: number | null;
  prestation: string | null;
  description: string;
  statut: string;
  note_interne: string | null;
};
type Rule = { weekday: number; active: boolean; start_time: string; end_time: string };

const STATUS = [
  { value: "demande", label: "À confirmer" },
  { value: "confirme", label: "Confirmé" },
  { value: "termine", label: "Terminé" },
  { value: "annule", label: "Annulé" },
];
const WEEKDAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const hm = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(new Date(iso));

export default function AgendaPage({ searchParams }: PageProps<"/admin/agenda">) {
  return (
    <section className="adm">
      <div className="in-w">
        {!supabaseConfigured ? (
          <div className="adm-card">
            <h1>Agenda</h1>
            <p>Supabase n&apos;est pas encore configuré (voir README).</p>
          </div>
        ) : (
          <Suspense fallback={<p className="note">Chargement de l&apos;agenda…</p>}>
            <Agenda searchParams={searchParams} />
          </Suspense>
        )}
      </div>
    </section>
  );
}

async function Agenda({ searchParams }: { searchParams: PageProps<"/admin/agenda">["searchParams"] }) {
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
  const sp = await searchParams;
  const past = sp.vue === "passes";
  const today = parisDate(new Date());

  const apptQuery = admin.supabase.from("appointments").select("*");
  const [appts, rules, blocked] = await Promise.all([
    past
      ? apptQuery.lt("debut", `${today}T00:00:00Z`).gte("debut", `${addDays(today, -90)}T00:00:00Z`).order("debut", { ascending: false })
      : apptQuery.gte("fin", `${addDays(today, -1)}T00:00:00Z`).order("debut", { ascending: true }),
    admin.supabase.from("availability_rules").select("*").order("weekday"),
    admin.supabase.from("blocked_days").select("*").gte("day", today).order("day"),
  ]);

  const list = (appts.data ?? []) as Appt[];
  const byDay = new Map<string, Appt[]>();
  for (const a of list) {
    const d = parisDate(new Date(a.debut));
    byDay.set(d, [...(byDay.get(d) ?? []), a]);
  }
  const toConfirm = list.filter((a) => a.statut === "demande").length;
  const ruleRows = [1, 2, 3, 4, 5, 6, 7].map(
    (w) => ((rules.data ?? []) as Rule[]).find((r) => r.weekday === w) ?? { weekday: w, active: false, start_time: "09:30", end_time: "17:30" },
  );

  return (
    <>
      <AdminNav current="agenda" title="Agenda" />

      <nav className="adm-tabs" aria-label="Période">
        <Link href="/admin/agenda" aria-current={!past ? "page" : undefined}>
          À venir {!past && <b>{list.length}</b>}
        </Link>
        <Link href="/admin/agenda?vue=passes" aria-current={past ? "page" : undefined}>
          Passés (90 jours)
        </Link>
        {!past && toConfirm > 0 && <span className="adm-alert">{toConfirm} à confirmer</span>}
      </nav>

      {appts.error && <p className="ok" style={{ borderColor: "#B3261E" }}>Erreur : {appts.error.message}</p>}
      {!appts.error && list.length === 0 && <p className="adm-empty">Aucun rendez-vous {past ? "passé" : "à venir"}.</p>}

      {[...byDay.entries()].map(([day, items]) => (
        <div key={day} className="ag-day">
          <h2 className={day === today ? "today" : undefined}>
            {formatDay(day)}
            {day === today && <span>Aujourd&apos;hui</span>}
          </h2>
          <ul className="adm-list">
            {items.map((a) => (
              <li key={a.id} className={`q ag-${a.statut}`}>
                <details>
                  <summary>
                    <span className="ag-time">
                      {hm(a.debut)}
                      <small>→ {hm(a.fin)}</small>
                    </span>
                    <span className="who">
                      <b>{a.nom}</b>
                      <span>
                        {a.ville} · {a.marque} {a.modele} · {serviceLabel(a.prestation)}
                      </span>
                    </span>
                    <span className={`pill ag-${a.statut}`}>{STATUS.find((s) => s.value === a.statut)?.label}</span>
                  </summary>
                  <div className="q-body">
                    <dl>
                      <div>
                        <dt>Téléphone</dt>
                        <dd>
                          <a href={`tel:${a.telephone.replace(/[\s.-]/g, "")}`}>{a.telephone}</a>
                        </dd>
                      </div>
                      <div>
                        <dt>E-mail</dt>
                        <dd>{a.email ? <a href={`mailto:${a.email}`}>{a.email}</a> : "—"}</dd>
                      </div>
                      <div>
                        <dt>Adresse</dt>
                        <dd>
                          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${a.adresse}, ${a.ville}`)}`} target="_blank" rel="noopener noreferrer">
                            {a.adresse}, {a.ville}
                          </a>
                        </dd>
                      </div>
                      <div>
                        <dt>Véhicule</dt>
                        <dd>
                          {a.marque} {a.modele} {a.annee ?? ""}
                        </dd>
                      </div>
                    </dl>
                    <p className="desc">{a.description}</p>
                    <form action={updateAppointment} className="q-form">
                      <input type="hidden" name="id" value={a.id} />
                      <label>
                        Statut
                        <select name="statut" defaultValue={a.statut}>
                          {STATUS.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="grow">
                        Note interne
                        <input name="note_interne" defaultValue={a.note_interne ?? ""} placeholder="Ex. : confirmé par téléphone, prévoir plaquettes" />
                      </label>
                      <button className="adm-btn">Enregistrer</button>
                    </form>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {/* ---------- Réglages ---------- */}
      <div className="ag-settings" id="horaires">
        <form action={saveRules} className="adm-panel">
          <h2>Horaires de réservation en ligne</h2>
          <p className="note">Les clients peuvent réserver des créneaux de 2 h dans ces plages. Décochez un jour pour le fermer à la réservation en ligne.</p>
          <table className="ag-rules">
            <tbody>
              {ruleRows.map((r) => (
                <tr key={r.weekday}>
                  <th scope="row">
                    <label>
                      <input type="checkbox" name={`active_${r.weekday}`} defaultChecked={r.active} /> {WEEKDAYS[r.weekday - 1]}
                    </label>
                  </th>
                  <td>
                    <input type="time" name={`start_${r.weekday}`} defaultValue={r.start_time.slice(0, 5)} aria-label={`${WEEKDAYS[r.weekday - 1]} : début`} />
                  </td>
                  <td aria-hidden="true">→</td>
                  <td>
                    <input type="time" name={`end_${r.weekday}`} defaultValue={r.end_time.slice(0, 5)} aria-label={`${WEEKDAYS[r.weekday - 1]} : fin`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className="adm-btn">Enregistrer les horaires</button>
        </form>

        <div className="adm-panel">
          <h2>Jours fermés</h2>
          <p className="note">Congés, formation… Aucun créneau ne sera proposé ces jours-là.</p>
          <form action={addBlockedDay} className="q-form">
            <label>
              Date
              <input type="date" name="day" min={today} required />
            </label>
            <label className="grow">
              Motif (facultatif)
              <input name="reason" placeholder="Ex. : congés" />
            </label>
            <button className="adm-btn">Ajouter</button>
          </form>
          <ul className="ag-blocked">
            {((blocked.data ?? []) as { day: string; reason: string | null }[]).map((b) => (
              <li key={b.day}>
                <span>
                  <b>{formatDay(b.day)}</b> {b.reason && <em>— {b.reason}</em>}
                </span>
                <form action={removeBlockedDay}>
                  <input type="hidden" name="day" value={b.day} />
                  <button className="adm-btn ghosty">Retirer</button>
                </form>
              </li>
            ))}
            {(blocked.data ?? []).length === 0 && <li className="note">Aucun jour fermé à venir.</li>}
          </ul>
        </div>
      </div>
    </>
  );
}
