import type { Metadata } from "next";
import Link from "next/link";
import type { Profile } from "@/lib/compte";
import { PROFILE_COLUMNS, requireClient } from "@/lib/session";
import CompteNav from "../CompteNav";
import { ProfileForm } from "../forms";
import { CompteShell } from "../Shell";

export const metadata: Metadata = { title: "Mes informations" };

export default function Profil() {
  return (
    <CompteShell>
      <ProfileContent />
    </CompteShell>
  );
}

async function ProfileContent() {
  const { supabase, user } = await requireClient();
  const { data } = await supabase.from("profiles").select(PROFILE_COLUMNS).eq("id", user.id).maybeSingle();
  const profile: Profile = (data as Profile | null) ?? {
    prenom: null,
    nom: null,
    telephone: null,
    email: user.email ?? null,
    adresse: null,
    code_postal: null,
    ville: null,
  };
  return (
    <>
      <CompteNav current="profil" title="Mes informations" />
      <div className="cpt-cols">
        <div className="adm-panel">
          <ProfileForm profile={{ ...profile, email: profile.email ?? user.email ?? null }} />
        </div>
        <aside className="adm-panel">
          <h2>Mot de passe</h2>
          <p className="note">Vous pouvez en choisir un nouveau à tout moment.</p>
          <Link className="adm-btn ghosty" href="/compte/nouveau-mot-de-passe">
            Changer mon mot de passe
          </Link>
          <h2 className="cpt-h2-gap">Vos données</h2>
          <p className="note">
            Elles servent uniquement à préparer vos devis, rendez-vous et factures. Voir la{" "}
            <Link href="/confidentialite">politique de confidentialité</Link>.
          </p>
        </aside>
      </div>
    </>
  );
}
