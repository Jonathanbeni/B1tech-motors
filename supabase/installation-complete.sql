-- =====================================================================
-- B1 Tech Motors — INSTALLATION COMPLÈTE DE LA BASE DE DONNÉES
-- Supabase → SQL Editor → New query → coller TOUT ce fichier → Run
-- Peut être relancé sans risque (ne supprime aucune donnée).
-- =====================================================================


-- #####################################################################
-- 1/5 — Profils, administrateur, demandes de devis  (source : supabase/schema.sql)
-- #####################################################################

-- =====================================================================
-- B1 Tech Motors — base de données (étape 2 : demandes de devis)
-- À coller dans Supabase : SQL Editor → New query → Run
-- =====================================================================

-- ---------- Profils (un par compte utilisateur) ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users on delete cascade,
  role        text not null default 'client' check (role in ('client', 'admin')),
  nom         text,
  prenom      text,
  telephone   text,
  created_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profil : lecture de son propre profil" on public.profiles;
create policy "profil : lecture de son propre profil"
  on public.profiles for select
  using (auth.uid() = id);

-- Crée automatiquement un profil à chaque nouveau compte
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Vrai si l'utilisateur connecté est administrateur (Christophe)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- ---------- Demandes de devis ----------
do $$ begin
  create type public.quote_status as enum
    ('nouvelle', 'en_cours', 'devis_envoye', 'acceptee', 'refusee', 'archivee');
exception when duplicate_object then null;
end $$;

create table if not exists public.quote_requests (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  client_id       uuid references auth.users on delete set null,
  nom             text not null,
  telephone       text not null,
  email           text,
  ville           text,
  marque          text not null,
  modele          text not null,
  annee           int,
  prestation      text,
  description     text not null,
  date_souhaitee  date,
  statut          public.quote_status not null default 'nouvelle',
  note_interne    text,
  updated_at      timestamptz not null default now()
);

create index if not exists quote_requests_statut_idx
  on public.quote_requests (statut, created_at desc);

alter table public.quote_requests enable row level security;

-- Le formulaire public enregistre via le serveur (clé secrète) : aucune écriture anonyme autorisée.
drop policy if exists "admin : accès complet" on public.quote_requests;
create policy "admin : accès complet"
  on public.quote_requests for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "client : lecture de ses demandes" on public.quote_requests;
create policy "client : lecture de ses demandes"
  on public.quote_requests for select
  using (auth.uid() = client_id);

-- Met à jour updated_at à chaque modification
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists quote_requests_touch on public.quote_requests;
create trigger quote_requests_touch
  before update on public.quote_requests
  for each row execute function public.touch_updated_at();

-- =====================================================================
-- APRÈS avoir créé le compte de Christophe (Authentication → Users → Add user),
-- exécuter cette ligne en remplaçant l'e-mail :
--
--   update public.profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'btechmotors4@gmail.com');
-- =====================================================================


-- #####################################################################
-- 2/5 — Rendez-vous en ligne  (source : supabase/rendez-vous.sql)
-- #####################################################################

-- =====================================================================
-- B1 Tech Motors — rendez-vous en ligne (étape 4)
-- À exécuter APRÈS schema.sql : SQL Editor → New query → coller → Run
-- =====================================================================

-- ---------- Horaires de travail (par jour de la semaine) ----------
-- weekday : 1 = lundi … 6 = samedi, 7 = dimanche (norme ISO)
create table if not exists public.availability_rules (
  weekday     int primary key check (weekday between 1 and 7),
  active      boolean not null default false,
  start_time  time not null default '09:30',
  end_time    time not null default '17:30',
  check (end_time > start_time)
);

-- Valeurs de départ : lundi → vendredi 9h30–17h30 ; samedi fermé en ligne (sur rendez-vous téléphonique)
insert into public.availability_rules (weekday, active, start_time, end_time) values
  (1, true, '09:30', '17:30'),
  (2, true, '09:30', '17:30'),
  (3, true, '09:30', '17:30'),
  (4, true, '09:30', '17:30'),
  (5, true, '09:30', '17:30'),
  (6, false, '09:30', '12:30'),
  (7, false, '09:30', '12:30')
on conflict (weekday) do nothing;

-- ---------- Jours fermés (congés, formation…) ----------
create table if not exists public.blocked_days (
  day     date primary key,
  reason  text
);

-- ---------- Rendez-vous ----------
do $$ begin
  create type public.appointment_status as enum ('demande', 'confirme', 'annule', 'termine');
