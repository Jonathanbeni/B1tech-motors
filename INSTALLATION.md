# Activer les formulaires et le back-office — B1 Tech Motors

Le site fonctionne déjà sans rien configurer (pages, galerie, design).
Ce guide active, dans l'ordre :

| Étape | Ce qui marche ensuite | Temps |
|---|---|---|
| **A. E-mails (Resend)** | Messages de contact et demandes de devis **reçus par e-mail** par Christophe | 10 min |
| **B. Base de données (Supabase)** | Back-office : historique des devis, boîte de réception des messages, **rendez-vous en ligne** et agenda, **comptes clients** | 25 min |
| **C. Vercel** | Les mêmes réglages sur le site en ligne | 5 min |

Toutes les clés vont dans un fichier **`.env.local`** à la racine du projet
(copie de `.env.example`). Ce fichier n'est **jamais** envoyé sur GitHub.
**Ne colle jamais une clé secrète dans une discussion.**

---

## A. E-mails avec Resend (gratuit)

1. Va sur **resend.com** → *Sign up*.
   Crée le compte **avec l'e-mail de Christophe** (`btechmotors4@gmail.com`).
   Tant qu'aucun nom de domaine n'est vérifié, Resend n'envoie qu'à l'adresse du compte :
   c'est donc elle qui recevra les messages et les devis.
2. Menu **API Keys** → *Create API Key* → nom : `site` → permission *Sending access* → copie la clé (`re_…`).
3. Dans `.env.local` :
   ```
   RESEND_API_KEY=re_xxxxxxxx
   ```
4. Relance le site (`Ctrl + C` puis `npm run dev`).
5. **Test** : `/contact` → envoie un message → il arrive dans la boîte mail de Christophe
   (vérifier aussi les spams la première fois).

> Plus tard, avec un nom de domaine (ex. `b1techmotors.fr`) : Resend → *Domains* → ajouter le domaine
> et suivre les instructions DNS, puis `RESEND_FROM=B1 Tech Motors <contact@b1techmotors.fr>`.
> Les clients recevront alors aussi l'e-mail de confirmation de leur rendez-vous.

---

## B. Base de données avec Supabase (gratuit)

1. **supabase.com** → *New project* → nom `b1-tech-motors` → générer et **noter** le mot de passe → région **Europe** → *Create*.
2. **SQL Editor** → *New query* → coller **tout** le fichier `supabase/installation-complete.sql` → **Run**.
   Message attendu : *Success. No rows returned*.
3. **Project Settings → API Keys** : copier la *Publishable key* et la *Secret key*.
   **Project Settings → Data API** : copier l'URL du projet.
4. Dans `.env.local` :
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxx
   SUPABASE_SECRET_KEY=sb_secret_xxxxxxxx
   ```
5. **Authentication → Users → Add user → Create new user** : e-mail + mot de passe de Christophe,
   cocher *Auto Confirm User*.
6. **SQL Editor** → *New query* → coller la requête indiquée à la fin de `installation-complete.sql`
   (la ligne `update public.profiles set role = 'admin' …`, sans les `--`) → **Run**.
7. **Comptes clients** — *Authentication → URL Configuration* :
   - **Site URL** : `http://localhost:3000` pour l'instant (l'adresse du vrai site une fois en ligne)
   - **Redirect URLs** → *Add URL* : `http://localhost:3000/**` (et plus tard `https://ton-site.vercel.app/**`)

   Sans cela, le lien reçu par e-mail (confirmation d'inscription, mot de passe oublié) ne ramène pas sur le site.
   *Authentication → Sign In / Providers → Email* : laisser **Confirm email** activé.
   > Supabase envoie ces e-mails lui-même, mais **au maximum 2 par heure** avec son service gratuit.
   > Pour le lancement, brancher Resend : *Authentication → Emails → SMTP Settings* → hôte `smtp.resend.com`,
   > port `465`, utilisateur `resend`, mot de passe = la clé `re_…` (nécessite un nom de domaine vérifié sur Resend).
8. Relance le site, puis **teste** :
   - `/devis` → envoyer une demande
   - `/contact` → envoyer un message
   - `/rendez-vous` → réserver un créneau
   - `/admin` → se connecter : onglets **Demandes de devis**, **Messages**, **Agenda & horaires**, **Clients**
   - `/compte/inscription` → créer un compte client **avec une autre adresse e-mail** que celle de Christophe
     → cliquer le lien reçu → ajouter un véhicule → faire une demande sur `/devis` (formulaire pré-rempli)
     → la demande apparaît dans **Mes devis**, et le client dans `/admin/clients`

---

## C. Mettre les réglages sur le site en ligne (Vercel)

1. vercel.com → ton projet → **Settings → Environment Variables**.
2. Ajouter **les mêmes lignes** que dans `.env.local` (nom + valeur), pour *Production* et *Preview*.
3. Ajouter aussi `NEXT_PUBLIC_SITE_URL` = l'adresse du site (ex. `https://b1tech-motors.vercel.app`).
4. **Deployments** → sur le dernier → *⋯* → **Redeploy**.

Au **vrai lancement** seulement : ajouter `NEXT_PUBLIC_ALLOW_INDEXING=true` (le site devient visible sur Google).

---

## En cas de souci

| Symptôme | Cause probable |
|---|---|
| « L'envoi en ligne n'est pas encore activé » | Aucune clé dans `.env.local`, ou site pas relancé |
| Le message n'arrive pas par e-mail | Compte Resend créé avec une autre adresse que celle de Christophe → mettre `QUOTE_NOTIFY_TO=adresse-du-compte-resend` |
| `/admin` affiche « Accès refusé » | L'étape B.6 (rôle admin) n'a pas été faite pour ce compte |
| « Agenda momentanément indisponible » | Le fichier SQL complet n'a pas été exécuté |
| Le lien de confirmation renvoie sur « Ce lien n'est plus valable » | Lien déjà utilisé, expiré, ou ouvert dans un autre navigateur que celui de l'inscription : se connecter directement |
| Le lien de confirmation ouvre une page d'erreur Supabase | L'étape B.7 (Site URL / Redirect URLs) n'est pas faite |
| L'e-mail de confirmation n'arrive pas | Limite de 2 e-mails/heure de Supabase atteinte, ou spams → brancher Resend en SMTP (B.7) |
| Base déjà installée avant les comptes clients | Relancer simplement tout `installation-complete.sql` : il ne supprime rien |
