"use client";

import { useActionState, useEffect, useRef } from "react";
import { submitQuote } from "@/app/devis/actions";
import { prefillDefaults, type Prefill } from "@/lib/compte";
import type { QuoteFormState } from "@/lib/quotes";
import { services, site } from "@/lib/site";
import AccountHint from "./AccountHint";
import VehiclePicker from "./VehiclePicker";

const initial: QuoteFormState = { ok: false };

/**
 * Formulaire de demande de devis.
 * L'envoi passe par la Server Action `submitQuote` (src/app/devis/actions.ts) :
 * validation, enregistrement dans Supabase, e-mail à Christophe.
 * Client connecté (prefill) : coordonnées et véhicule pré-remplis, demande rattachée à son compte.
 */
export default function QuoteForm({ prefill }: { prefill?: Prefill | null }) {
  const [state, action, pending] = useActionState(submitQuote, initial);
  const selectRef = useRef<HTMLSelectElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  // Après une erreur : les valeurs saisies ; sinon celles du compte client (s'il est connecté)
  const v = state.values ?? prefillDefaults(prefill);
  const err = state.errors ?? {};

  // Pré-sélectionne la prestation si on arrive depuis /prestations (?prestation=freinage)
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("prestation");
    if (p && selectRef.current && !state.values && services.some((s) => s.slug === p)) selectRef.current.value = p;
  }, [state.values]);

  // Place le curseur sur le premier champ en erreur
  useEffect(() => {
    const first = Object.keys(state.errors ?? {})[0];
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }, [state.errors]);

  if (state.ok) {
    return (
      <div className="ok" role="status">
        <strong style={{ display: "block", fontSize: 20, marginBottom: 6 }}>Demande envoyée</strong>
        {state.message}
        <br />
        Pour une urgence : <a href={site.phoneHref}>{site.phone}</a>
      </div>
    );
  }

  const describe = (name: string) => (err[name] ? { "aria-invalid": true, "aria-describedby": `${name}-err` } : {});
  const errEl = (name: string) =>
    err[name] ? (
      <span className="err" id={`${name}-err`}>
        {err[name]}
      </span>
    ) : null;

  const field = (
    name: string,
    label: string,
    o: { required?: boolean; type?: string; auto?: string; ph?: string } = {},
  ) => (
    <div className="field">
      <label htmlFor={name}>
        {label} {o.required && <i aria-hidden="true">*</i>}
      </label>
      <input
        id={name}
        name={name}
        type={o.type ?? "text"}
        autoComplete={o.auto}
        placeholder={o.ph}
        required={o.required}
        defaultValue={v[name] ?? ""}
        {...describe(name)}
      />
      {errEl(name)}
    </div>
  );

  return (
    <form ref={formRef} className="form" action={action} noValidate>
      {state.message && !state.ok && (
        <p className="ok" role="alert" style={{ borderColor: "#B3261E" }}>
          {state.message}
        </p>
      )}

      {/* Piège à robots : invisible pour les visiteurs */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }}>
        <label htmlFor="site_web">Ne pas remplir</label>
        <input id="site_web" name="site_web" tabIndex={-1} autoComplete="off" />
      </div>

      {/* prefill : undefined = inconnu (chargement / comptes inactifs), null = visiteur anonyme */}
      {prefill !== undefined && <AccountHint connected={prefill !== null} next="/devis" />}

      <fieldset>
        <legend>Vos coordonnées</legend>
        {field("nom", "Nom et prénom", { required: true, auto: "name" })}
        {field("telephone", "Téléphone", { required: true, type: "tel", auto: "tel", ph: "06 12 34 56 78" })}
        {field("email", "E-mail", { type: "email", auto: "email" })}
        {field("ville", "Ville d'intervention", { auto: "address-level2", ph: "Bourg-en-Bresse" })}
      </fieldset>

      <fieldset>
        <legend>Votre véhicule</legend>
        {prefill && <VehiclePicker vehicles={prefill.vehicles} defaultId={v.vehicle_id} />}
        {field("marque", "Marque", { required: true, ph: "Renault" })}
        {field("modele", "Modèle", { required: true, ph: "Clio IV" })}
        {field("annee", "Année", { type: "number", ph: "2016" })}
        <div className="field">
          <label htmlFor="prestation">Prestation</label>
          <select id="prestation" name="prestation" ref={selectRef} defaultValue={v.prestation ?? ""} {...describe("prestation")}>
            <option value="">Autre / je ne sais pas</option>
            {services.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.title}
              </option>
            ))}
          </select>
          {errEl("prestation")}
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
            defaultValue={v.description ?? ""}
            {...describe("description")}
          />
          {errEl("description")}
        </div>
        {field("date_souhaitee", "Date souhaitée pour l'intervention", { type: "date" })}
      </fieldset>

      <label className="consent">
        <input type="checkbox" name="consent" {...describe("consent")} />
        <span>
          J&apos;accepte que mes informations soient utilisées pour traiter ma demande de devis.{" "}
          <a href="/confidentialite">Politique de confidentialité</a>
          {errEl("consent")}
        </span>
      </label>

      <div className="submit">
        <button type="submit" disabled={pending}>
          {pending ? "Envoi en cours…" : "Envoyer ma demande →"}
        </button>
        <span className="note">Devis gratuit et sans engagement. Pour une urgence, appelez le {site.phone}.</span>
      </div>
    </form>
  );
}