exception when duplicate_object then null;
end $$;

create table if not exists public.appointments (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  client_id        uuid references auth.users on delete set null,
  quote_request_id uuid references public.quote_requests on delete set null,
  debut            timestamptz not null,
  fin              timestamptz not null,
  nom              text not null,
  telephone        text not null,
  email            text,
  adresse          text not null,
  ville            text not null,
  marque           text not null,
  modele           text not null,
  annee            int,
  prestation       text,
  description      text not null,
  statut           public.appointment_status not null default 'demande',
  note_interne     text,
  check (fin > debut)
);

-- Un même créneau ne peut pas être réservé deux fois (sauf si le précédent est annulé)
create unique index if not exists appointments_unique_slot
  on public.appointments (debut)
  where statut in ('demande', 'confirme');

create index if not exists appointments_debut_idx on public.appointments (debut);

drop trigger if exists appointments_touch on public.appointments;
create trigger appointments_touch
  before update on public.appointments
  for each row execute function public.touch_updated_at();

-- ---------- Sécurité (RLS) ----------
-- Le site public lit les disponibilités et enregistre les réservations côté serveur (clé secrète).
-- Seul l'administrateur peut tout lire et modifier avec sa session.
alter table public.availability_rules enable row level security;
alter table public.blocked_days enable row level security;
alter table public.appointments enable row level security;

drop policy if exists "admin : horaires" on public.availability_rules;
create policy "admin : horaires" on public.availability_rules
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin : jours fermés" on public.blocked_days;
create policy "admin : jours fermés" on public.blocked_days
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin : rendez-vous" on public.appointments;
create policy "admin : rendez-vous" on public.appointments
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "client : ses rendez-vous" on public.appointments;
create policy "client : ses rendez-vous" on public.appointments
  for select using (auth.uid() = client_id);


-- #####################################################################
-- 3/5 — Messages de contact  (source : supabase/messages.sql)
-- #####################################################################

-- =====================================================================
-- B1 Tech Motors — messages du formulaire de contact
-- =====================================================================
create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  nom         text not null,
  telephone   text,
  email       text,
  sujet       text,
  message     text not null,
  lu          boolean not null default false,
  archive     boolean not null default false
);

create index if not exists contact_messages_created_idx on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;

-- Le site enregistre via le serveur (clé secrète) ; seul l'administrateur lit et modifie.
drop policy if exists "admin : messages" on public.contact_messages;
create policy "admin : messages" on public.contact_messages
  for all using (public.is_admin()) with check (public.is_admin());



-- #####################################################################
-- 4/5 — Comptes clients : profil, véhicules, historique  (source : supabase/comptes-clients.sql)
-- #####################################################################

-- =====================================================================
-- B1 Tech Motors — comptes clients (étape 3)
-- À exécuter APRÈS schema.sql et rendez-vous.sql (déjà inclus dans installation-complete.sql)
-- Peut être relancé sans risque.
-- =====================================================================

-- ---------- Profil : coordonnées complètes ----------
alter table public.profiles add column if not exists email       text;
alter table public.profiles add column if not exists adresse     text;
alter table public.profiles add column if not exists ville       text;
alter table public.profiles add column if not exists code_postal text;
alter table public.profiles add column if not exists updated_at  timestamptz not null default now();

-- Le profil est créé à l'inscription avec le prénom, le nom et le téléphone saisis
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, prenom, nom, telephone)
  values (
    new.id,
    new.email,
    nullif(trim(new.raw_user_meta_data ->> 'prenom'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'nom'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'telephone'), '')
  )
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

-- Garde l'e-mail du profil à jour si l'adresse de connexion change
create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_changed on auth.users;
create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row execute function public.handle_user_email_change();

-- Comptes déjà existants (ex. celui de Christophe) : recopie l'e-mail
update public.profiles p set email = u.email
from auth.users u
where u.id = p.id and p.email is null;

-- Un client peut modifier son profil… mais jamais son rôle ni son e-mail
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.id         := old.id;
    new.role       := old.role;
    new.email      := old.email;
    new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_protect on public.profiles;
create trigger profiles_protect
  before update on public.profiles
  for each row execute function public.protect_profile_fields();

drop policy if exists "profil : modification de son propre profil" on public.profiles;
create policy "profil : modification de son propre profil"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "admin : lecture des profils" on public.profiles;
create policy "admin : lecture des profils"
  on public.profiles for select
  using (public.is_admin());

