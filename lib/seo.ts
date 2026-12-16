import { LANGS } from "./i18n";
import { SITE_URL } from "./site";

/** canonical + hreflang links for a path below /[lang] (e.g. "/appartamenti"). */
export function alternates(lang: string, path: string) {
  return {
    canonical: `${SITE_URL}/${lang}${path}`,
    languages: Object.fromEntries([...LANGS.map((l) => [l, `${SITE_URL}/${l}${path}`]), ["x-default", `${SITE_URL}/it${path}`]]),
  };
}
