import { GoLink } from "@/components/Sections";

export default function NotFound() {
  return (
    <section className="phero nf">
      <div className="in-w">
        <span className="lbl">[ Erreur 404 ]</span>
        <h1 className="H" style={{ marginTop: 20 }}>
          Cette page
          <br />
          <span className="g">est en panne</span>
        </h1>
        <p className="sub" style={{ margin: "24px auto 34px" }}>
          La page demandée n&apos;existe pas ou a été déplacée.
        </p>
        <GoLink href="/">Retour à l&apos;accueil</GoLink>
      </div>
    </section>
  );
}
