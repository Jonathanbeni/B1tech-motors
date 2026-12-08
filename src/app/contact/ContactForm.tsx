"use client";

import { useActionState } from "react";
import { site } from "@/lib/site";
import { sendMessage, type ContactState } from "./actions";

const initial: ContactState = { ok: false };

export default function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, initial);
  const v = state.values ?? {};
  const err = state.errors ?? {};

  if (state.ok) {
    return (
      <div className="bk-done" role="status">
        <span className="lbl">[ Message envoyé ]</span>
        <h2>Merci !</h2>
        <p>{state.message}</p>
        <p>
          Pour une urgence : <a href={site.phoneHref}>{site.phone}</a>
        </p>
      </div>
    );
  }

  const describe = (n: string) => (err[n] ? { "aria-invalid": true, "aria-describedby": `${n}-err` } : {});
  const errEl = (n: string) =>
    err[n] ? (
      <span className="err" id={`${n}-err`}>
        {err[n]}
      </span>
    ) : null;
  const field = (n: string, label: string, o: { req?: boolean; type?: string; auto?: string; ph?: string; full?: boolean } = {}) => (
    <div className={`field${o.full ? " full" : ""}`}>
      <label htmlFor={`c-${n}`}>
        {label} {o.req && <i aria-hidden="true">*</i>}
      </label>
      <input id={`c-${n}`} name={n} type={o.type ?? "text"} autoComplete={o.auto} placeholder={o.ph} defaultValue={v[n] ?? ""} {...describe(n)} />
      {errEl(n)}
    </div>
  );

  return (
    <form className="form" action={action} noValidate>
      {state.message && (
        <p className="ok" role="alert" style={{ borderColor: "#B3261E" }}>
          {state.message}
        </p>
      )}
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }}>
        <label htmlFor="c-site_web">Ne pas remplir</label>
        <input id="c-site_web" name="site_web" tabIndex={-1} autoComplete="off" />
      </div>
      {field("nom", "Nom et prénom", { req: true, auto: "name" })}
      {field("telephone", "Téléphone", { type: "tel", auto: "tel", ph: "06 12 34 56 78" })}
      {field("email", "E-mail", { type: "email", auto: "email" })}
      {field("sujet", "Sujet", { ph: "Ex. : question sur un entretien" })}
      <div className="field full">
        <label htmlFor="c-message">
          Message <i aria-hidden="true">*</i>
        </label>
        <textarea id="c-message" name="message" defaultValue={v.message ?? ""} {...describe("message")} />
        {errEl("message")}
      </div>
      <label className="consent">
        <input type="checkbox" name="consent" {...describe("consent")} />
        <span>
          J&apos;accepte que mes informations soient utilisées pour répondre à mon message.{" "}
          <a href="/confidentialite">Politique de confidentialité</a>
          {errEl("consent")}
        </span>
      </label>
      <div className="submit">
        <button type="submit" disabled={pending}>
          {pending ? "Envoi…" : "Envoyer le message →"}
        </button>
        <span className="note">Téléphone ou e-mail : au moins l&apos;un des deux pour vous répondre.</span>
      </div>
    </form>
  );
}
