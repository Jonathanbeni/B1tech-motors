import type { Metadata } from "next";
import { requireClient } from "@/lib/session";
import { site } from "@/lib/site";
import CompteNav from "../CompteNav";
import { CompteShell } from "../Shell";

export const metadata: Metadata = { title: "Mes factures" };

export default function MesFactures() {
  return (
    <CompteShell>
      <Invoices />
    </CompteShell>
  );
}

// Les factures en ligne arrivent avec le paiement (étape 5).
async function Invoices() {
  await requireClient();
  return (
    <>
      <CompteNav current="factures" title="Mes factures" />
      <p className="adm-empty">
        Vos factures seront bientôt téléchargeables ici. En attendant, Christophe vous les remet après chaque intervention.
        Besoin d&apos;un duplicata ? <a href={`mailto:${site.email}`}>{site.email}</a>
      </p>
    </>
  );
}
