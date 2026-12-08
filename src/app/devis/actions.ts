"use server";

import { Resend } from "resend";
import { quoteSchema, serviceLabel, type QuoteFormState } from "@/lib/quotes";
import { site } from "@/lib/site";
import { createAdminClient, supabaseConfigured } from "@/lib/supabase/server";

const FIELDS = ["nom", "telephone", "email", "ville", "marque", "modele", "annee", "prestation", "description", "date_souhaitee"];

/**
 * Enregistre une demande de devis dans Supabase, puis prévient Christophe par e-mail (si Resend est configuré).
 */
export async function submitQuote(_prev: QuoteFormState, formData: FormData): Promise<QuoteFormState> {
  const values = Object.fromEntries(FIELDS.map((k) => [k, String(formData.get(k) ?? "")]));

  // Piège à robots : ce champ est invisible pour les humains
  if (String(formData.get("site_web") ?? "") !== "") {
    return { ok: true, message: "Merci, votre demande a bien été envoyée." };
  }

  const parsed = quoteSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      errors[key] ??= issue.message;
    }
    return { ok: false, errors, values, message: "Merci de corriger les champs indiqués." };
  }

  if (!supabaseConfigured) {
    return {
      ok: false,
      values,
      message: `L'envoi en ligne n'est pas encore activé. Appelez le ${site.phone} ou écrivez à ${site.email}.`,
    };
  }

  const { consent: _consent, ...data } = parsed.data;
  void _consent;
  const { error } = await createAdminClient().from("quote_requests").insert(data);

  if (error) {
    console.error("Enregistrement du devis impossible :", error.message);
    return {
      ok: false,
      values,
      message: `Un problème technique a empêché l'envoi. Appelez le ${site.phone}, ou réessayez dans quelques minutes.`,
    };
  }

  // E-mail à Christophe (facultatif : seulement si RESEND_API_KEY est défini)
  if (process.env.RESEND_API_KEY) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails.send({
        from: process.env.RESEND_FROM ?? "B1 Tech Motors <onboarding@resend.dev>",
        to: process.env.QUOTE_NOTIFY_TO ?? site.email,
        replyTo: data.email,
        subject: `Nouvelle demande de devis — ${data.marque} ${data.modele}`,
        text: [
          `Nom : ${data.nom}`,
          `Téléphone : ${data.telephone}`,
          `E-mail : ${data.email ?? "—"}`,
          `Ville : ${data.ville ?? "—"}`,
          `Véhicule : ${data.marque} ${data.modele} ${data.annee ?? ""}`.trim(),
          `Prestation : ${serviceLabel(data.prestation ?? null)}`,
          `Date souhaitée : ${data.date_souhaitee ?? "—"}`,
          "",
          data.description,
          "",
          `Voir toutes les demandes : ${site.url}/admin`,
        ].join("\n"),
      });
    } catch (e) {
      // La demande est enregistrée : un échec d'e-mail ne doit pas bloquer le visiteur.
      console.error("E-mail de notification non envoyé :", e);
    }
  }

  return {
    ok: true,
    message: "Merci ! Votre demande est bien enregistrée. Christophe vous recontacte pour établir votre devis gratuit.",
  };
}
