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
