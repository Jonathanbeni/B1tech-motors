/**
 * Photos du site (dossier src/assets/photos).
 *
 * Pour remplacer une photo : garder le même nom de fichier, ou changer l'import ci-dessous.
 * Pour ajouter la photo d'une prestation : importer le fichier et l'ajouter dans `servicePhotos`
 * (la clé est le « slug » de la prestation, voir src/lib/site.ts).
 * Les prestations sans photo gardent automatiquement leur pictogramme.
 *
 * L'intérieur du haut de page a ses logos de marque estompés.
 * Photos actuelles : banque d'images Pexels (licence gratuite, usage commercial autorisé).
 * À remplacer progressivement par les photos réelles de Christophe et de ses interventions.
 */
import type { StaticImageData } from "next/image";
import heroInterieur from "@/assets/photos/hero-interieur.jpg";
import mains from "@/assets/photos/hero.jpg";
import about from "@/assets/photos/about.jpg";
import entretien from "@/assets/photos/svc-entretien.jpg";
import autres from "@/assets/photos/svc-autres.jpg";
import freinage from "@/assets/photos/svc-freinage.jpg";
import electricite from "@/assets/photos/svc-electricite.jpg";
import diagnostic from "@/assets/photos/svc-diagnostic.jpg";
import pneumatiques from "@/assets/photos/svc-pneumatiques.jpg";
import atelier from "@/assets/photos/bg-atelier.jpg";
import console from "@/assets/photos/bg-console.jpg";

export const photos = { heroInterieur, mains, about, atelier, console };

export const servicePhotos: Partial<Record<string, { src: StaticImageData; alt: string }>> = {
  entretien: { src: entretien, alt: "Mécanicien penché sur le moteur d'une voiture, capot ouvert" },
  freinage: { src: freinage, alt: "Remplacement des plaquettes sur un disque de frein, mains gantées" },
  electricite: { src: electricite, alt: "Mécanicien branchant un connecteur électrique sous le capot" },
  diagnostic: { src: diagnostic, alt: "Valise de diagnostic électronique branchée dans l'habitacle" },
  pneumatiques: { src: pneumatiques, alt: "Mécanicien portant une roue neuve vers une voiture sur cric" },
  "autres-reparations": { src: autres, alt: "Contrôle du dessous d'une voiture : échappement et suspensions" },
};
