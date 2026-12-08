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

// =====================================================================
// Agenda (rendez-vous)
// =====================================================================

const APPT_STATUSES = ["demande", "confirme", "annule", "termine"];

/** Change le statut et/ou la note d'un rendez-vous */
export async function updateAppointment(formData: FormData) {
  const admin = await getAdmin();
  if (!admin) return;
  const id = String(formData.get("id") ?? "");
  const statut = String(formData.get("statut") ?? "");
  const note = String(formData.get("note_interne") ?? "").slice(0, 2000);
  if (!id || !APPT_STATUSES.includes(statut)) return;
  await admin.supabase.from("appointments").update({ statut, note_interne: note || null }).eq("id", id);
  refresh();
}

/** Enregistre les horaires de travail (un formulaire pour les 7 jours) */
export async function saveRules(formData: FormData) {
  const admin = await getAdmin();
  if (!admin) return;
  const time = /^([01]\d|2[0-3]):[0-5]\d$/;
  const rows = [1, 2, 3, 4, 5, 6, 7].map((weekday) => ({
    weekday,
    active: formData.get(`active_${weekday}`) === "on",
    start_time: String(formData.get(`start_${weekday}`) ?? "09:30"),
    end_time: String(formData.get(`end_${weekday}`) ?? "17:30"),
  }));
  if (rows.some((r) => !time.test(r.start_time) || !time.test(r.end_time) || r.end_time <= r.start_time)) return;
  await admin.supabase.from("availability_rules").upsert(rows);
  refresh();
}

export async function addBlockedDay(formData: FormData) {
  const admin = await getAdmin();
  if (!admin) return;
  const day = String(formData.get("day") ?? "");
  const reason = String(formData.get("reason") ?? "").slice(0, 200);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return;
  await admin.supabase.from("blocked_days").upsert({ day, reason: reason || null });
  refresh();
}

export async function removeBlockedDay(formData: FormData) {
  const admin = await getAdmin();
  if (!admin) return;
  const day = String(formData.get("day") ?? "");
  await admin.supabase.from("blocked_days").delete().eq("day", day);
  refresh();
}

// =====================================================================
// Messages de contact
// =====================================================================

/** Marque un message comme lu / non lu, ou l'archive */
export async function updateMessage(formData: FormData) {
  const admin = await getAdmin();
  if (!admin) return;
  const id = String(formData.get("id") ?? "");
  const op = String(formData.get("op") ?? "");
  const patch =
    op === "lu" ? { lu: true } : op === "non_lu" ? { lu: false } : op === "archiver" ? { archive: true, lu: true } : op === "restaurer" ? { archive: false } : null;
  if (!id || !patch) return;
  await admin.supabase.from("contact_messages").update(patch).eq("id", id);
  refresh();
}
