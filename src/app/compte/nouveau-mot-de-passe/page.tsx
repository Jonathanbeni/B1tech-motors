import type { Metadata } from "next";
import { AuthShell } from "../Shell";
import { NewPasswordForm } from "../forms";

export const metadata: Metadata = { title: "Nouveau mot de passe" };

// Accessible uniquement connecté (le lien reçu par e-mail ouvre la session) : voir src/proxy.ts
export default function NouveauMotDePasse() {
  return (
    <AuthShell label="Espace client" title="Nouveau mot de passe" intro="Choisissez votre nouveau mot de passe.">
      <NewPasswordForm />
    </AuthShell>
  );
}