-- ---------- Véhicules ----------
create table if not exists public.vehicles (
  id               uuid primary key default gen_random_uuid(),
  client_id        uuid not null default auth.uid() references public.profiles on delete cascade,
  marque           text not null,
  modele           text not null,
  annee            int check (annee between 1950 and 2100),
  immatriculation  text,
  motorisation     text,
  kilometrage      int check (kilometrage >= 0),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists vehicles_client_idx on public.vehicles (client_id, created_at);

drop trigger if exists vehicles_touch on public.vehicles;
create trigger vehicles_touch
  before update on public.vehicles
  for each row execute function public.touch_updated_at();

alter table public.vehicles enable row level security;

drop policy if exists "client : ses véhicules" on public.vehicles;
create policy "client : ses véhicules"
  on public.vehicles for all
  using (auth.uid() = client_id)
  with check (auth.uid() = client_id);

drop policy if exists "admin : véhicules" on public.vehicles;
create policy "admin : véhicules"
  on public.vehicles for all
  using (public.is_admin())
  with check (public.is_admin());

-- Une demande de devis ou un rendez-vous peut désigner un véhicule du client
alter table public.quote_requests add column if not exists vehicle_id uuid references public.vehicles on delete set null;
alter table public.appointments   add column if not exists vehicle_id uuid references public.vehicles on delete set null;

-- Lien direct vers le profil (permet au back-office d'afficher, par client, ses devis et rendez-vous)
do $$ begin
  alter table public.quote_requests
    add constraint quote_requests_client_profile_fkey foreign key (client_id) references public.profiles (id) on delete set null;
exception when duplicate_object then null;
end $$;

do $$ begin
  alter table public.appointments
    add constraint appointments_client_profile_fkey foreign key (client_id) references public.profiles (id) on delete set null;
exception when duplicate_object then null;
end $$;

-- ---------- Rattacher l'historique ----------
-- Quand un client crée son compte, ses demandes faites avant (avec la même adresse e-mail)
-- apparaissent dans son espace. Uniquement si son e-mail a été confirmé.
create or replace function public.claim_my_requests()
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  v_email text;
begin
  select email into v_email from auth.users
  where id = auth.uid() and email_confirmed_at is not null;
  if v_email is null then
    return;
  end if;
  update public.quote_requests set client_id = auth.uid()
  where client_id is null and lower(email) = lower(v_email);
  update public.appointments set client_id = auth.uid()
  where client_id is null and lower(email) = lower(v_email);
end;
$$;

revoke execute on function public.claim_my_requests() from public, anon;
grant execute on function public.claim_my_requests() to authenticated;


-- #####################################################################
-- 5/5 — Droits d'accès aux tables  (source : supabase/droits-acces.sql)
-- #####################################################################

-- =====================================================================
-- B1 Tech Motors — droits d'accès aux tables
-- Les projets Supabase récents ne donnent plus ces droits automatiquement.
-- Sans eux : « permission denied for table … ».
-- Les règles RLS continuent de décider QUI voit QUELLES lignes :
-- ces droits ouvrent seulement la porte, RLS filtre derrière.
-- Peut être relancé sans risque.
-- =====================================================================

grant usage on schema public to anon, authenticated, service_role;

-- Le serveur du site (clé secrète) : accès complet, uniquement côté serveur
grant all on all tables in schema public to service_role;
grant all on all routines in schema public to service_role;

-- Personnes connectées (clients et Christophe) : RLS limite chacun à ses données
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.vehicles to authenticated;
grant select, update on public.quote_requests to authenticated;
grant select, insert, update, delete on public.appointments to authenticated;
grant select, insert, update, delete on public.availability_rules to authenticated;
grant select, insert, update, delete on public.blocked_days to authenticated;
grant select, update on public.contact_messages to authenticated;

-- Fonctions utilisées par les règles de sécurité et l'espace client
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.claim_my_requests() to authenticated;

-- Visiteurs anonymes (clé publique) : aucun accès direct aux tables.
-- Le site enregistre les formulaires publics côté serveur avec la clé secrète.

-- =====================================================================
-- DERNIÈRE ÉTAPE (après avoir créé le compte de Christophe dans
-- Authentication → Users → Add user) : exécuter SEULE cette requête
-- en mettant son e-mail de connexion :
--
--   update public.profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'btechmotors4@gmail.com');
-- =====================================================================
