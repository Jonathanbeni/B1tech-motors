import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "../Shell";
import { SignupForm } from "../forms";

export const metadata: Metadata = { title: "Créer un compte client" };

export default function Inscription() {
  return (
    <AuthShell
      wide
      label="Espace client"
      title="Créer un compte"
      intro="Gratuit. Vos coordonnées et vos véhicules sont pré-remplis dans vos prochaines demandes de devis et de rendez-vous."
    >
      <SignupForm />
      <p className="cpt-switch">
        Déjà un compte ? <Link href="/compte/connexion">Se connecter</Link>
      </p>
    </AuthShell>
  );
}
