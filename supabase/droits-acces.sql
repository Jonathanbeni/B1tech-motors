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
