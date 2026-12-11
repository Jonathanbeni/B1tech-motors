"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import type { FormState, Profile, Vehicle } from "@/lib/compte";
import {
  forgotPassword,
  saveVehicle,
  signInClient,
  signUp,
  updatePassword,
  updateProfile,
} from "./actions";

/**
 * Formulaires de l'espace client (connexion, inscription, profil, véhicules…).
 * Chacun envoie ses données à une Server Action de ./actions.ts.
 */

const initial: FormState = {};

type FieldProps = {
  name: string;
  label: string;
  state: FormState;
  defaultValue?: string;
  type?: string;
  auto?: string;
  ph?: string;
  req?: boolean;
  full?: boolean;
  hint?: string;
  inputMode?: "numeric" | "tel" | "email" | "text";
  /** préfixe des id HTML quand plusieurs formulaires identiques sont sur la page */
  idPrefix?: string;
};

function Field({ name, label, state, defaultValue, type = "text", auto, ph, req, full, hint, inputMode, idPrefix = "" }: FieldProps) {
  const err = state.errors?.[name];
  const id = idPrefix + name;
  const showHint = hint && !err; // l'erreur remplace l'aide
  const ids = [showHint && `${id}-hint`, err && `${id}-err`].filter(Boolean).join(" ");
  return (
    <div className={`field${full ? " full" : ""}`}>
      <label htmlFor={id}>
        {label} {req && <i aria-hidden="true">*</i>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={auto}
        placeholder={ph}
        required={req}
        inputMode={inputMode}
        defaultValue={state.values?.[name] ?? defaultValue ?? ""}
        aria-invalid={err ? true : undefined}
        aria-describedby={ids || undefined}
      />
      {showHint && (
        <span className="hint" id={`${id}-hint`}>
          {hint}
        </span>
      )}
      {err && (
        <span className="err" id={`${id}-err`}>
          {err}
        </span>
      )}
    </div>
  );
}

function Message({ state }: { state: FormState }) {
  if (!state.message) return null;
  return state.ok ? (
    <p className="ok" role="status">
      {state.message}
    </p>
  ) : (
    <p className="ok bad" role="alert">
      {state.message}
    </p>
  );
}

/** Place le curseur sur le premier champ en erreur */
function useFocusError(state: FormState) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const first = Object.keys(state.errors ?? {})[0];
    if (first) ref.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }, [state.errors]);
  return ref;
}

// ---------------------------------------------------------------------

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action, pending] = useActionState(signInClient, initial);
  return (
    <form className="form one" action={action}>
      {notice && !state.message && (
        <p className="ok bad" role="alert">
          {notice}
        </p>
      )}
      <Message state={state} />
      <input type="hidden" name="next" value={next ?? ""} />
      <Field name="email" label="E-mail" type="email" auto="email" state={state} req full />
      <Field name="password" label="Mot de passe" type="password" auto="current-password" state={state} req full />
      <p className="cpt-aside">
        <Link href="/compte/mot-de-passe-oublie">Mot de passe oublié ?</Link>
      </p>
      <div className="submit">
        <button type="submit" disabled={pending}>
          {pending ? "Connexion…" : "Se connecter →"}
        </button>
      </div>
    </form>
  );
}

