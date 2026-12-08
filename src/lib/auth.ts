import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

/**
 * Vérifie que la personne connectée est l'administrateur (Christophe).
 * - pas connecté → redirection vers /admin/connexion
 * - connecté mais pas admin → renvoie null (la page affiche « accès refusé »)
 */
export async function getAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/connexion");

  const { data: profile } = await supabase.from("profiles").select("role, prenom, nom").eq("id", user.id).single();
  if (profile?.role !== "admin") return null;

  return { supabase, user, profile };
}
