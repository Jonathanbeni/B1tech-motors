/**
 * Toutes les informations de l'entreprise, au même endroit.
 * Modifier ici met à jour l'ensemble du site.
 */

export const site = {
  name: "B1 Tech Motors",
  owner: "Christophe Bahati",
  job: "Mécanicien automobile itinérant",
  phone: "06 32 43 09 03",
  phoneHref: "tel:+33632430903",
  email: "btechmotors4@gmail.com",
  city: "Bourg-en-Bresse",
  postalCode: "01000",
  radiusKm: 50,
  departments: ["Ain", "Rhône", "Isère"],
  hours: [
    { days: "Lundi – vendredi", time: "9h30 – 17h30" },
    { days: "Samedi", time: "sur rendez-vous" },
  ],
  payment: ["espèces", "virement", "carte bancaire"],
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /** Le site n'est référencé par Google que si NEXT_PUBLIC_ALLOW_INDEXING=true (à activer au vrai lancement) */
  indexable: process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true",
} as const;

export const nav = [
  { href: "/", label: "Accueil" },
  { href: "/a-propos", label: "À propos" },
  { href: "/prestations", label: "Prestations" },
  { href: "/tarifs", label: "Tarifs & devis" },
  { href: "/contact", label: "Contact" },
] as const;

export type ServiceIcon = "oil" | "brake" | "battery" | "diag" | "tyre" | "wrench";

export const services: {
  slug: string;
  title: string;
  short: string;
  items: string[];
  icon: ServiceIcon;
}[] = [
  {
    slug: "entretien",
    title: "Entretien courant",
    short: "Vidange et filtres, révision constructeur, niveaux, contrat d'entretien personnalisé.",
    items: [
      "Vidange et remplacement des filtres",
      "Révision constructeur",
      "Appoint et contrôle des niveaux",
      "Contrat d'entretien personnalisé",
    ],
    icon: "oil",
  },
  {
    slug: "freinage",
    title: "Freinage",
    short: "Plaquettes et disques, purge du circuit, contrôle et remplacement des flexibles.",
    items: [
      "Changement de plaquettes et de disques",
      "Purge du circuit de freinage",
      "Contrôle et remplacement des flexibles",
    ],
    icon: "brake",
  },
  {
    slug: "electricite",
    title: "Électricité & dépannage",
    short: "Batterie, diagnostic électrique, démarreur, alternateur, dépannage sur place.",
    items: [
      "Remplacement de batterie",
      "Diagnostic électrique",
      "Démarreur et alternateur",
      "Dépannage sur place",
    ],
    icon: "battery",
  },
  {
    slug: "diagnostic",
    title: "Diagnostic",
    short: "Valise multimarque, lecture et effacement des codes défauts, recherche de pannes.",
    items: [
      "Diagnostic électronique multimarque (valise professionnelle)",
      "Lecture et effacement des codes défauts",
      "Recherche de pannes",
    ],
    icon: "diag",
  },
  {
    slug: "pneumatiques",
    title: "Pneumatiques",
    short: "Changement de pneus, contrôle de l'usure et de la pression.",
    items: ["Changement de pneus", "Contrôle de l'usure et de la pression"],
    icon: "tyre",
  },
  {
    slug: "autres-reparations",
    title: "Autres réparations",
    short: "Embrayage, courroie de distribution, suspensions et amortisseurs, et bien plus.",
    items: [
      "Embrayage",
      "Courroie de distribution",
      "Suspensions et amortisseurs",
      "Et bien d'autres : contactez-moi pour une étude personnalisée",
    ],
    icon: "wrench",
  },
];

export const steps = [
  { title: "Vous me contactez", text: "Par téléphone ou par e-mail : vous décrivez votre besoin et nous fixons un rendez-vous." },
  { title: "Devis gratuit", text: "Sans engagement, sur place ou par écrit. Vous fournissez les pièces ou je m'en charge." },
  { title: "J'interviens chez vous", text: "J'arrive à l'adresse convenue avec tout mon matériel. Vous restez chez vous." },
  { title: "C'est terminé", text: "Facture claire, sans surprise. Règlement en espèces, par virement ou par carte." },
];

export const reasons = [
  { strong: "Je viens à vous.", text: "Chez vous ou sur votre lieu de travail." },
  { strong: "Transparence.", text: "Vous voyez les réparations se dérouler en direct." },
  { strong: "Pas de frais de remorquage.", text: "Votre voiture reste où elle est." },
  { strong: "Devis gratuit", text: "avant toute intervention." },
  { strong: "Diplôme officiel", text: "et expérience professionnelle." },
];

export const guarantees = [
  { icon: "award", label: "Diplôme reconnu", detail: "Titre professionnel de mécanicien de maintenance automobile" },
  { icon: "doc", label: "Devis gratuit avant travaux", detail: "Avant tout commencement de travaux" },
  { icon: "eye", label: "Aucun travail caché", detail: "Clarté et honnêteté" },
  { icon: "shield", label: "Zones de travail protégées", detail: "Respect de votre véhicule" },
] as const;

export const faq = [
  {
    q: "Quelles marques de voitures prenez-vous en charge ?",
    a: "Toutes les marques. J'utilise une valise de diagnostic professionnelle multimarque pour lire et effacer les codes défauts.",
  },
  {
    q: "Où intervenez-vous ?",
    a: `À ${site.city} et dans un rayon de ${site.radiusKm} km, principalement dans l'Ain, le Rhône et l'Isère. Au-delà, demandez-moi : je peux m'adapter.`,
  },
  {
    q: "Le devis est-il payant ?",
    a: "Non. Le devis est gratuit et sans engagement, établi sur place ou par écrit. Aucun travail ne commence sans votre accord.",
  },
  {
    q: "Puis-je fournir mes propres pièces ?",
    a: "Oui. Vous pouvez fournir les pièces ou me laisser m'en charger : on le précise ensemble au moment du devis.",
  },
  {
    q: "Que dois-je prévoir pour l'intervention ?",
    a: "Un emplacement accessible pour votre voiture et pour mon véhicule atelier, à votre domicile ou sur votre lieu de travail.",
  },
  {
    q: "Comment puis-je payer ?",
    a: "En espèces, par virement ou par carte bancaire. Vous recevez une facture claire, sans surprise.",
  },
];
