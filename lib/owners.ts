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
/** The higher of our two fees, so that the result is never better than the contract. */
const FEE = 0.25;

export type Estimate = { gross: number; cleaning: number; portal: number; fee: number; net: number };

/** What is left for the owner before taxes and bills, in cents: plain arithmetic on the owner's own numbers, not a forecast. */
export function estimateSeason(nightCents: number, nights: number): Estimate {
  const gross = nightCents * nights;
  const cleaning = Math.min(gross, Math.ceil(nights / STAY_NIGHTS) * CLEANING_CENTS);
  const portal = Math.min(gross - cleaning, Math.round(gross * PORTAL));
  const fee = Math.round((gross - cleaning - portal) * FEE);
  return { gross, cleaning, portal, fee, net: gross - cleaning - portal - fee };
}

/** The last result on the calculator, sent along with the request form on the same page. */
export const lastEstimate: { cents: number | null; bedrooms: number | null } = { cents: null, bedrooms: null };
