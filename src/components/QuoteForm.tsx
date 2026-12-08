"use client";

import { useEffect, useRef, useState } from "react";
import { services, site } from "@/lib/site";

type Errors = Partial<Record<string, string>>;

/**
 * Formulaire de demande de devis.
 *
 * ÉTAPE 1 (actuelle) : à l'envoi, ouvre la messagerie du visiteur avec un e-mail pré-rempli
 * adressé à Christophe.
 * ÉTAPE 2 (à faire) : remplacer `handleSubmit` par une Server Action qui enregistre la demande
 * dans Supabase (table quote_requests) et envoie un e-mail via Resend.
 */
export default function QuoteForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const selectRef = useRef<HTMLSelectElement>(null);

  // Pré-sélectionne la prestation si on arrive depuis /prestations (?prestation=freinage)
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("prestation");
    if (p && selectRef.current && services.some((s) => s.slug === p)) selectRef.current.value = p;
  }, []);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();

    const errs: Errors = {};
    if (!v("nom")) errs.nom = "Indiquez votre nom.";
    if (!/^(\+33|0)[1-9](\s?\d{2}){4}$/.test(v("telephone").replace(/[.\-]/g, " ").replace(/\s+/g, " ")))
      errs.telephone = "Numéro de téléphone français attendu (ex. 06 12 34 56 78).";
    if (v("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) errs.email = "Adresse e-mail invalide.";
    if (!v("marque")) errs.marque = "Indiquez la marque.";
    if (!v("modele")) errs.modele = "Indiquez le modèle.";
    if (v("description").length < 10) errs.description = "Décrivez votre besoin en quelques mots.";
    if (!f.get("consent")) errs.consent = "Merci d'accepter pour que je puisse vous recontacter.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`);
      first?.focus();
      return;
    }

    const prest = services.find((s) => s.slug === v("prestation"))?.title ?? "Autre / je ne sais pas";
    const body = [
      `Nom : ${v("nom")}`,
      `Téléphone : ${v("telephone")}`,
      `E-mail : ${v("email") || "—"}`,
      `Véhicule : ${v("marque")} ${v("modele")} ${v("annee")}`.trim(),
      `Prestation : ${prest}`,
      `Adresse d'intervention : ${v("ville") || "—"}`,
      `Date souhaitée : ${v("date") || "—"}`,
      "",
      v("description"),
    ].join("\n");
    const subject = `Demande de devis — ${v("marque")} ${v("modele")}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  const field = (name: string, label: string, opts: { required?: boolean; full?: boolean; type?: string; auto?: string; ph?: string } = {}) => (
    <div className={`field${opts.full ? " full" : ""}`}>
      <label htmlFor={name}>
        {label} {opts.required && <i aria-hidden="true">*</i>}
      </label>
      <input
        id={name}
        name={name}
        type={opts.type ?? "text"}
        autoComplete={opts.auto}
        placeholder={opts.ph}
        required={opts.required}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `${name}-err` : undefined}
      />
      {errors[name] && (
        <span className="err" id={`${name}-err`}>
          {errors[name]}
        </span>
      )}
    </div>
  );

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <fieldset>
        <legend>Vos coordonnées</legend>
        {field("nom", "Nom et prénom", { required: true, auto: "name" })}
        {field("telephone", "Téléphone", { required: true, type: "tel", auto: "tel", ph: "06 12 34 56 78" })}
        {field("email", "E-mail", { type: "email", auto: "email" })}
        {field("ville", "Ville d'intervention", { auto: "address-level2", ph: "Bourg-en-Bresse" })}
      </fieldset>

      <fieldset>
        <legend>Votre véhicule</legend>
        {field("marque", "Marque", { required: true, ph: "Renault" })}
        {field("modele", "Modèle", { required: true, ph: "Clio IV" })}
        {field("annee", "Année", { type: "number", ph: "2016" })}
        <div className="field">
          <label htmlFor="prestation">Prestation</label>
          <select id="prestation" name="prestation" ref={selectRef} defaultValue="">
            <option value="">Autre / je ne sais pas</option>
            {services.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.title}
              </option>
            ))}
          </select>
        </div>
      </fieldset>

      <fieldset>
        <legend>Votre besoin</legend>
        <div className="field full">
          <label htmlFor="description">
            Description <i aria-hidden="true">*</i>
          </label>
          <textarea
            id="description"
            name="description"
            placeholder="Ex. : bruit au freinage à l'avant depuis une semaine, voyant moteur allumé…"
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={errors.description ? "description-err" : undefined}
          />
          {errors.description && (
            <span className="err" id="description-err">
              {errors.description}
            </span>
          )}
        </div>
        {field("date", "Date souhaitée pour l'intervention", { type: "date" })}
      </fieldset>

      <label className="consent">
        <input type="checkbox" name="consent" aria-invalid={errors.consent ? true : undefined} />
        <span>
          J&apos;accepte que mes informations soient utilisées pour traiter ma demande de devis.{" "}
          <a href="/confidentialite">Politique de confidentialité</a>
          {errors.consent && (
            <span className="err" style={{ display: "block" }}>
              {errors.consent}
            </span>
          )}
        </span>
      </label>

      <div className="submit">
        <button type="submit">Envoyer ma demande →</button>
        <span className="note">Devis gratuit et sans engagement. Pour une urgence, appelez le {site.phone}.</span>
      </div>

      {sent && (
        <p className="ok" role="status">
          Votre messagerie s&apos;est ouverte avec la demande pré-remplie : il ne reste qu&apos;à l&apos;envoyer. Si
          rien ne s&apos;est ouvert, écrivez à <a href={`mailto:${site.email}`}>{site.email}</a> ou appelez le{" "}
          {site.phone}.
        </p>
      )}
    </form>
  );
}
