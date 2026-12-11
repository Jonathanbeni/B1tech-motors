# Projet : B1 Tech Motors — site professionnel + application

Réponds toujours en français. Explique simplement ce que tu fais : je débute.
Avance étape par étape (voir « Feuille de route ») et ne passe à l'étape suivante que quand je te le demande.

## L'entreprise
- B1 TECH MOTORS — Christophe Bahati, mécanicien de maintenance automobile (titre professionnel), itinérant
- Entretien, réparation, diagnostic, dépannage à domicile ou sur le lieu de travail
- Secteur : Bourg-en-Bresse + 50 km ; Ain, Rhône, Isère
- Tél. 06 32 43 09 03 (`tel:+33632430903`) — btechmotors4@gmail.com
- Horaires : lundi–vendredi 9h30–17h30, samedi sur rendez-vous
- Devis gratuit avant toute intervention ; le client peut fournir les pièces ; paiement espèces, virement, carte
- Prestations : entretien courant, freinage, électricité & dépannage, diagnostic, pneumatiques, autres réparations

## Stack technique
- **Next.js** (App Router) + **TypeScript**
- Styles : reprendre `reference/css/style.css` en CSS Modules ou fichiers CSS globaux (pas de refonte graphique)
- **Supabase** : PostgreSQL, Auth (e-mail + mot de passe / lien magique), Storage (photos, PDF), Row Level Security
- **Stripe** : paiement par carte (Checkout + webhooks), acomptes et factures
- **Resend** : e-mails transactionnels (confirmation, devis, rappels)
- **Vercel** : hébergement ; **GitHub** : versionnement
- Validation des formulaires : **Zod** ; dates : fuseau `Europe/Paris`
- Clés secrètes uniquement dans `.env.local` (jamais commitées) ; fournir un `.env.example`

## Design (à respecter partout)
Le design est déjà porté dans `src/app/globals.css` (classes globales, rangées par section). La version HTML d'origine est conservée dans `reference/`.
- Fond noir atelier `#0E1012`, panneaux gris clair `#E4E6E7`, accent rouge-orangé `#E5431A`
- Titres Archivo en capitales sur deux tons (blanc + gris, mot clé en rouge) ; repères `[ Section ]`
- Panneaux aux coins coupés en biais, boutons ronds avec flèche, menu en pilule rouge
- Logo « B1 TECH MOTORS » en Exo 2 italique 900 ; pastilles rondes en Kaushan Script
- Téléphone toujours visible ; bouton « Appeler maintenant » fixé en bas sur mobile
- Espace client et back-office : même charte, en plus sobre (fond clair, tableaux lisibles)
- Pas de look « généré par IA » : pas d'emojis comme icônes, pas de slogans creux, phrases concrètes
- N'invente jamais d'avis clients, de chiffres ou de diplômes

## Rôles
- `client` : gère son compte, ses véhicules, ses devis, ses rendez-vous, ses paiements et factures
- `admin` (Christophe) : accès au back-office `/admin`
- Chaque client ne voit QUE ses propres données (RLS Supabase obligatoire sur toutes les tables)

## Modèle de données (première version)
- `profiles` (id = auth.users.id, role, nom, prénom, téléphone, adresse, ville, code_postal, created_at)
- `vehicles` (id, client_id, marque, modele, annee, immatriculation, motorisation, kilometrage)
- `quote_requests` (id, client_id nullable, nom, telephone, email, vehicle_id ou infos véhicule, description,
  date_souhaitee, adresse_intervention, photos[], statut: nouvelle | en_cours | devis_envoye | acceptee | refusee | archivee)
- `quotes` (id, request_id, client_id, lignes jsonb [libellé, quantité, prix_unitaire_ht, tva],
  total_ht, total_ttc, pieces_fournies_par_client bool, validite, statut: brouillon | envoye | accepte | refuse, pdf_url)
