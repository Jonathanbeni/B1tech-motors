import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { servicePhotos } from "@/lib/photos";
import { GEAR_PATH } from "@/lib/gear";
import { faq, guarantees, services, site, steps } from "@/lib/site";
import { Arrow, Check, GuaranteeGlyph, ServiceGlyph } from "./Icons";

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
  image,
}: {
  label: string;
  title: React.ReactNode;
  sub?: React.ReactNode;
  crumb: string;
  /** Photo de fond facultative (sinon : engrenage dessiné) */
  image?: StaticImageData;
}) {
  return (
    <section className={`phero${image ? " has-img" : ""}`}>
      {image && <Image className="phero-img" src={image} alt="" fill sizes="100vw" placeholder="blur" loading="eager" />}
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
      {/* Visuel technique (engrenage + cotes) pour habiller la droite de l'en-tête */}
      {!image && (
      <svg className="phero-art" viewBox="-300 -300 600 600" aria-hidden="true">
        <defs>
          <linearGradient id="ph-st" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4A5258" />
            <stop offset=".6" stopColor="#1C2023" />
            <stop offset="1" stopColor="#30373C" />
          </linearGradient>
        </defs>
        <circle r="290" fill="none" stroke="#2C3136" strokeDasharray="3 8" />
        <g className="spin">
          <path d={GEAR_PATH} fill="url(#ph-st)" stroke="#0E1012" strokeWidth="3" />
          <circle r="170" fill="#121416" />
          <circle r="170" fill="none" stroke="#2F353A" strokeWidth="8" />
          <g fill="#0B0C0D">
            <circle cx="0" cy="-110" r="32" />
            <circle cx="104" cy="-34" r="32" />
            <circle cx="64" cy="89" r="32" />
            <circle cx="-64" cy="89" r="32" />
            <circle cx="-104" cy="-34" r="32" />
          </g>
          <circle r="58" fill="#2A3034" />
          <circle r="22" fill="#0B0C0D" />
        </g>
        <path d="M-280 -40 A 290 290 0 0 1 120 -264" fill="none" stroke="#E5431A" strokeWidth="3" />
        <circle cx="-280" cy="-40" r="6" fill="#E5431A" />
      </svg>
      )}
    </section>
  );
}

/** 6 cartes de prestations numérotées */
export function ServiceCards() {
  return (
    <div className="cards">
      {services.map((s, i) => {
        const photo = servicePhotos[s.slug];
        return (
        <Link className={`cd${photo ? " has-img" : ""}`} key={s.slug} href={`/prestations#${s.slug}`} aria-label={`${s.title} : en savoir plus`}>
          {photo && (
            <Image className="cd-img" src={photo.src} alt="" fill sizes="(max-width: 520px) 100vw, (max-width: 1080px) 50vw, 300px" placeholder="blur" />
          )}
          <span className="n">{String(i + 1).padStart(2, "0")}</span>
          <h3>{s.title}</h3>
          <p>{s.short}</p>
          <span className="sp" />
          <span className="ar">
            <Arrow />
          </span>
          {!photo && (
            <span className="pg">
              <ServiceGlyph icon={s.icon} />
            </span>
          )}
        </Link>
        );
      })}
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
          <Link className="btn-w" href="/rendez-vous">
            Prendre rendez-vous <Arrow className="i20" />
          </Link>
          <Link className="btn-k" href="/devis">
            Devis gratuit
          </Link>
          <a className="btn-k" href={site.phoneHref}>
            {site.phone}
          </a>
        </div>
      </div>
    </section>
  );
}

/** Bande d'arguments clés (sous le héros de l'accueil) */
export function TrustStrip() {
  const items = [
    { t: "Toutes marques", d: "Diagnostic multimarque" },
    { t: "Devis gratuit", d: "Avant toute intervention" },
    { t: "Sans remorquage", d: "Je viens à vous" },
    { t: "Paiement simple", d: "Espèces, virement, carte" },
  ];
  return (
    <ul className="trust in-w" aria-label="Points clés">
      {items.map((i) => (
        <li key={i.t}>
          <Check />
          <span>
            <b>{i.t}</b>
            {i.d}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Questions fréquentes (accordéon natif <details>) */
export function Faq() {
  return (
    <div className="faq">
      {faq.map((f) => (
        <details key={f.q}>
          <summary>
            {f.q}
            <span aria-hidden="true" />
          </summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
