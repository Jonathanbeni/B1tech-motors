import type { Metadata } from "next";
import { LegalPage, Todo } from "@/components/Legal";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Conditions générales de vente et de réparation", robots: { index: false } };

export default function Cgv() {
  return (
    <LegalPage title="Conditions générales" crumb="Conditions générales">
      <h2>Devis</h2>
      <p>
        Toute intervention fait l&apos;objet d&apos;un devis gratuit préalable. Les travaux ne commencent qu&apos;après
        accord du client. Durée de validité du devis : <Todo>durée</Todo>.
      </p>
      <h2>Pièces</h2>
      <p>
        Le client peut fournir ses pièces ou en confier l&apos;achat à {site.name}.{" "}
        <Todo>conditions de garantie sur les pièces fournies par le client</Todo>
      </p>
      <h2>Intervention</h2>
      <p>
        Le client prévoit un emplacement accessible et sûr pour le véhicule et le véhicule atelier.{" "}
        <Todo>conditions d&apos;annulation ou de report d&apos;un rendez-vous</Todo>
      </p>
      <h2>Paiement</h2>
      <p>
        Règlement en {site.payment.join(", ")}. <Todo>moment du paiement, acompte éventuel, pénalités de retard</Todo>
      </p>
      <h2>Garantie et réclamations</h2>
      <p>
        <Todo>garantie sur la main-d&apos;œuvre, procédure de réclamation, médiateur de la consommation</Todo>
      </p>
    </LegalPage>
  );
}
