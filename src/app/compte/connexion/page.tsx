import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { safeNext } from "@/lib/compte";
import { AuthShell } from "../Shell";
import { LoginForm } from "../forms";

export const metadata: Metadata = { title: "Connexion — espace client" };

export default function Connexion({ searchParams }: PageProps<"/compte/connexion">) {
  return (
    <AuthShell
      label="Espace client"
      title="Connexion"
      intro="Retrouvez vos véhicules, vos devis, vos rendez-vous et vos factures."
    >
      <Suspense fallback={<LoginForm />}>
        <LoginWithParams searchParams={searchParams} />
      </Suspense>
      <p className="cpt-switch">
        Pas encore de compte ? <Link href="/compte/inscription">Créer un compte</Link>
      </p>
    </AuthShell>
  );
}

async function LoginWithParams({ searchParams }: { searchParams: PageProps<"/compte/connexion">["searchParams"] }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? safeNext(sp.next) : undefined;
  const notice = sp.erreur === "lien" ? "Ce lien n'est plus valable (déjà utilisé ou expiré). Connectez-vous, ou demandez un nouveau lien." : undefined;
  return <LoginForm next={next} notice={notice} />;
}
