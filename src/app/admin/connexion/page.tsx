import type { Metadata } from "next";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Connexion — espace pro", robots: { index: false } };

export default function Connexion() {
  return (
    <section className="adm adm-login">
      <div className="adm-card">
        <span className="lbl">[ Espace pro ]</span>
        <h1>Connexion</h1>
        <p className="note" style={{ marginBottom: 22 }}>
          Accès réservé à B1 Tech Motors.
        </p>
        <LoginForm />
      </div>
    </section>
  );
}
