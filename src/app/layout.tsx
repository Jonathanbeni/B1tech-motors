import type { Metadata, Viewport } from "next";

// Polices hébergées avec le site (pas d'appel à Google : plus rapide et conforme RGPD)
import "@fontsource/archivo/300.css";
import "@fontsource/archivo/400.css";
import "@fontsource/archivo/500.css";
import "@fontsource/archivo/600.css";
import "@fontsource/archivo/700.css";
import "@fontsource/exo-2/800-italic.css";
import "@fontsource/exo-2/900-italic.css";
import "@fontsource/kaushan-script/400.css";
import "./globals.css";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "B1 Tech Motors — Mécanicien automobile à domicile, Bourg-en-Bresse",
    template: "%s | B1 Tech Motors",
  },
  description:
    "Christophe Bahati, mécanicien automobile itinérant : entretien, réparation et diagnostic à domicile dans l'Ain, le Rhône et l'Isère. Devis gratuit au 06 32 43 09 03.",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "B1 Tech Motors",
  },
  icons: { icon: "/favicon.svg" },
  robots: site.indexable ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0E1012",
};

// Données structurées pour Google (fiche « garage automobile » locale)
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "AutoRepair",
  name: site.name,
  founder: site.owner,
  telephone: "+33632430903",
  email: site.email,
  url: site.url,
  address: { "@type": "PostalAddress", addressLocality: site.city, postalCode: site.postalCode, addressCountry: "FR" },
  areaServed: site.departments.map((d) => ({ "@type": "AdministrativeArea", name: d })),
  openingHours: "Mo-Fr 09:30-17:30",
  paymentAccepted: "Cash, Bank transfer, Credit card",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" data-scroll-behavior="smooth">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <Header />
        <main id="contenu">{children}</main>
        <Footer />
        <Reveal />
      </body>
    </html>
  );
}
