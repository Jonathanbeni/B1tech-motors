import Link from "next/link";
import { signOutClient } from "./actions";

const SECTIONS = [
  { href: "/compte", label: "Tableau de bord", key: "accueil" },
  { href: "/compte/vehicules", label: "Mes véhicules", key: "vehicules" },
  { href: "/compte/devis", label: "Mes devis", key: "devis" },
  { href: "/compte/rendez-vous", label: "Mes rendez-vous", key: "rendez-vous" },
  { href: "/compte/factures", label: "Mes factures", key: "factures" },
  { href: "/compte/profil", label: "Mes informations", key: "profil" },
] as const;

export type CompteSection = (typeof SECTIONS)[number]["key"];

/** Barre de l'espace client : titre, onglets, déconnexion (même présentation que le back-office) */
export default function CompteNav({ current, title }: { current: CompteSection; title: string }) {
  return (
    <div className="adm-top">
      <div>
        <span className="lbl">[ Espace client ]</span>
        <h1>{title}</h1>
        <nav className="adm-sections" aria-label="Sections de l'espace client">
          {SECTIONS.map((s) => (
            <Link key={s.key} href={s.href} aria-current={current === s.key ? "page" : undefined}>
              {s.label}
            </Link>
          ))}
        </nav>
      </div>
      <form action={signOutClient}>
        <button className="adm-btn ghosty">Se déconnecter</button>
      </form>
    </div>
  );
}
