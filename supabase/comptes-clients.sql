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
