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
