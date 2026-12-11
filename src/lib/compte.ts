import { z } from "zod";

/**
 * Espace client : validation des formulaires et types partagés
 * (utilisables côté navigateur comme côté serveur).
 */

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Partial<Record<string, string>>;
  values?: Record<string, string>;
};

const phoneFR = /^(?:\+33\s?|0)[1-9](?:[\s.-]?\d{2}){4}$/;
const opt = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);
const optText = (max: number) => z.preprocess(opt, z.string().trim().max(max).optional());

export const passwordRule = z
  .string()
  .min(8, "8 caractères minimum.")
  .max(72, "72 caractères maximum.");

export const signUpSchema = z.object({
  prenom: z.string().trim().min(1, "Indiquez votre prénom.").max(80),
  nom: z.string().trim().min(1, "Indiquez votre nom.").max(80),
  telephone: z.string().trim().regex(phoneFR, "Numéro de téléphone français attendu (ex. 06 12 34 56 78)."),
  email: z.email("Adresse e-mail invalide.").max(200),
  password: passwordRule,
  consent: z.literal("on", { error: "Merci d'accepter pour créer votre compte." }),
});

export const profileSchema = z.object({
  prenom: z.string().trim().min(1, "Indiquez votre prénom.").max(80),
  nom: z.string().trim().min(1, "Indiquez votre nom.").max(80),
  telephone: z.string().trim().regex(phoneFR, "Numéro de téléphone français attendu (ex. 06 12 34 56 78)."),
  adresse: optText(200),
  code_postal: z.preprocess(opt, z.string().trim().regex(/^\d{5}$/, "Code postal à 5 chiffres.").optional()),
  ville: optText(120),
});

export const vehicleSchema = z.object({
  id: z.preprocess(opt, z.uuid().optional()),
  marque: z.string().trim().min(1, "Indiquez la marque.").max(60),
  modele: z.string().trim().min(1, "Indiquez le modèle.").max(60),
  annee: z.preprocess(opt, z.coerce.number().int().min(1950, "Année invalide.").max(2100, "Année invalide.").optional()),
  immatriculation: z.preprocess(
    (v) => (typeof v === "string" ? v.trim().toUpperCase() : v),
    z.string().max(12, "Immatriculation trop longue.").optional(),
  ),
  motorisation: optText(80),
  kilometrage: z.preprocess(
    (v) => (typeof v === "string" ? v.replace(/[\s.]/g, "") : v),
    z.preprocess(opt, z.coerce.number().int().min(0, "Kilométrage invalide.").max(2_000_000, "Kilométrage invalide.").optional()),
  ),
});

export type Vehicle = {
  id: string;
  marque: string;
  modele: string;
  annee: number | null;
  immatriculation: string | null;
  motorisation: string | null;
  kilometrage: number | null;
};

export type Profile = {
  prenom: string | null;
  nom: string | null;
  telephone: string | null;
  email: string | null;
  adresse: string | null;
  code_postal: string | null;
  ville: string | null;
};

export const vehicleLabel = (v: Pick<Vehicle, "marque" | "modele" | "annee" | "immatriculation">) =>
  [`${v.marque} ${v.modele}`, v.annee, v.immatriculation].filter(Boolean).join(" · ");

/** Ce que les formulaires devis / rendez-vous reçoivent quand le client est connecté */
export type Prefill = {
  values: Record<string, string>;
  vehicles: Vehicle[];
};

/** Transforme les erreurs Zod en { champ: message } */
export function fieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: Record<string, string> = {};
  for (const i of issues) errors[String(i.path[0] ?? "form")] ??= i.message;
  return errors;
}

/** N'accepte qu'une adresse de retour interne au site (espace client, devis, rendez-vous) : évite les redirections piégées */
export function safeNext(next: string | null | undefined, fallback = "/compte") {
  return next && /^\/(compte|devis|rendez-vous)(\/[\w-]*)*$/.test(next) ? next : fallback;
}

/** Libellés vus par le client (plus parlants que ceux du back-office) */
export const clientQuoteStatus: Record<string, string> = {
  nouvelle: "Reçue",
  en_cours: "En cours d'étude",
  devis_envoye: "Devis envoyé",
  acceptee: "Acceptée",
  refusee: "Refusée",
  archivee: "Clôturée",
};

export const clientAppointmentStatus: Record<string, string> = {
  demande: "À confirmer",
  confirme: "Confirmé",
  annule: "Annulé",
  termine: "Terminé",
};

/**
 * Valeurs de départ des formulaires devis / rendez-vous pour un client connecté.
 * S'il n'a qu'un véhicule, celui-ci est déjà choisi.
 */
export function prefillDefaults(prefill: Prefill | null | undefined): Record<string, string> {
  if (!prefill) return {};
  const only = prefill.vehicles.length === 1 ? prefill.vehicles[0] : null;
  return {
    ...prefill.values,
    ...(only && { vehicle_id: only.id, marque: only.marque, modele: only.modele, annee: only.annee ? String(only.annee) : "" }),
  };
}
