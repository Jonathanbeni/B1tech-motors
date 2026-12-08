import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Version de démonstration : on interdit l'indexation tant que le site n'est pas officiellement lancé
  if (!site.indexable) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/compte"] },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
