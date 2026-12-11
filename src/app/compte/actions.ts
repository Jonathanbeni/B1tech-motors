"use server";

import { refresh } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  fieldErrors,
  passwordRule,
  profileSchema,
  safeNext,
  signUpSchema,
  vehicleSchema,
  type FormState,
} from "@/lib/compte";
import { requireClient } from "@/lib/session";
import { site } from "@/lib/site";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";

const NOT_READY: FormState = {
  ok: false,
  message: `Les comptes clients ne sont pas encore activés. Appelez le ${site.phone}.`,
};

/** Adresse du site vue par le navigateur (pour les liens envoyés par e-mail) */
async function origin() {
  const h = await headers();
  return h.get("origin") ?? site.url;
}

const text = (fd: FormData, k: string) => String(fd.get(k) ?? "");

// ---------------------------------------------------------------------
// Inscription, connexion, mot de passe
// ---------------------------------------------------------------------

export async function signUp(_prev: FormState, fd: FormData): Promise<FormState> {
  const values = Object.fromEntries(["prenom", "nom", "telephone", "email"].map((k) => [k, text(fd, k)]));
  if (!supabaseConfigured) return { ...NOT_READY, values };

  const parsed = signUpSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    return { ok: false, values, errors: fieldErrors(parsed.error.issues), message: "Merci de corriger les champs indiqués." };
  }
  const { email, password, prenom, nom, telephone } = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { prenom, nom, telephone },
      emailRedirectTo: `${await origin()}/auth/confirm?next=/compte`,
    },
  });

  if (error) {
    console.error("Inscription impossible :", error.message);
    if (error.code === "weak_password") {
      return { ok: false, values, errors: { password: "Mot de passe trop simple : mélangez lettres et chiffres." } };
    }
    if (error.code === "over_email_send_rate_limit") {
      return { ok: false, values, message: "Trop d'inscriptions en peu de temps. Réessayez dans une heure." };
    }
    return { ok: false, values, message: `L'inscription n'a pas abouti. Réessayez, ou appelez le ${site.phone}.` };
  }

  // Confirmation par e-mail désactivée dans Supabase : la personne est déjà connectée
  if (data.session) redirect("/compte");

  // Même message si l'adresse a déjà un compte : on ne révèle pas qui est client
  return {
    ok: true,
    message: `Un e-mail de confirmation vient d'être envoyé à ${email}. Cliquez sur le lien qu'il contient pour activer votre compte (pensez à regarder dans les spams).`,
  };
}

export async function signInClient(_prev: FormState, fd: FormData): Promise<FormState> {
  const values = { email: text(fd, "email") };
  if (!supabaseConfigured) return { ...NOT_READY, values };
  const email = values.email.trim();
  const password = text(fd, "password");
  if (!email || !password) return { ok: false, values, message: "Renseignez votre e-mail et votre mot de passe." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "email_not_confirmed") {
      return { ok: false, values, message: "Votre adresse n'est pas encore confirmée : cliquez sur le lien reçu par e-mail." };
    }
    return { ok: false, values, message: "E-mail ou mot de passe incorrect." };
  }
  redirect(safeNext(text(fd, "next")));
}

export async function forgotPassword(_prev: FormState, fd: FormData): Promise<FormState> {
  const values = { email: text(fd, "email") };
  if (!supabaseConfigured) return { ...NOT_READY, values };
  const parsed = z.email("Adresse e-mail invalide.").safeParse(values.email.trim());
  if (!parsed.success) return { ok: false, values, errors: { email: "Adresse e-mail invalide." } };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: `${await origin()}/auth/confirm?next=/compte/nouveau-mot-de-passe`,
  });
  if (error) console.error("Lien de réinitialisation non envoyé :", error.message);
  // Toujours le même message : on ne révèle pas si l'adresse a un compte
  return {
    ok: true,
    message: `Si un compte existe pour ${parsed.data}, un lien pour choisir un nouveau mot de passe vient d'y être envoyé.`,
  };
}

export async function updatePassword(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await requireClient();
  const password = passwordRule.safeParse(text(fd, "password"));
  if (!password.success) return { ok: false, errors: { password: password.error.issues[0].message } };
  if (password.data !== text(fd, "confirm")) return { ok: false, errors: { confirm: "Les deux mots de passe ne sont pas identiques." } };

  const { error } = await supabase.auth.updateUser({ password: password.data });
  if (error) {
    if (error.code === "same_password") return { ok: false, errors: { password: "Choisissez un mot de passe différent de l'ancien." } };
    if (error.code === "weak_password") return { ok: false, errors: { password: "Mot de passe trop simple : mélangez lettres et chiffres." } };
    console.error("Mot de passe non modifié :", error.message);
    return { ok: false, message: "Le mot de passe n'a pas pu être modifié. Réessayez." };
  }
  redirect("/compte?mdp=ok");
}

export async function signOutClient() {
  if (supabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}

// ---------------------------------------------------------------------
// Profil
// ---------------------------------------------------------------------

export async function updateProfile(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase, user } = await requireClient();
  const values = Object.fromEntries(["prenom", "nom", "telephone", "adresse", "code_postal", "ville"].map((k) => [k, text(fd, k)]));
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, values, errors: fieldErrors(parsed.error.issues), message: "Merci de corriger les champs indiqués." };
  }
  const d = parsed.data;
  const { error } = await supabase
    .from("profiles")
    .update({
      prenom: d.prenom,
      nom: d.nom,
      telephone: d.telephone,
      adresse: d.adresse ?? null,
      code_postal: d.code_postal ?? null,
      ville: d.ville ?? null,
    })
    .eq("id", user.id);
  if (error) {
    console.error("Profil non enregistré :", error.message);
    return { ok: false, values, message: "Vos informations n'ont pas pu être enregistrées. Réessayez." };
  }
  refresh();
  return { ok: true, values, message: "Vos informations sont enregistrées." };
}

// ---------------------------------------------------------------------
// Véhicules
// ---------------------------------------------------------------------

const VEHICLE_FIELDS = ["id", "marque", "modele", "annee", "immatriculation", "motorisation", "kilometrage"];

export async function saveVehicle(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await requireClient();
  const values = Object.fromEntries(VEHICLE_FIELDS.map((k) => [k, text(fd, k)]));
  const parsed = vehicleSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, values, errors: fieldErrors(parsed.error.issues), message: "Merci de corriger les champs indiqués." };
  }
  const { id, ...d } = parsed.data;
  const row = {
    marque: d.marque,
    modele: d.modele,
    annee: d.annee ?? null,
    immatriculation: d.immatriculation || null,
    motorisation: d.motorisation ?? null,
    kilometrage: d.kilometrage ?? null,
  };
  // RLS : un client ne peut créer ou modifier que SES véhicules
  const { error } = id
    ? await supabase.from("vehicles").update(row).eq("id", id)
    : await supabase.from("vehicles").insert(row);
  if (error) {
    console.error("Véhicule non enregistré :", error.message);
    return { ok: false, values, message: "Le véhicule n'a pas pu être enregistré. Réessayez." };
  }
  refresh();
  return { ok: true, message: id ? "Véhicule mis à jour." : "Véhicule ajouté." };
}

export async function deleteVehicle(fd: FormData) {
  const { supabase } = await requireClient();
  const id = z.uuid().safeParse(text(fd, "id"));
  if (!id.success) return;
  await supabase.from("vehicles").delete().eq("id", id.data);
  refresh();
}
