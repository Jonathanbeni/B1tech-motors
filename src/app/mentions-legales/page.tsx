import type { Metadata } from "next";
import { LegalPage, Todo } from "@/components/Legal";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Mentions légales", robots: { index: false } };

export default function MentionsLegales() {
  return (
    <LegalPage title="Mentions légales" crumb="Mentions légales">
      <h2>Éditeur du site</h2>
      <p>
        {site.name} — {site.owner}
        <br />
        Statut : <Todo>forme juridique (ex. entrepreneur individuel / micro-entreprise)</Todo>
        <br />
        SIRET : <Todo>numéro SIRET</Todo>
        <br />
        Adresse : <Todo>adresse professionnelle</Todo>
        <br />
        Téléphone : {site.phone} — E-mail : {site.email}
        <br />
        TVA : <Todo>numéro de TVA intracommunautaire ou « TVA non applicable, art. 293 B du CGI »</Todo>
        <br />
        Directeur de la publication : {site.owner}
      </p>
      <h2>Hébergement</h2>
      <p>
        <Todo>nom, adresse et téléphone de l&apos;hébergeur (ex. Vercel Inc.)</Todo>
      </p>
      <h2>Assurance professionnelle</h2>
      <p>
        <Todo>assureur et zone de couverture, si une assurance obligatoire s&apos;applique</Todo>
      </p>
      <h2>Propriété intellectuelle</h2>
      <p>
        Les textes, illustrations et logos de ce site sont la propriété de {site.name}, sauf mention contraire.
        Toute reproduction sans autorisation est interdite.
      </p>
    </LegalPage>
  );
}