export function SignupForm() {
  const [state, action, pending] = useActionState(signUp, initial);
  const ref = useFocusError(state);
  if (state.ok) {
    return (
      <div className="ok" role="status">
        <strong className="ok-title">Vérifiez votre boîte mail</strong>
        {state.message}
      </div>
    );
  }
  return (
    <form ref={ref} className="form" action={action} noValidate>
      <Message state={state} />
      <Field name="prenom" label="Prénom" auto="given-name" state={state} req />
      <Field name="nom" label="Nom" auto="family-name" state={state} req />
      <Field name="telephone" label="Téléphone" type="tel" auto="tel" ph="06 12 34 56 78" state={state} req full />
      <Field name="email" label="E-mail" type="email" auto="email" state={state} req full />
      <Field
        name="password"
        label="Mot de passe"
        type="password"
        auto="new-password"
        hint="8 caractères minimum."
        state={state}
        req
        full
      />
      <label className="consent">
        <input type="checkbox" name="consent" aria-invalid={state.errors?.consent ? true : undefined} />
        <span>
          J&apos;accepte que mes informations soient conservées pour gérer mes devis, rendez-vous et factures.{" "}
          <a href="/confidentialite">Politique de confidentialité</a>
          {state.errors?.consent && <span className="err">{state.errors.consent}</span>}
        </span>
      </label>
      <div className="submit">
        <button type="submit" disabled={pending}>
          {pending ? "Création…" : "Créer mon compte →"}
        </button>
      </div>
    </form>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState(forgotPassword, initial);
  if (state.ok) return <Message state={state} />;
  return (
    <form className="form one" action={action} noValidate>
      <Message state={state} />
      <Field name="email" label="E-mail de votre compte" type="email" auto="email" state={state} req full />
      <div className="submit">
        <button type="submit" disabled={pending}>
          {pending ? "Envoi…" : "Recevoir le lien →"}
        </button>
      </div>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, initial);
  const ref = useFocusError(state);
  return (
    <form ref={ref} className="form one" action={action} noValidate>
      <Message state={state} />
      <Field name="password" label="Nouveau mot de passe" type="password" auto="new-password" hint="8 caractères minimum." state={state} req full />
      <Field name="confirm" label="Confirmez le mot de passe" type="password" auto="new-password" state={state} req full />
      <div className="submit">
        <button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer →"}
        </button>
      </div>
    </form>
  );
}

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, action, pending] = useActionState(updateProfile, initial);
  const ref = useFocusError(state);
  const d = (k: keyof Profile) => profile[k] ?? "";
  return (
    <form ref={ref} className="form" action={action} noValidate>
      <Message state={state} />
      <fieldset>
        <legend>Vos coordonnées</legend>
        <Field name="prenom" label="Prénom" auto="given-name" defaultValue={d("prenom")} state={state} req />
        <Field name="nom" label="Nom" auto="family-name" defaultValue={d("nom")} state={state} req />
        <Field name="telephone" label="Téléphone" type="tel" auto="tel" defaultValue={d("telephone")} state={state} req />
        <div className="field">
          <label htmlFor="email-ro">E-mail de connexion</label>
          <input id="email-ro" type="email" value={d("email")} readOnly aria-describedby="email-ro-hint" />
          <span className="hint" id="email-ro-hint">
            Pour changer d&apos;adresse, contactez-moi.
          </span>
        </div>
      </fieldset>
      <fieldset>
        <legend>Adresse d&apos;intervention habituelle</legend>
        <Field name="adresse" label="Adresse" auto="street-address" defaultValue={d("adresse")} state={state} full />
        <Field name="code_postal" label="Code postal" auto="postal-code" inputMode="numeric" defaultValue={d("code_postal")} state={state} />
        <Field name="ville" label="Ville" auto="address-level2" defaultValue={d("ville")} state={state} />
      </fieldset>
      <div className="submit">
        <button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer →"}
        </button>
      </div>
    </form>
  );
}

export function VehicleForm({ vehicle }: { vehicle?: Vehicle }) {
  const [state, action, pending] = useActionState(saveVehicle, initial);
  const ref = useFocusError(state);
  const p = vehicle ? `v-${vehicle.id.slice(0, 8)}-` : "new-";
  const d = (k: keyof Vehicle) => (vehicle?.[k] == null ? "" : String(vehicle[k]));
  // Les identifiants HTML doivent être uniques : un préfixe par formulaire
  const f = (name: keyof Vehicle, label: string, o: Partial<FieldProps> = {}) => (
    <Field idPrefix={p} name={name} label={label} defaultValue={d(name)} state={state} {...o} />
  );
  return (
    <form ref={ref} className="form" action={action} noValidate>
      <Message state={state} />
      {vehicle && <input type="hidden" name="id" value={vehicle.id} />}
      {f("marque", "Marque", { req: true, ph: "Renault" })}
      {f("modele", "Modèle", { req: true, ph: "Clio IV" })}
      {f("annee", "Année", { inputMode: "numeric", ph: "2016" })}
      {f("immatriculation", "Immatriculation", { ph: "AB-123-CD" })}
      {f("motorisation", "Motorisation", { ph: "1.5 dCi 90 ch" })}
      {f("kilometrage", "Kilométrage", { inputMode: "numeric", ph: "120 000" })}
      <div className="submit">
        <button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : vehicle ? "Enregistrer les modifications →" : "Ajouter ce véhicule →"}
        </button>
      </div>
    </form>
  );
}

