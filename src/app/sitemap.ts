import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

const pages = ["", "/a-propos", "/prestations", "/tarifs", "/zone-intervention", "/galerie", "/contact", "/devis", "/rendez-vous"];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((p) => ({
    url: `${site.url}${p}`,
    changeFrequency: "monthly",
    priority: p === "" ? 1 : 0.7,
  }));
}
