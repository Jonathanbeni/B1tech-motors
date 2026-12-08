import { z } from "zod";
import { services } from "./site";

/** Statuts d'une demande de devis (identiques à l'enum quote_status de la base) */
export const STATUSES = [
  { value: "nouvelle", label: "Nouvelle" },
  { value: "en_cours", label: "En cours" },
  { value: "devis_envoye", label: "Devis envoyé" },
  { value: "acceptee", label: "Acceptée" },
  { value: "refusee", label: "Refusée" },
  { value: "archivee", label: "Archivée" },
] as const;

export type QuoteStatus = (typeof STATUSES)[number]["value"];
export const statusLabel = (s: string) => STATUSES.find((x) => x.value === s)?.label ?? s;
export const serviceLabel = (slug: string | null) =>
  services.find((s) => s.slug === slug)?.title ?? "Autre / non précisé";

const phoneFR = /^(?:\+33\s?|0)[1-9](?:[\s.-]?\d{2}){4}$/;
const emptyToUndef = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);

/** Validation du formulaire public de demande de devis */
export const quoteSchema = z.object({
  nom: z.string().trim().min(2, "Indiquez votre nom.").max(120),
  telephone: z.string().trim().regex(phoneFR, "Numéro de téléphone français attendu (ex. 06 12 34 56 78)."),
  email: z.preprocess(emptyToUndef, z.email("Adresse e-mail invalide.").max(200).optional()),
  ville: z.preprocess(emptyToUndef, z.string().trim().max(120).optional()),
  marque: z.string().trim().min(1, "Indiquez la marque.").max(60),
  modele: z.string().trim().min(1, "Indiquez le modèle.").max(60),
  annee: z.preprocess(
    emptyToUndef,
    z.coerce.number().int().min(1950, "Année invalide.").max(2100, "Année invalide.").optional(),
  ),
  prestation: z.preprocess(emptyToUndef, z.enum(services.map((s) => s.slug) as [string, ...string[]]).optional()),
  description: z.string().trim().min(10, "Décrivez votre besoin en quelques mots.").max(3000),
  date_souhaitee: z.preprocess(emptyToUndef, z.iso.date("Date invalide.").optional()),
  consent: z.literal("on", { error: "Merci d'accepter pour que je puisse vous recontacter." }),
});

export type QuoteFormState = {
  ok: boolean;
  message?: string;
  errors?: Partial<Record<string, string>>;
  values?: Record<string, string>;
};
