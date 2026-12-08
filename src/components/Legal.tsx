import { PageHero } from "./Sections";

/** Champ à compléter, bien visible tant qu'il n'est pas rempli */
export function Todo({ children }: { children: React.ReactNode }) {
  return <span className="todo">À compléter : {children}</span>;
}

export function LegalPage({ title, crumb, children }: { title: string; crumb: string; children: React.ReactNode }) {
  return (
    <>
      <PageHero crumb={crumb} label="Informations légales" title={<span>{title}</span>} />
      <section className="sec light">
        <div className="in-w legal">
          <p className="warn">
            Modèle à compléter et à faire relire (comptable, juriste ou modèle officiel) avant la mise en ligne.
          </p>
          {children}
        </div>
      </section>
    </>
  );
}
