"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "../actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, {});
  return (
    <form className="form" action={action} style={{ gridTemplateColumns: "1fr" }}>
      {state.error && (
        <p className="ok" role="alert" style={{ borderColor: "#B3261E" }}>
          {state.error}
        </p>
      )}
      <div className="field">
        <label htmlFor="email">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="field">
        <label htmlFor="password">Mot de passe</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <div className="submit">
        <button type="submit" disabled={pending}>
          {pending ? "Connexion…" : "Se connecter →"}
        </button>
      </div>
    </form>
  );
}
