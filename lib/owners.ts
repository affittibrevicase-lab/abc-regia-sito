import type { Lang } from "./types";

/** The coast we work on, from east to west. */
export const OWNER_TOWNS = [
  "Varazze",
  "Celle Ligure",
  "Albisola Superiore",
  "Albissola Marina",
  "Savona",
  "Vado Ligure",
  "Bergeggi",
  "Spotorno",
  "Noli",
  "Finale Ligure",
  "Borgio Verezzi",
  "Pietra Ligure",
  "Loano",
];

export const OWNER_SERVICES = ["gestione", "home-staging", "entrambi"] as const;
export type OwnerService = (typeof OWNER_SERVICES)[number];

/** Pages and files of the owner part. They can be opened to everyone while the guest site still asks for the password (proxy.ts). */
export const isOwnerPath = (path: string) => /^\/(it|en|ru)\/proprietari(\/|$)/.test(path) || path.startsWith("/owners/") || path === "/api/proprietari";

export const ownersUrl = (lang: Lang, path = "") => `/${lang}/proprietari${path}`;

// ---------- Calculator ----------

/** May to September. */
export const SEASON_NIGHTS = 153;
const STAY_NIGHTS = 5;
const CLEANING_CENTS = 8000;
const PORTAL = 0.2;

export type Estimate = { gross: number; cleaning: number; portal: number; net: number };

/** What is left before taxes, bills and our fee (the pages must say so), in cents: plain arithmetic on the owner's own numbers, not a forecast. */
export function estimateSeason(nightCents: number, nights: number): Estimate {
  const gross = nightCents * nights;
  const cleaning = Math.min(gross, Math.ceil(nights / STAY_NIGHTS) * CLEANING_CENTS);
  const portal = Math.min(gross - cleaning, Math.round(gross * PORTAL));
  return { gross, cleaning, portal, net: gross - cleaning - portal };
}

/** The last result on the calculator, sent along with the request form on the same page. */
export const lastEstimate: { cents: number | null; bedrooms: number | null } = { cents: null, bedrooms: null };
