import Link from "next/link";
import { guarantees, services, site, steps } from "@/lib/site";
import { Arrow, GuaranteeGlyph, ServiceGlyph } from "./Icons";

/** Bouton rond rouge avec flèche + libellé */
export function GoLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link className="go" href={href}>
      <i>
        <Arrow />
      </i>
      {children}
    </Link>
  );
}

/** En-tête des pages intérieures */
export function PageHero({
  label,
  title,
  sub,
  crumb,
}: {
  label: string;
  title: React.ReactNode;
  sub?: React.ReactNode;
  crumb: string;
}) {
  return (
    <section className="phero">
      <div className="in-w">
        <p className="crumb">
          <Link href="/">Accueil</Link>
          <span aria-hidden="true">/</span>
          <span>{crumb}</span>
        </p>
        <span className="lbl">[ {label} ]</span>
        <h1 className="H">{title}</h1>
        {sub && <p className="sub">{sub}</p>}
      </div>
    </section>
  );
}

/** 6 cartes de prestations numérotées */
export function ServiceCards() {
  return (
    <div className="cards">
      {services.map((s, i) => (
        <Link className="cd" key={s.slug} href={`/prestations#${s.slug}`} aria-label={`${s.title} : en savoir plus`}>
          <span className="n">{String(i + 1).padStart(2, "0")}</span>
          <h3>{s.title}</h3>
          <p>{s.short}</p>
          <span className="sp" />
          <span className="ar">
            <Arrow />
          </span>
          <span className="pg">
            <ServiceGlyph icon={s.icon} />
          </span>
        </Link>
      ))}
    </div>
  );
}

/** Les 4 étapes (cartes ardoise, chiffres cerclés) */
export function Steps() {
  return (
    <ol className="st">
      {steps.map((s, i) => (
        <li key={s.title}>
          <div className="c">{i + 1}</div>
          <h3>{s.title}</h3>
          <p>{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

/** Pastilles rondes rouges « garanties » */
export function Badges() {
  return (
    <ul className="badges">
      {guarantees.map((g) => (
        <li key={g.label}>
          <GuaranteeGlyph icon={g.icon} />
          {g.label}
        </li>
      ))}
    </ul>
  );
}

/** Bande rouge d'appel à l'action, en bas des pages intérieures */
export function CtaBand({ title = "Une panne, un entretien à prévoir ?" }: { title?: string }) {
  return (
    <section className="cta-band" aria-label="Contact rapide">
      <div className="in-w">
        <h2>{title}</h2>
        <div className="acts">
          <Link className="btn-w" href="/devis">
            Demander un devis gratuit <Arrow className="i20" />
          </Link>
          <a className="btn-k" href={site.phoneHref}>
            {site.phone}
          </a>
        </div>
      </div>
    </section>
  );
}