- `availability` (créneaux de travail de Christophe, jours bloqués)
- `appointments` (id, client_id, quote_id, vehicle_id, debut, fin, adresse, statut: confirme | annule | termine)
- `interventions` (id, appointment_id, vehicle_id, travaux_realises, kilometrage, photos[], notes)
- `invoices` (id, numero séquentiel, client_id, intervention_id, montants, statut: emise | payee, pdf_url)
- `payments` (id, invoice_id ou quote_id, type: acompte | solde, montant, stripe_session_id, statut)

## Pages
Public : `/`, `/a-propos`, `/prestations`, `/tarifs`, `/zone-intervention`, `/galerie`, `/contact`,
`/devis` (formulaire), `/mentions-legales`, `/confidentialite`, `/cgv`
Client : `/compte` (tableau de bord), `/compte/vehicules`, `/compte/devis`, `/compte/rendez-vous`, `/compte/factures`
Admin : `/admin` (vue du jour), `/admin/demandes`, `/admin/devis`, `/admin/agenda`, `/admin/clients`,
`/admin/factures`, `/admin/contenu` (textes et galerie)

## Feuille de route
1. ✅ **Socle** (FAIT) : créer le projet Next.js, porter le design de `reference/` (layout, header, footer, page d'accueil),
   créer les pages publiques, déployer sur Vercel.
2. ✅ **Devis** (FAIT — reste à tester avec le vrai projet Supabase) : formulaire `/devis` enregistré dans Supabase + e-mail à Christophe + `/admin/demandes`.
3. ✅ **Comptes clients** (FAIT — reste à tester avec Supabase) : inscription/connexion, profil, véhicules, historique ; RLS.
4. ✅ **Rendez-vous** (FAIT — reste à tester avec Supabase) : disponibilités, réservation de créneau après devis accepté, e-mails de confirmation et rappel.
5. **Paiement** : Stripe Checkout (acompte / solde), webhooks, factures PDF numérotées.
6. **Finitions** : RGPD (consentement, suppression de compte, export), SEO local (balises, sitemap,
   données structurées AutoRepair), accessibilité, tests, performances.

## Règles de travail
- Mobile d'abord ; vérifier à 390 px, 768 px, 1440 px
- Accessibilité : labels, alt, focus visible, contrastes, cibles ≥ 44 px
- Composants réutilisables dans `components/`, logique serveur dans `lib/` et Server Actions
- Après chaque étape : liste des fichiers créés, comment tester, et ce que je dois configurer moi-même
  (comptes, clés API, variables d'environnement)
- Facturation : les règles françaises (mentions obligatoires, numérotation, facture électronique B2B)
  doivent être vérifiées avec un comptable ; signaler ce point plutôt que de le supposer réglé

## Où se trouve quoi (après l'étape 1)
- `src/lib/site.ts` : coordonnées, menu, prestations, étapes, garanties (source unique des infos)
- `src/app/layout.tsx` : polices (@fontsource), en-tête, pied de page, données structurées AutoRepair
- `src/app/globals.css` : tout le design
- `src/components/` : Header (client), Footer, Sections (PageHero, ServiceCards, Steps, Badges, CtaBand, GoLink),
  HeroArt / AboutArt / ZoneMap (illustrations SVG), QuoteForm (client), Legal, Icons, Reveal (animations)
- Pages : `src/app/<route>/page.tsx`
- Pages légales : champs « À compléter » visibles (composant `Todo`)

## Next.js
Version 16 avec `cacheComponents` activé. Avant d'écrire du code Next.js, lis le guide concerné dans
`node_modules/next/dist/docs/` (voir AGENTS.md) : certaines API diffèrent des anciennes versions.
Vérifie toujours avec `npm run build` et `npm run lint` avant de dire qu'une étape est terminée.

## Étape 2 (faite) — devis + back-office
- Schéma SQL : `supabase/schema.sql` (profiles, quote_requests, RLS, fonction is_admin, triggers)
- Clés : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (voir .env.example)
- `src/lib/supabase/server.ts` : `createClient()` (session de l'utilisateur, RLS) et `createAdminClient()` (clé secrète, serveur uniquement)
- `src/proxy.ts` : protège `/admin/*` (redirige vers `/admin/connexion`)
- `src/lib/quotes.ts` : validation Zod + libellés des statuts ; `src/lib/auth.ts` : `getAdmin()`
- `src/app/devis/actions.ts` : Server Action `submitQuote` (validation, insertion, e-mail Resend facultatif, piège à robots)
- `src/app/admin/` : connexion, liste des demandes filtrable par statut, changement de statut + note interne
- Avec cacheComponents : toute lecture de session/cookies se fait DANS un `<Suspense>`

## Photos
- Fichiers dans `src/assets/photos/`, déclarés dans `src/lib/photos.ts` (import statique → `next/image` avec flou de chargement)
- `servicePhotos` : photo par prestation (clé = slug). Sans photo, la carte garde son pictogramme.
- Héros de l'accueil : grande photo d'intérieur (`hero-interieur.jpg`, logos de marque estompés), texte par-dessus
- `PageHero` accepte `image` (photo de fond). Photos actuelles : Pexels (libres de droits), à remplacer par les vraies.
- Ne jamais présenter une photo de banque d'images comme étant Christophe ou ses réalisations (galerie = vraies photos uniquement).

## Étape 4 (faite) — rendez-vous en ligne
- SQL : `supabase/rendez-vous.sql` (availability_rules, blocked_days, appointments + index unique anti-double réservation)
- `src/lib/booking.ts` : calcul des créneaux (fonctions pures, fuseau Europe/Paris, config durée/délai) — tests : `npm test`
- `src/lib/booking-server.ts` : lecture des disponibilités (clé secrète, ne renvoie que des horaires)
- `/rendez-vous` : choix jour → créneau → formulaire ; Server Action `bookAppointment` revérifie le créneau côté serveur
- Statuts : demande → confirme → termine (ou annule). Christophe confirme depuis `/admin/agenda`
- `/admin/agenda` : RDV par jour, statut + note, horaires de la semaine, jours fermés

## Messages de contact + galerie (fait)
- `supabase/installation-complete.sql` = schema + rendez-vous + messages (à exécuter en une fois) ; guide : `INSTALLATION.md`
- `/contact` : `ContactForm` + Server Action `sendMessage` → table `contact_messages` ET/OU e-mail Resend
  (chaque formulaire fonctionne avec Resend seul, Supabase seul, ou les deux)
- `/admin/messages` : boîte de réception (lu / non lu / archives)
- Galerie : `src/lib/gallery.ts` + `src/components/Gallery.tsx` (visionneuse `<dialog>`), photos Pexels marquées « Photos d'illustration »

## Étape 3 (faite) — comptes clients
- SQL : `supabase/comptes-clients.sql` (inclus dans installation-complete.sql, partie 4/4) : colonnes du profil,
  table `vehicles` (RLS client + admin), `vehicle_id` sur devis/RDV, trigger qui empêche un client de changer son rôle,
  fonction `claim_my_requests()` (rattache les anciennes demandes faites avec le même e-mail confirmé)
- `src/lib/compte.ts` : schémas Zod, types, libellés client, `safeNext` ; `src/lib/session.ts` : `getSessionUser`, `requireClient`, `getPrefill`, `ownerAndVehicle`
- `src/app/compte/` : connexion, inscription, mot-de-passe-oublie, nouveau-mot-de-passe, tableau de bord, profil,
  vehicules, devis, rendez-vous, factures (attente étape 5) ; formulaires dans `forms.tsx`, actions dans `actions.ts`
- `src/app/auth/confirm/route.ts` : arrivée des liens e-mail Supabase (`?code=` ou `?token_hash=&type=`)
- `src/proxy.ts` protège aussi `/compte/*` (sauf connexion, inscription, mot de passe oublié)
- `/devis` et `/rendez-vous` : pré-remplis pour un client connecté (`VehiclePicker`, `AccountHint`), demande rattachée au compte
- `/admin/clients` : liste des comptes avec véhicules et nombre de devis/RDV
- Supabase : Site URL + Redirect URLs à régler (INSTALLATION.md B.7) ; suppression de compte et export = étape 6 (RGPD)
