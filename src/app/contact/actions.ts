"use server";

import { Resend } from "resend";
import { z } from "zod";
import { site } from "@/lib/site";
import { createAdminClient, supabaseConfigured } from "@/lib/supabase/server";

export type ContactState = {
  ok: boolean;
  message?: string;
  errors?: Partial<Record<string, string>>;
  values?: Record<string, string>;
};

const phoneFR = /^(?:\+33\s?|0)[1-9](?:[\s.-]?\d{2}){4}$/;
const opt = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);

const schema = z
  .object({
    nom: z.string().trim().min(2, "Indiquez votre nom.").max(120),
    telephone: z.preprocess(opt, z.string().trim().regex(phoneFR, "Numéro de téléphone français attendu.").optional()),
    email: z.preprocess(opt, z.email("Adresse e-mail invalide.").max(200).optional()),
    sujet: z.preprocess(opt, z.string().trim().max(120).optional()),
    message: z.string().trim().min(10, "Votre message est un peu court.").max(4000),
    consent: z.literal("on", { error: "Merci d'accepter pour que je puisse vous répondre." }),
  })
  .refine((d) => d.telephone || d.email, { path: ["telephone"], message: "Laissez au moins un téléphone ou un e-mail pour que je puisse vous répondre." });

const FIELDS = ["nom", "telephone", "email", "sujet", "message"];

/** Enregistre le message et prévient Christophe par e-mail */
export async function sendMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const values = Object.fromEntries(FIELDS.map((k) => [k, String(formData.get(k) ?? "")]));
  if (String(formData.get("site_web") ?? "") !== "") return { ok: true, message: "Merci, votre message a bien été envoyé." };

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0] ?? "form")] ??= i.message;
    return { ok: false, errors, values, message: "Merci de corriger les champs indiqués." };
  }
  const { consent: _c, ...data } = parsed.data;
  void _c;

  let saved = false;
  if (supabaseConfigured) {
    const { error } = await createAdminClient().from("contact_messages").insert(data);
    if (error) console.error("Message non enregistré :", error.message);
    else saved = true;
  }

  let mailed = false;
  if (process.env.RESEND_API_KEY) {
    try {
      const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
        from: process.env.RESEND_FROM ?? "B1 Tech Motors <onboarding@resend.dev>",
        to: process.env.QUOTE_NOTIFY_TO ?? site.email,
        replyTo: data.email,
        subject: `Nouveau message${data.sujet ? ` — ${data.sujet}` : ""} (${data.nom})`,
        text: [
          `De : ${data.nom}`,
          `Téléphone : ${data.telephone ?? "—"}`,
          `E-mail : ${data.email ?? "—"}`,
          "",
          data.message,
          "",
          saved ? `Tous les messages : ${site.url}/admin/messages` : "",
        ].join("\n"),
      });
      mailed = !error;
      if (error) console.error("E-mail non envoyé :", error.message);
    } catch (e) {
      console.error("E-mail non envoyé :", e);
    }
  }

  if (!saved && !mailed) {
    return {
      ok: false,
      values,
      message: `L'envoi en ligne n'est pas encore activé. Appelez le ${site.phone} ou écrivez à ${site.email}.`,
    };
  }
  return { ok: true, message: "Merci ! Votre message a bien été envoyé. Christophe vous répond rapidement." };
}
