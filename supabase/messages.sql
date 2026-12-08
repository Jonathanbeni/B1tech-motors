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
