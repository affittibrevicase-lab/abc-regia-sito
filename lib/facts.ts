import type { Lang, Listing } from "./types";
import { t } from "./i18n";
import { eur } from "./pricing";

const LOCALE: Record<Lang, string> = { it: "it-IT", en: "en-GB", ru: "ru-RU" };

/** "20 м до моря", "3,5 км до моря"; null while the distance is not filled in. */
export function seaLabel(l: Pick<Listing, "sea_distance_m">, lang: Lang): string | null {
  const m = l.sea_distance_m;
  if (m == null) return null;
  const km = m >= 1000;
  const n = new Intl.NumberFormat(LOCALE[lang], { maximumFractionDigits: 1 }).format(km ? m / 1000 : m);
  if (lang === "ru") return `${n} ${km ? "км" : "м"} до моря`;
  return `${n} ${km ? "km" : "m"} ${lang === "it" ? "dal mare" : "to the sea"}`;
}

/** "до 4 гостей" */
export function guestsLabel(l: Pick<Listing, "max_guests">, lang: Lang): string {
  const n = l.max_guests;
  if (lang === "ru") return `до ${n} ${n === 1 ? "гостя" : "гостей"}`;
  if (lang === "it") return n === 1 ? "1 ospite" : `fino a ${n} ospiti`;
  return n === 1 ? "1 guest" : `up to ${n} guests`;
}

/** "1 спальня", "2 спальни" */
export function bedroomsLabel(l: Pick<Listing, "bedrooms">, lang: Lang): string | null {
  const n = l.bedrooms;
  if (n == null) return null;
  if (lang === "ru") return `${n} ${n === 1 ? "спальня" : n >= 2 && n <= 4 ? "спальни" : "спален"}`;
  if (lang === "it") return `${n} ${n === 1 ? "camera" : "camere"}`;
  return `${n} ${n === 1 ? "bedroom" : "bedrooms"}`;
}

/** What the nightly price leaves out: by consumer law the guest sees it next to the price, not only in the final sum. */
export function extraCosts(l: Pick<Listing, "cleaning_fee_cents">, lang: Lang): string {
  const d = t(lang);
  return [l.cleaning_fee_cents > 0 && d.extra_cleaning.replace("{c}", eur(l.cleaning_fee_cents, lang)), d.extra_tax].filter(Boolean).join(". ") + ".";
}
