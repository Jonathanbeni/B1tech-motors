# B1 Tech Motors — site professionnel

Site et future application de **B1 Tech Motors** (Christophe Bahati, mécanicien automobile itinérant).
Next.js 16 · TypeScript · CSS sur mesure. Les étapes suivantes (Supabase, Stripe, Resend) sont décrites dans `CLAUDE.md`.

## Démarrer sur ton ordinateur

Prérequis : **Node.js** (version LTS) installé.

```bash
npm install        # installe les dépendances (une seule fois)
npm run dev        # lance le site en local
```

Puis ouvre **http://localhost:3000** dans ton navigateur. Chaque modification enregistrée s'affiche aussitôt.

Autres commandes :

```bash
npm run build      # vérifie que tout compile (à faire avant chaque mise en ligne)
npm run lint       # vérifie la qualité du code
```

## Pages

| Adresse | Contenu |
|---|---|
| `/` | Accueil |
| `/a-propos` | Christophe, pourquoi un mécanicien itinérant |
| `/prestations` | Les 6 prestations détaillées |
| `/tarifs` | Devis gratuit, engagements, 4 étapes |
| `/zone-intervention` | Carte et départements |
| `/galerie` | Emplacements pour les photos d'interventions |
| `/contact` | Coordonnées |
| `/devis` | Formulaire de demande de devis |
| `/mentions-legales`, `/confidentialite`, `/cgv` | Modèles à compléter |

## Modifier le contenu

- **Coordonnées, prestations, étapes, garanties** : `src/lib/site.ts` (tout le site se met à jour)
- **Design** : `src/app/globals.css` (couleurs dans `:root`, `--o` = rouge)
- **Textes d'une page** : `src/app/<page>/page.tsx`
- **Photos** : à placer dans `public/images/` (voir les commentaires dans `HeroArt.tsx` et `galerie/page.tsx`)

## À compléter avant la mise en ligne

- [ ] SIRET, statut, adresse, hébergeur, TVA dans les pages légales (repérés « À compléter » en rouge)
- [ ] Vraies photos (voiture, portrait, galerie)
- [ ] `NEXT_PUBLIC_SITE_URL` avec le vrai nom de domaine (fichier `.env.local`, voir `.env.example`)

## Mettre en ligne (Vercel)

1. Envoyer le projet sur GitHub.
2. Sur vercel.com : « Add New Project » → importer le dépôt → « Deploy ».
3. Ajouter le nom de domaine dans les réglages du projet Vercel.
