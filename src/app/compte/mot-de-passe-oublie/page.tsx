import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "../Shell";
import { ForgotForm } from "../forms";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function MotDePasseOublie() {
  return (
    <AuthShell
      label="Espace client"
      title="Mot de passe oublié"
      intro="Indiquez l'e-mail de votre compte : vous recevrez un lien pour choisir un nouveau mot de passe."
    >
      <ForgotForm />
      <p className="cpt-switch">
        <Link href="/compte/connexion">Retour à la connexion</Link>
      </p>
    </AuthShell>
  );
}
