"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { STATUSES } from "@/lib/quotes";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";

export type LoginState = { error?: string };

/** Connexion au back-office (e-mail + mot de passe Supabase) */
export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!supabaseConfigured) return { error: "Supabase n'est pas encore configuré (voir .env.local)." };
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Renseignez votre e-mail et votre mot de passe." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "E-mail ou mot de passe incorrect." };
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/connexion");
}

/** Change le statut et/ou la note interne d'une demande */
export async function updateQuote(formData: FormData) {
  const admin = await getAdmin();
  if (!admin) return;

  const id = String(formData.get("id") ?? "");
  const statut = String(formData.get("statut") ?? "");
  const note = String(formData.get("note_interne") ?? "").slice(0, 2000);
  if (!id || !STATUSES.some((s) => s.value === statut)) return;

  // Le client « utilisateur » respecte RLS : seule la politique admin autorise cette mise à jour.
  await admin.supabase.from("quote_requests").update({ statut, note_interne: note || null }).eq("id", id);
  refresh();
}
