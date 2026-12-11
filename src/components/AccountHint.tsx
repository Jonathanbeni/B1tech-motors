import Link from "next/link";

/** Petite ligne en tête des formulaires : connecté ou non */
export default function AccountHint({ connected, next }: { connected: boolean; next: string }) {
  return connected ? (
    <p className="note acc-hint">Vos coordonnées sont reprises de votre espace client. Vérifiez-les avant d&apos;envoyer.</p>
  ) : (
    <p className="note acc-hint">
      Vous avez un compte client ? <Link href={`/compte/connexion?next=${encodeURIComponent(next)}`}>Connectez-vous</Link> pour
      pré-remplir le formulaire et retrouver votre demande ensuite.
    </p>
  );
}
