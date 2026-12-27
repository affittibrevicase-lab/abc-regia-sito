import type { MetadataRoute } from "next";
import { getOwnerPosts, getPosts } from "@/lib/blog";
import { hasLang, postPath } from "@/lib/blog-text";
import { getListings } from "@/lib/data";
import { LANGS, PLACES } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [listings, posts, tips] = await Promise.all([getListings(), getPosts(), getOwnerPosts()]);
  const paths = [
    "",
    "/appartamenti",
    "/affitti-lunghi",
    "/amici",
    "/proprietari",
    "/proprietari/home-staging",
    ...(tips.length ? ["/proprietari/consigli"] : []),
    "/contatti",
    ...(posts.length ? ["/blog"] : []),
    ...Object.keys(PLACES).map((p) => `/luoghi/${p}`),
    ...listings.map((l) => `/appartamenti/${l.slug}`),
  ];
  const pages: MetadataRoute.Sitemap = paths.map((p) => ({
    url: `${SITE_URL}/it${p}`,
    changeFrequency: "weekly",
    priority: p === "" ? 1 : p.startsWith("/appartamenti/") ? 0.9 : 0.6,
    alternates: { languages: Object.fromEntries(LANGS.map((l) => [l, `${SITE_URL}/${l}${p}`])) },
  }));
  const articles: MetadataRoute.Sitemap = [...posts, ...tips].flatMap((p) => {
    const urls = LANGS.filter((l) => hasLang(p, l)).map((l) => [l, `${SITE_URL}/${l}${postPath(p)}`]);
    return urls.length ? [{ url: urls[0][1], lastModified: p.updated_at, changeFrequency: "monthly", priority: 0.7, alternates: { languages: Object.fromEntries(urls) } }] : [];
  });
  return [...pages, ...articles];
}

export const revalidate = 300;
