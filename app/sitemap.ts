import type { MetadataRoute } from "next";
import { getListings } from "@/lib/data";
import { LANGS, PLACES } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const listings = await getListings();
  const paths = [
    "",
    "/appartamenti",
    "/affitti-lunghi",
    "/amici",
    "/proprietari",
    "/contatti",
    ...Object.keys(PLACES).map((p) => `/luoghi/${p}`),
    ...listings.map((l) => `/appartamenti/${l.slug}`),
  ];
  return paths.map((p) => ({
    url: `${SITE_URL}/it${p}`,
    changeFrequency: "weekly",
    priority: p === "" ? 1 : p.startsWith("/appartamenti/") ? 0.9 : 0.6,
    alternates: { languages: Object.fromEntries(LANGS.map((l) => [l, `${SITE_URL}/${l}${p}`])) },
  }));
}

export const revalidate = 300;
