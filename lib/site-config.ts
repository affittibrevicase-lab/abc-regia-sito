import type { I18nText } from "./types";

/** What the manager sets for the guest site in /admin/vetrina, /admin/inverno and /admin/impostazioni. */
export type HomeConfig = {
  /** Photo and caption of the window on the home page. x = which part of the photo shows, 0 (left) – 100 (right). */
  window?: { photo: string | null; label: I18nText; x: number };
  /** Let by the month in winter. Missing = yes. */
  winter?: boolean;
  month_price_cents?: number | null;
};
export type SiteConfig = {
  logo: { url: string; w: number; h: number } | null;
  /** MM-DD, inclusive: between these days the home page opens on winter rentals. */
  winter_from: string;
  winter_to: string;
  homes: Record<string, HomeConfig>; // by listing id
};

export const DEFAULT_CONFIG: SiteConfig = { logo: null, winter_from: "09-15", winter_to: "01-31", homes: {} };

// The config lives under this key of sito_settings.tourist_tax, the only free-form (JSONB) column of the settings row:
// new columns need SQL run by hand in Supabase. Every writer of tourist_tax must keep the key.
const KEY = "_site";

export function splitConfig(stored: unknown): { tax: Record<string, unknown>; site: SiteConfig } {
  const { [KEY]: site, ...tax } = (stored ?? {}) as Record<string, unknown>;
  return { tax, site: { ...DEFAULT_CONFIG, ...(site as Partial<SiteConfig> | undefined) } };
}

export const joinConfig = (tax: Record<string, unknown>, site: SiteConfig) => ({ ...tax, [KEY]: site });

export const isWinterHome = (site: SiteConfig, id: string) => site.homes[id]?.winter !== false;
