import Link from "next/link";
import Image from "next/image";
import ZoneMap from "@/components/ZoneMap";
import { Badges, Faq, GoLink, ServiceCards, Steps, TrustStrip } from "@/components/Sections";
import { photos } from "@/lib/photos";
import { site } from "@/lib/site";

export default function Home() {
  return (
    <>
      {/* ================= HÉROS : grande photo d'intérieur ================= */}
      <section className="hero2">
        <div className="in-w">
          <div className="h2-frame">
            <Image
              className="h2-img"
              src={photos.heroInterieur}
              alt="Intérieur d'une voiture : volant, tableau de bord et console centrale"
              fill
              sizes="(max-width: 1320px) 100vw, 1320px"
              placeholder="blur"
              loading="eager"
              fetchPriority="high"
            />
            <div className="h2-shade" aria-hidden="true" />
            <svg className="h2-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path d="M62 100 C 72 62, 84 36, 100 22" fill="none" stroke="#E5431A" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
            </svg>
            <div className="h2-content">
              <span className="lbl">[ Mécanique automobile à domicile ]</span>
              <h1 className="H">
                Votre garage
                <br />
                <span className="g">vient à vous,</span>
                <br />
                <span className="o">chez vous.</span>
              </h1>
              <p className="sub">
                Particulier ou professionnel, je répare et j&apos;entretiens votre voiture devant chez vous ou sur votre
                lieu de travail. {site.city} et {site.radiusKm} km autour.
              </p>
              <div className="acts">
                <GoLink href="/rendez-vous">Prendre rendez-vous</GoLink>
                <a className="tel" href={site.phoneHref}>
                  <small>Ou appelez-moi</small>
                  {site.phone}
                </a>
              </div>
            </div>
            <p className="h2-corner" aria-hidden="true">
              <span>Ain</span>
              <span>Rhône</span>
              <span>Isère</span>
            </p>
          </div>
        </div>
        <TrustStrip />
      </section>

      {/* ================= À PROPOS + CHIFFRES ================= */}
      <section className="about in-w" aria-labelledby="t-ab">
        <div className="ab">
          <div className="txt">
            <span className="lbl">[ À propos ]</span>
            <h2 className="H" id="t-ab">
              Plus qu&apos;un
              <br />
              <span className="g">garage</span>
              <br />
              <span className="o">mobile</span>
            </h2>
            <p>
              Bonjour, je suis Christophe Bahati, mécanicien de maintenance automobile titulaire du titre
              professionnel. Rigoureux et passionné, je tiens à un service de qualité, clair et honnête : vous voyez
              les réparations se faire, je vous explique ce que je change et pourquoi.
            </p>
            <p>Mon engagement : la qualité d&apos;un garage, avec le confort d&apos;une intervention à votre porte.</p>
            <p className="sig">Christophe</p>
            <Link className="ghost" href="/a-propos">
              Mon parcours <span aria-hidden="true">→</span>
            </Link>
            <p className="est">Titre professionnel · Mécanicien de maintenance automobile</p>
          </div>
          <div className="abr">
          <figure className="pic" style={{ margin: 0 }}>
            <Image src={photos.about} alt="Moteur d'une voiture en cours de contrôle, capot ouvert" fill sizes="(max-width: 700px) 100vw, 45vw" placeholder="blur" />
            <span className="lbl">
              Entretien
              <br />
              Réparation
              <br />À domicile
            </span>
          </figure>
          <div className="nums">
            <dl>
              <div>
                <dt>
                  {site.radiusKm}
                  <span> km</span>
                </dt>
                <dd>autour de {site.city}</dd>
              </div>
              <div>
                <dt>{site.departments.length}</dt>
                <dd>départements : {site.departments.join(", ")}</dd>
              </div>
              <div>
                <dt>
                  0<span> €</span>
                </dt>
                <dd>de frais de remorquage</dd>
              </div>
              <div>
                <dt>
                  100<span> %</span>
                </dt>
                <dd>des travaux sur devis gratuit</dd>
              </div>
            </dl>
          </div>
          </div>
        </div>
      </section>

      {/* ================= PRESTATIONS ================= */}
      <section className="sol in-w" aria-labelledby="t-sol">
        <div className="sol-g">
          <div className="intro">
            <span className="lbl">[ Mes prestations ]</span>
            <h2 className="H" id="t-sol" style={{ marginTop: 20, fontSize: "clamp(34px,3.8vw,58px)" }}>
              Une solution
              <br />
              <span className="g">pour chaque</span>
              <br />
              <span className="g">panne</span>
            </h2>
            <p>
              Toutes marques, avec une valise de diagnostic professionnelle et l&apos;outillage d&apos;un atelier dans
              mon utilitaire. Votre besoin n&apos;est pas dans la liste ? On étudie votre cas ensemble.
            </p>
            <GoLink href="/prestations">Voir toutes les prestations</GoLink>
          </div>
          <ServiceCards />
        </div>
      </section>

      {/* ================= ÉTAPES ================= */}
      <section className="steps" aria-labelledby="t-st">
        <div className="in-w">
          <div className="head">
            <div>
              <span className="lbl">[ Tarifs &amp; devis ]</span>
              <h2 className="H" id="t-st" style={{ marginTop: 20 }}>
                B1 Tech Motors
                <br />
                <span className="g">en 4 étapes</span>
              </h2>
            </div>
            <p>
              Chaque véhicule et chaque panne sont différents. Plutôt que des tarifs génériques incomplets, je vous fais
              un devis précis et gratuit.
            </p>
          </div>
          <Steps />
          <p className="tarif">
            <strong>Devis gratuit avant toute intervention, prix clair et sans surprise.</strong> Aucun travail
            n&apos;est lancé sans votre accord. <Link href="/tarifs">En savoir plus sur les tarifs</Link>
          </p>
        </div>
      </section>

      {/* ================= GARANTIES ================= */}
      <section className="gar in-w" aria-labelledby="t-gar">
        <div className="head">
          <span className="lbl">[ Garantie &amp; confiance ]</span>
          <h2 className="H" id="t-gar" style={{ marginTop: 20, fontSize: "clamp(32px,3.6vw,54px)" }}>
            Du travail <span className="g">propre et</span> <span className="o">honnête</span>
          </h2>
        </div>
        <Badges />
      </section>

      {/* ================= FAQ ================= */}
      <section className="sec light" aria-labelledby="t-faq">
        <div className="in-w two">
          <div>
            <span className="lbl">[ Questions fréquentes ]</span>
            <h2 className="H" id="t-faq" style={{ marginTop: 20, fontSize: "clamp(32px,3.6vw,54px)" }}>
              Vos questions,
              <br />
              <span className="g">mes réponses</span>
            </h2>
            <p className="lead-p" style={{ marginTop: 22 }}>
              Une autre question ? Appelez-moi au <a href={site.phoneHref}>{site.phone}</a>.
            </p>
          </div>
          <Faq />
        </div>
      </section>

      {/* ================= ZONE + CONTACT ================= */}
      <section className="zone" aria-labelledby="t-z">
        <div className="map" aria-hidden="true">
          <ZoneMap />
        </div>
        <div className="zt">
          <span className="lbl">[ Contact &amp; secteur ]</span>
          <h2 className="H" id="t-z" style={{ marginTop: 20, fontSize: "clamp(32px,3.6vw,54px)" }}>
            Un mécanicien
            <br />
            <span className="g">près de</span>
            <br />
            <span className="g">chez vous</span>
          </h2>
          <p>
            J&apos;interviens principalement dans l&apos;Ain, le Rhône et l&apos;Isère. Au-delà de ce secteur,
            demandez-moi : je peux très bien m&apos;adapter.
          </p>
          <ul>
            <li>
              <b>Téléphone</b>
              <a href={site.phoneHref}>{site.phone}</a>
            </li>
            <li>
              <b>E-mail</b>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </li>
            <li>
              <b>Horaires</b>
              <span>
                {site.hours[0].days}, {site.hours[0].time}
                <br />
                {site.hours[1].days} {site.hours[1].time}
              </span>
            </li>
          </ul>
        </div>
        <Link className="cta" href="/rendez-vous">
          <span>
            Réservez
            <br />
            votre créneau
          </span>
          <small>
            <i>→</i>Prendre rendez-vous
          </small>
        </Link>
      </section>
    </>
  );
}
