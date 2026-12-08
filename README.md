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
| `/galerie` | Galerie photo avec agrandissement plein écran |
| `/contact` | Coordonnées + formulaire de message pour Christophe |
| `/devis` | Formulaire de demande de devis (enregistré dans Supabase) |
| `/rendez-vous` | Réservation d'un créneau en ligne |
| `/admin` | Back-office de Christophe : demandes de devis |
| `/admin/messages` | Boîte de réception des messages de contact |
| `/admin/agenda` | Agenda des rendez-vous, horaires, jours fermés |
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

## Activer les formulaires et le back-office

**Guide pas à pas complet : voir [`INSTALLATION.md`](INSTALLATION.md)** (e-mails Resend, base Supabase, Vercel).
Résumé ci-dessous.

### Supabase

1. Créer un compte et un projet sur **supabase.com** (région Europe, mot de passe de base à garder précieusement).
2. **SQL Editor → New query** : coller tout le contenu de `supabase/schema.sql` → **Run**.
3. **Project Settings → API Keys** : copier l'URL du projet, la clé *publishable* et la clé *secret*.
4. Copier `.env.example` en `.env.local` et coller ces trois valeurs. Relancer `npm run dev`.
5. **Authentication → Users → Add user** : créer le compte de Christophe (e-mail + mot de passe, cocher « Auto confirm »).
6. **SQL Editor** : exécuter la ligne indiquée à la fin de `schema.sql` pour lui donner le rôle admin.
7. Tester : envoyer une demande sur `/devis`, puis se connecter sur `/admin`.
8. **Rendez-vous** : dans SQL Editor, exécuter aussi `supabase/rendez-vous.sql`. Les créneaux apparaissent sur `/rendez-vous` ; l'agenda et les horaires se gèrent dans `/admin/agenda`.

E-mails de notification (facultatif) : créer un compte **resend.com**, ajouter `RESEND_API_KEY` dans `.env.local`.
Sans domaine vérifié chez Resend, les e-mails de test ne peuvent partir que vers l'adresse du compte Resend.

## Mettre en ligne une démo (Vercel, sans GitHub)

Dans le terminal de VS Code, dans le dossier du projet :

```bash
npx vercel          # 1re fois : connexion + questions (laisser les réponses par défaut)
npx vercel --prod   # publie la version à montrer
```

Par défaut le site n'est **pas indexé par Google** (version de démonstration).
Au vrai lancement, ajouter `NEXT_PUBLIC_ALLOW_INDEXING=true` dans les variables d'environnement Vercel.

## Mettre en ligne (Vercel)

1. Envoyer le projet sur GitHub.
2. Sur vercel.com : « Add New Project » → importer le dépôt → « Deploy ».
3. Dans **Settings → Environment Variables**, ajouter les mêmes variables que dans `.env.local`.
4. Ajouter le nom de domaine dans les réglages du projet Vercel.
