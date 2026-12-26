import { LANGS } from "./i18n";
import { SITE_URL } from "./site";

/** canonical + hreflang links for a path below /[lang] (e.g. "/appartamenti"). `langs` = languages the page exists in. */
export function alternates(lang: string, path: string, langs = LANGS) {
  return {
    canonical: `${SITE_URL}/${lang}${path}`,
    languages: Object.fromEntries([...langs.map((l) => [l, `${SITE_URL}/${l}${path}`]), ["x-default", `${SITE_URL}/${langs.includes("it") ? "it" : langs[0]}${path}`]]),
  };
}
