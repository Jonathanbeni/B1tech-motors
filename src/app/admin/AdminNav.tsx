import Link from "next/link";
import { signOut } from "./actions";

/** Barre du back-office : titre, onglets, déconnexion */
export default function AdminNav({ current, title }: { current: "devis" | "messages" | "agenda" | "clients"; title: string }) {
  return (
    <div className="adm-top">
      <div>
        <span className="lbl">[ Back-office ]</span>
        <h1>{title}</h1>
        <nav className="adm-sections" aria-label="Sections du back-office">
          <Link href="/admin" aria-current={current === "devis" ? "page" : undefined}>
            Demandes de devis
          </Link>
          <Link href="/admin/messages" aria-current={current === "messages" ? "page" : undefined}>
            Messages
          </Link>
          <Link href="/admin/agenda" aria-current={current === "agenda" ? "page" : undefined}>
            Agenda &amp; horaires
          </Link>
          <Link href="/admin/clients" aria-current={current === "clients" ? "page" : undefined}>
            Clients
          </Link>
        </nav>
      </div>
      <form action={signOut}>
        <button className="adm-btn ghosty">Se déconnecter</button>
      </form>
    </div>
  );
}
