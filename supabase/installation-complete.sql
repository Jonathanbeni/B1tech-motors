-- =====================================================================
-- B1 Tech Motors — INSTALLATION COMPLÈTE DE LA BASE DE DONNÉES
-- Supabase → SQL Editor → New query → coller TOUT ce fichier → Run
-- Peut être relancé sans risque (ne supprime aucune donnée).
-- =====================================================================


-- #####################################################################
-- 1/3 — Profils, administrateur, demandes de devis  (source : supabase/schema.sql)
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
-- 2/3 — Rendez-vous en ligne  (source : supabase/rendez-vous.sql)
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
-- 3/3 — Messages de contact  (source : supabase/messages.sql)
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


-- =====================================================================
-- DERNIÈRE ÉTAPE (après avoir créé le compte de Christophe dans
-- Authentication → Users → Add user) : exécuter SEULE cette requête
-- en mettant son e-mail de connexion :
--
--   update public.profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'btechmotors4@gmail.com');
-- =====================================================================
