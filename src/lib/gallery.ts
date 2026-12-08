/**
 * Photos de la galerie (dossier src/assets/gallery).
 * Pour ajouter une photo : la déposer dans le dossier, l'importer ici et l'ajouter au tableau.
 * Photos actuelles : Pexels (libres de droits, logos de marques et noms estompés).
 * À compléter / remplacer par les photos des interventions de Christophe.
 */
import type { StaticImageData } from "next/image";
import g01 from "@/assets/gallery/01-pneus.jpg";
import g02 from "@/assets/gallery/02-freins.jpg";
import g03 from "@/assets/gallery/03-diagnostic.jpg";
import g04 from "@/assets/gallery/04-electricite.jpg";
import g05 from "@/assets/gallery/05-moteur.jpg";
import g06 from "@/assets/gallery/06-capot.jpg";
import g07 from "@/assets/gallery/07-dessous.jpg";
import g08 from "@/assets/gallery/08-atelier.jpg";
import g09 from "@/assets/gallery/09-compartiment.jpg";
import g10 from "@/assets/gallery/10-interieur.jpg";
import g11 from "@/assets/gallery/11-console.jpg";
import g12 from "@/assets/gallery/12-poste-conduite.jpg";
import g13 from "@/assets/gallery/13-cuir.jpg";
import g14 from "@/assets/gallery/14-volant.jpg";

export type GalleryItem = { src: StaticImageData; title: string; alt: string };

export const gallery: GalleryItem[] = [
  { src: g01, title: "Changement de roue", alt: "Mécanicien apportant une roue vers une voiture sur cric" },
  { src: g02, title: "Freinage", alt: "Mains gantées remplaçant les plaquettes sur un disque de frein" },
  { src: g03, title: "Diagnostic électronique", alt: "Valise de diagnostic branchée dans l'habitacle" },
  { src: g04, title: "Électricité", alt: "Branchement d'un connecteur électrique sous le capot" },
  { src: g05, title: "Intervention moteur", alt: "Mains resserrant un collier sur un moteur" },
  { src: g06, title: "Contrôle sous le capot", alt: "Mécanicien penché sur un moteur, capot ouvert" },
  { src: g07, title: "Contrôle du dessous", alt: "Inspection du dessous d'une voiture à la lampe" },
  { src: g08, title: "Révision", alt: "Mécanicien en combinaison travaillant sur un moteur" },
  { src: g09, title: "Compartiment moteur", alt: "Moteur d'une voiture, capot ouvert" },
  { src: g10, title: "Habitacle", alt: "Intérieur noir d'une voiture, volant et console" },
  { src: g11, title: "Console centrale", alt: "Levier de vitesses et commandes de la console" },
  { src: g12, title: "Poste de conduite", alt: "Volant et tableau de bord vus depuis la portière" },
  { src: g13, title: "Finitions intérieures", alt: "Console et sièges en cuir fauve" },
  { src: g14, title: "Tableau de bord", alt: "Volant et écrans d'un intérieur récent" },
];
