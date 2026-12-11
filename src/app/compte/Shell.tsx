import type { ReactNode } from "react";
import { Suspense } from "react";
import { site } from "@/lib/site";
import { supabaseConfigured } from "@/lib/supabase/server";

/**
 * Cadre commun des pages de l'espace client.
 * La lecture de la session se fait dans le <Suspense> (obligatoire avec cacheComponents).
 */
export function CompteShell({ children, loading = "Chargement…" }: { children: ReactNode; loading?: string }) {
  return (
    <section className="adm">
      <div className="in-w">
        {supabaseConfigured ? (
          <Suspense fallback={<p className="note">{loading}</p>}>{children}</Suspense>
        ) : (
          <NotReady />
        )}
      </div>
    </section>
  );
}

/** Cadre des pages connexion / inscription / mot de passe */
export function AuthShell({ label, title, intro, wide, children }: { label: string; title: string; intro?: ReactNode; wide?: boolean; children: ReactNode }) {
  return (
    <section className="adm adm-login">
      <div className={`adm-card${wide ? " wide" : ""}`}>
        <span className="lbl">[ {label} ]</span>
        <h1>{title}</h1>
        {intro && <p className="note cpt-intro">{intro}</p>}
        {supabaseConfigured ? children : <NotReady />}
      </div>
    </section>
  );
}

function NotReady() {
  return (
    <div className="ok bad" role="status">
      L&apos;espace client n&apos;est pas encore activé. Pour un devis ou un rendez-vous, appelez le{" "}
      <a href={site.phoneHref}>{site.phone}</a>.
    </div>
  );
}
