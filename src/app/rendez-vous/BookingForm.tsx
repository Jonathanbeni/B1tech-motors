"use client";

import { useActionState, useState } from "react";
import AccountHint from "@/components/AccountHint";
import VehiclePicker from "@/components/VehiclePicker";
import type { Day } from "@/lib/booking";
import { prefillDefaults, type Prefill } from "@/lib/compte";
import { services, site } from "@/lib/site";
import { bookAppointment, type BookingState } from "./actions";

const initial: BookingState = { ok: false };

/**
 * Réservation en 3 temps : jour → créneau → coordonnées.
 * Les jours et créneaux sont des boutons radio (accessibles au clavier).
 */
export default function BookingForm({ days, prefill }: { days: Day[]; prefill?: Prefill | null }) {
  const [state, action, pending] = useActionState(bookAppointment, initial);
  // Après une erreur : les valeurs saisies ; sinon celles du compte client (s'il est connecté)
  const v = state.values ?? prefillDefaults(prefill);
  const err = state.errors ?? {};
  const initialDay = days.find((d) => d.slots.some((s) => s.start === v.slot))?.date ?? days[0]?.date ?? "";
  const [day, setDay] = useState(initialDay);
  const [slot, setSlot] = useState(v.slot ?? "");
  const current = days.find((d) => d.date === day);
  const chosen = current?.slots.find((s) => s.start === slot);

  if (state.ok) {
    return (
      <div className="bk-done" role="status">
        <span className="lbl">[ Demande enregistrée ]</span>
        <h2>Merci !</h2>
        <p>{state.message}</p>
        <p>
          Pour toute question : <a href={site.phoneHref}>{site.phone}</a>
        </p>
      </div>
    );
  }

  if (!days.length) {
    return (
      <div className="bk-done">
        <h2>Aucun créneau en ligne pour le moment</h2>
        <p>
          L&apos;agenda en ligne est complet pour les prochaines semaines. Appelez le <a href={site.phoneHref}>{site.phone}</a>
          : on trouvera une solution ensemble.
        </p>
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
  const field = (name: string, label: string, o: { req?: boolean; type?: string; auto?: string; ph?: string; full?: boolean } = {}) => (
    <div className={`field${o.full ? " full" : ""}`}>
      <label htmlFor={name}>
        {label} {o.req && <i aria-hidden="true">*</i>}
      </label>
      <input id={name} name={name} type={o.type ?? "text"} autoComplete={o.auto} placeholder={o.ph} required={o.req} defaultValue={v[name] ?? ""} {...describe(name)} />
      {errEl(name)}
    </div>
  );

  return (
    <form className="bk" action={action} noValidate>
      {state.message && (
        <p className="ok" role="alert" style={{ borderColor: "#B3261E" }}>
          {state.message}
        </p>
      )}
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }}>
        <label htmlFor="site_web">Ne pas remplir</label>
        <input id="site_web" name="site_web" tabIndex={-1} autoComplete="off" />
      </div>

      {/* 1. Jour */}
      <fieldset className="bk-step">
        <legend>
          <b>1</b> Choisissez un jour
        </legend>
        <div className="bk-days" role="radiogroup" aria-label="Jour">
          {days.map((d) => {
            const [wd, num, month] = d.label.split(" ");
            return (
              <label key={d.date} className={`bk-day${d.date === day ? " on" : ""}`}>
                <input
                  type="radio"
                  name="jour"
                  value={d.date}
                  checked={d.date === day}
                  onChange={() => {
                    setDay(d.date);
                    setSlot("");
                  }}
                />
                <span className="wd">{wd.slice(0, 3)}.</span>
                <span className="num">{num}</span>
                <span className="mo">{month}</span>
                <span className="cnt">
                  {d.slots.length} créneau{d.slots.length > 1 ? "x" : ""}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* 2. Créneau */}
      <fieldset className="bk-step">
        <legend>
          <b>2</b> Choisissez un créneau{current ? ` — ${current.label}` : ""}
        </legend>
        <div className="bk-slots" role="radiogroup" aria-label="Créneau">
          {current?.slots.map((s) => (
            <label key={s.start} className={`bk-slot${s.start === slot ? " on" : ""}`}>
              <input type="radio" name="slot" value={s.start} checked={s.start === slot} onChange={() => setSlot(s.start)} {...describe("slot")} />
              <b>{s.label}</b>
              <span>→ {s.endLabel}</span>
            </label>
          ))}
        </div>
        {errEl("slot")}
      </fieldset>

      {/* 3. Coordonnées */}
      <fieldset className="bk-step">
        <legend>
          <b>3</b> Vos informations
        </legend>
        <div className="form">
          {prefill !== undefined && <AccountHint connected={prefill !== null} next="/rendez-vous" />}
          {field("nom", "Nom et prénom", { req: true, auto: "name" })}
          {field("telephone", "Téléphone", { req: true, type: "tel", auto: "tel", ph: "06 12 34 56 78" })}
          {field("email", "E-mail (pour recevoir la confirmation)", { type: "email", auto: "email" })}
          {field("ville", "Ville", { req: true, auto: "address-level2", ph: "Bourg-en-Bresse" })}
          {field("adresse", "Adresse de l'intervention", { req: true, auto: "street-address", ph: "N° et rue, ou lieu de travail", full: true })}
          {prefill && <VehiclePicker vehicles={prefill.vehicles} defaultId={v.vehicle_id} />}
          {field("marque", "Marque", { req: true, ph: "Peugeot" })}
          {field("modele", "Modèle", { req: true, ph: "308" })}
          {field("annee", "Année", { type: "number", ph: "2018" })}
          <div className="field">
            <label htmlFor="prestation">Prestation</label>
            <select id="prestation" name="prestation" defaultValue={v.prestation ?? ""}>
              <option value="">Autre / je ne sais pas</option>
              {services.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>
          <div className="field full">
            <label htmlFor="description">
              Votre besoin <i aria-hidden="true">*</i>
            </label>
            <textarea id="description" name="description" placeholder="Ex. : vidange + filtres, voyant de frein allumé…" defaultValue={v.description ?? ""} {...describe("description")} />
            {errEl("description")}
          </div>
          <label className="consent">
            <input type="checkbox" name="consent" {...describe("consent")} />
            <span>
              J&apos;accepte que mes informations soient utilisées pour organiser l&apos;intervention.{" "}
              <a href="/confidentialite">Politique de confidentialité</a>
              {errEl("consent")}
            </span>
          </label>
        </div>
      </fieldset>

      {/* Récapitulatif + envoi */}
      <div className="bk-bar">
        <p>
          {chosen && current ? (
            <>
              <span className="lbl">Votre créneau</span>
              <b>
                {current.label} · {chosen.label} – {chosen.endLabel}
              </b>
            </>
          ) : (
            <span className="note">Choisissez un jour et un créneau.</span>
          )}
        </p>
        <button type="submit" disabled={pending || !chosen}>
          {pending ? "Envoi…" : "Demander ce rendez-vous →"}
        </button>
      </div>
      <p className="note">
        Le rendez-vous est confirmé par Christophe par téléphone ou par e-mail. Prévoyez un emplacement accessible pour
        votre voiture et le véhicule atelier.
      </p>
    </form>
  );
}
