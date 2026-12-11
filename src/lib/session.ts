import "server-only";
import { redirect } from "next/navigation";
import type { Prefill, Profile, Vehicle } from "./compte";
import { createClient, supabaseConfigured } from "./supabase/server";

/**
 * Client connecté (ou null). Lit les cookies : à appeler DANS un <Suspense>.
 * Le client Supabase renvoyé respecte RLS : il ne voit que les données de cette personne.
 */
export async function getSessionUser() {
  if (!supabaseConfigured) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user ? { supabase, user } : null;
}

/** Pour les pages /compte : redirige vers la connexion si personne n'est connecté */
export async function requireClient() {
  const session = await getSessionUser();
  if (!session) redirect("/compte/connexion");
  return session;
}

export const VEHICLE_COLUMNS = "id, marque, modele, annee, immatriculation, motorisation, kilometrage";
export const PROFILE_COLUMNS = "prenom, nom, telephone, email, adresse, code_postal, ville";

/**
 * Pré-remplissage des formulaires de devis et de rendez-vous pour un client connecté.
 * Renvoie null pour un visiteur anonyme (le formulaire reste vide).
 */
export async function getPrefill(): Promise<Prefill | null> {
  const session = await getSessionUser();
  if (!session) return null;
  const { supabase, user } = session;
  const [{ data: p }, { data: v }] = await Promise.all([
    supabase.from("profiles").select(PROFILE_COLUMNS).eq("id", user.id).maybeSingle(),
    supabase.from("vehicles").select(VEHICLE_COLUMNS).order("created_at"),
  ]);
  const profile = p as Profile | null;
  const vehicles = v as Vehicle[] | null;
  const nom = [profile?.prenom, profile?.nom].filter(Boolean).join(" ");
  const values: Record<string, string> = {
    nom,
    telephone: profile?.telephone ?? "",
    email: profile?.email ?? user.email ?? "",
    ville: profile?.ville ?? "",
    adresse: profile?.adresse ?? "",
  };
  return { values, vehicles: vehicles ?? [] };
}

/**
 * Dans une Server Action : renvoie l'id du client connecté et vérifie que le véhicule
 * choisi lui appartient bien (sinon il est ignoré).
 */
export async function ownerAndVehicle(vehicleId: string | undefined) {
  const session = await getSessionUser();
  if (!session) return { client_id: null, vehicle_id: null };
  let vehicle_id: string | null = null;
  if (vehicleId) {
    const { data } = await session.supabase.from("vehicles").select("id").eq("id", vehicleId).maybeSingle();
    vehicle_id = data?.id ?? null;
  }
  return { client_id: session.user.id, vehicle_id };
}
