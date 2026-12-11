"use server";

import { Resend } from "resend";
import { z } from "zod";
import { formatDateTime } from "@/lib/booking";
import { getFreeDays } from "@/lib/booking-server";
import { serviceLabel } from "@/lib/quotes";
import { ownerAndVehicle } from "@/lib/session";
import { services, site } from "@/lib/site";
import { createAdminClient, supabaseConfigured } from "@/lib/supabase/server";

export type BookingState = {
  ok: boolean;
  message?: string;
  errors?: Partial<Record<string, string>>;
  values?: Record<string, string>;
  when?: string;
};

const phoneFR = /^(?:\+33\s?|0)[1-9](?:[\s.-]?\d{2}){4}$/;
const opt = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);

const schema = z.object({
  slot: z.iso.datetime({ error: "Choisissez un créneau." }),
  nom: z.string().trim().min(2, "Indiquez votre nom.").max(120),
  telephone: z.string().trim().regex(phoneFR, "Numéro de téléphone français attendu (ex. 06 12 34 56 78)."),
  email: z.preprocess(opt, z.email("Adresse e-mail invalide.").max(200).optional()),
  adresse: z.string().trim().min(4, "Indiquez l'adresse de l'intervention.").max(200),
  ville: z.string().trim().min(2, "Indiquez la ville.").max(120),
  marque: z.string().trim().min(1, "Indiquez la marque.").max(60),
  modele: z.string().trim().min(1, "Indiquez le modèle.").max(60),
  annee: z.preprocess(opt, z.coerce.number().int().min(1950, "Année invalide.").max(2100, "Année invalide.").optional()),
  prestation: z.preprocess(opt, z.enum(services.map((s) => s.slug) as [string, ...string[]]).optional()),
  description: z.string().trim().min(10, "Décrivez votre besoin en quelques mots.").max(3000),
  consent: z.literal("on", { error: "Merci d'accepter pour que je puisse vous recontacter." }),
});

const FIELDS = ["slot", "nom", "telephone", "email", "adresse", "ville", "marque", "modele", "annee", "prestation", "description", "vehicle_id"];
const TAKEN = "Ce créneau vient d'être réservé par quelqu'un d'autre. Merci d'en choisir un autre.";

/** Enregistre une demande de rendez-vous (à confirmer par Christophe) */
export async function bookAppointment(_prev: BookingState, formData: FormData): Promise<BookingState> {
  const values = Object.fromEntries(FIELDS.map((k) => [k, String(formData.get(k) ?? "")]));
  if (String(formData.get("site_web") ?? "") !== "") return { ok: true, message: "Merci." };

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0] ?? "form")] ??= i.message;
    return { ok: false, errors, values, message: "Merci de corriger les champs indiqués." };
  }
  if (!supabaseConfigured) {
    return { ok: false, values, message: `La réservation en ligne n'est pas encore activée. Appelez le ${site.phone}.` };
  }

  // Le créneau est-il toujours libre ? (recalculé côté serveur : on ne fait pas confiance au navigateur)
  const { days, error: loadError } = await getFreeDays();
  if (loadError) {
    console.error("Créneaux illisibles :", loadError);
    return { ok: false, values, message: `Un problème technique empêche la réservation. Appelez le ${site.phone}.` };
  }
  const slot = days.flatMap((d) => d.slots).find((s) => s.start === new Date(parsed.data.slot).toISOString());
  if (!slot) return { ok: false, values: { ...values, slot: "" }, errors: { slot: TAKEN }, message: TAKEN };

  const { slot: _s, consent: _c, ...data } = parsed.data;
  void _s;
  void _c;
  // Client connecté : le rendez-vous est rattaché à son compte (et à son véhicule s'il l'a choisi)
  const { client_id, vehicle_id } = await ownerAndVehicle(String(formData.get("vehicle_id") ?? "") || undefined);
  const { error } = await createAdminClient()
    .from("appointments")
    .insert({ ...data, debut: slot.start, fin: slot.end, ...(client_id && { client_id }), ...(vehicle_id && { vehicle_id }) });

  if (error) {
    // 23505 = créneau pris entre-temps (index unique de la base)
    if (error.code === "23505") return { ok: false, values: { ...values, slot: "" }, errors: { slot: TAKEN }, message: TAKEN };
    console.error("Réservation impossible :", error.message);
    return { ok: false, values, message: `Un problème technique empêche la réservation. Appelez le ${site.phone}.` };
  }

  const when = formatDateTime(slot.start);
  await notify({ ...data, when });
  return {
    ok: true,
    when,
    message: `Votre demande de rendez-vous pour le ${when} est enregistrée. Christophe vous contacte pour la confirmer.`,
  };
}

/** E-mails (facultatifs, seulement si Resend est configuré) */
async function notify(d: {
  nom: string;
  telephone: string;
  email?: string;
  adresse: string;
  ville: string;
  marque: string;
  modele: string;
  annee?: number;
  prestation?: string;
  description: string;
  when: string;
}) {
  if (!process.env.RESEND_API_KEY) return;
  const resend = new Resend(process.env.RESEND_API_KEY);
  const from = process.env.RESEND_FROM ?? "B1 Tech Motors <onboarding@resend.dev>";
  try {
    await resend.emails.send({
      from,
      to: process.env.QUOTE_NOTIFY_TO ?? site.email,
      replyTo: d.email,
      subject: `Nouveau rendez-vous à confirmer — ${d.when}`,
      text: [
        `Créneau : ${d.when}`,
        `Client : ${d.nom} — ${d.telephone}${d.email ? ` — ${d.email}` : ""}`,
        `Adresse : ${d.adresse}, ${d.ville}`,
        `Véhicule : ${d.marque} ${d.modele} ${d.annee ?? ""}`.trim(),
        `Prestation : ${serviceLabel(d.prestation ?? null)}`,
        "",
        d.description,
        "",
        `Confirmer dans l'agenda : ${site.url}/admin/agenda`,
      ].join("\n"),
    });
    // Confirmation au client : seulement avec un domaine vérifié chez Resend (RESEND_FROM),
    // sinon Resend refuse tout destinataire autre que l'adresse du compte.
    if (d.email && process.env.RESEND_FROM) {
      await resend.emails.send({
        from,
        to: d.email,
        replyTo: site.email,
        subject: "Votre demande de rendez-vous — B1 Tech Motors",
        text: [
          `Bonjour ${d.nom},`,
          "",
          `J'ai bien reçu votre demande de rendez-vous pour le ${d.when}, au ${d.adresse}, ${d.ville}.`,
          "Je vous contacte rapidement pour la confirmer.",
          "",
          `Pour toute question : ${site.phone}`,
          "",
          `Christophe Bahati — ${site.name}`,
        ].join("\n"),
      });
    }
  } catch (e) {
    console.error("E-mail de rendez-vous non envoyé :", e);
  }
}
