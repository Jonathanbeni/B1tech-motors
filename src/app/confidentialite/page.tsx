import type { Metadata } from "next";
import { LegalPage, Todo } from "@/components/Legal";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Politique de confidentialité", robots: { index: false } };

export default function Confidentialite() {
  return (
    <LegalPage title="Confidentialité" crumb="Confidentialité">
      <h2>Responsable du traitement</h2>
      <p>
        {site.owner}, {site.name} — {site.email}
      </p>
      <h2>Données collectées</h2>
      <p>
        Via le formulaire de devis : nom, téléphone, e-mail, ville d&apos;intervention, informations sur le véhicule et
        description du besoin. Ces données servent uniquement à répondre à votre demande et à réaliser
        l&apos;intervention.
      </p>
      <h2>Durée de conservation</h2>
      <p>
        <Todo>durée (ex. 3 ans après le dernier contact pour un prospect ; durée légale pour les factures)</Todo>
      </p>
      <h2>Destinataires</h2>
      <p>
        Vos données ne sont ni vendues ni cédées. Elles peuvent être traitées par les prestataires techniques du site
        : <Todo>liste (hébergeur, base de données, envoi d&apos;e-mails, paiement)</Todo>
      </p>
      <h2>Vos droits</h2>
      <p>
        Vous pouvez demander l&apos;accès, la rectification ou la suppression de vos données en écrivant à{" "}
        {site.email}. Vous pouvez aussi adresser une réclamation à la CNIL (cnil.fr).
      </p>
      <h2>Cookies</h2>
      <p>
        Ce site n&apos;utilise pas de cookies publicitaires ni de mesure d&apos;audience à ce jour.{" "}
        <Todo>à mettre à jour si un outil de statistiques est ajouté</Todo>
      </p>
    </LegalPage>
  );
}
