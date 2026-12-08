import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getAdmin } from "@/lib/auth";
import { supabaseConfigured } from "@/lib/supabase/server";
import AdminNav from "../AdminNav";
import { signOut, updateMessage } from "../actions";

export const metadata: Metadata = { title: "Back-office — messages", robots: { index: false } };

type Msg = {
  id: string;
  created_at: string;
  nom: string;
  telephone: string | null;
  email: string | null;
  sujet: string | null;
  message: string;
  lu: boolean;
  archive: boolean;
};

const fmt = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" }).format(new Date(iso));

export default function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  return (
    <section className="adm">
      <div className="in-w">
        {!supabaseConfigured ? (
          <div className="adm-card">
            <h1>Messages</h1>
            <p>Supabase n&apos;est pas encore configuré (voir README). Les messages arrivent par e-mail si Resend est configuré.</p>
          </div>
        ) : (
          <Suspense fallback={<p className="note">Chargement des messages…</p>}>
            <Inbox searchParams={searchParams} />
          </Suspense>
        )}
      </div>
    </section>
  );
}

async function Inbox({ searchParams }: { searchParams: PageProps<"/admin/messages">["searchParams"] }) {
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
  const archived = sp.vue === "archives";
  const { data, error } = await admin.supabase
    .from("contact_messages")
    .select("*")
    .eq("archive", archived)
    .order("created_at", { ascending: false })
    .limit(300);
  const list = (data ?? []) as Msg[];
  const unread = list.filter((m) => !m.lu).length;

  return (
    <>
      <AdminNav current="messages" title="Messages" />
      <nav className="adm-tabs" aria-label="Dossier">
        <Link href="/admin/messages" aria-current={!archived ? "page" : undefined}>
          Boîte de réception {!archived && <b>{list.length}</b>}
        </Link>
        <Link href="/admin/messages?vue=archives" aria-current={archived ? "page" : undefined}>
          Archives
        </Link>
        {!archived && unread > 0 && <span className="adm-alert">{unread} non lu{unread > 1 ? "s" : ""}</span>}
      </nav>

      {error && <p className="ok" style={{ borderColor: "#B3261E" }}>Erreur : {error.message}</p>}
      {!error && list.length === 0 && <p className="adm-empty">Aucun message{archived ? " archivé" : ""}.</p>}

      <ul className="adm-list">
        {list.map((m) => (
          <li key={m.id} className={`q msg${m.lu ? "" : " unread"}`}>
            <details>
              <summary>
                <span className={`pill${m.lu ? "" : " st-nouvelle"}`}>{m.lu ? "Lu" : "Nouveau"}</span>
                <span className="who">
                  <b>{m.nom}</b>
                  <span>{m.sujet || m.message.slice(0, 90) + (m.message.length > 90 ? "…" : "")}</span>
                </span>
                <span className="when">{fmt(m.created_at)}</span>
              </summary>
              <div className="q-body">
                <dl>
                  <div>
                    <dt>Téléphone</dt>
                    <dd>{m.telephone ? <a href={`tel:${m.telephone.replace(/[\s.-]/g, "")}`}>{m.telephone}</a> : "—"}</dd>
                  </div>
                  <div>
                    <dt>E-mail</dt>
                    <dd>
                      {m.email ? (
                        <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.sujet ?? "votre message"} — B1 Tech Motors`)}`}>{m.email}</a>
                      ) : (
                        "—"
                      )}
                    </dd>
                  </div>
                </dl>
                <p className="desc">{m.message}</p>
                <div className="q-form">
                  <form action={updateMessage}>
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="op" value={m.lu ? "non_lu" : "lu"} />
                    <button className="adm-btn ghosty">{m.lu ? "Marquer non lu" : "Marquer comme lu"}</button>
                  </form>
                  <form action={updateMessage}>
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="op" value={archived ? "restaurer" : "archiver"} />
                    <button className="adm-btn">{archived ? "Remettre dans la boîte" : "Archiver"}</button>
                  </form>
                  {m.email && (
                    <a className="adm-btn ghosty" style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }} href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.sujet ?? "votre message"} — B1 Tech Motors`)}`}>
                      Répondre par e-mail
                    </a>
                  )}
                </div>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
