import type { SiteConfig } from "./site-config";

export type Lang = "it" | "en" | "ru";
export type I18nText = Partial<Record<Lang, string>>;

export type Comune = "Savona" | "Albisola Superiore" | "Albissola Marina";

export type Photo = { id?: string; url: string; alt?: I18nText; sort_order: number };

export type SeasonPrice = {
  id?: string;
  start_date: string; // YYYY-MM-DD inclusive
  end_date: string; // YYYY-MM-DD inclusive
  price_cents: number;
  min_nights: number | null;
  label: string | null;
};

export type Listing = {
  id: string;
  slug: string;
  published: boolean;
  name: string;
  comune: Comune;
  address: string | null;
  lat: number | null;
  lng: number | null;
  sqm: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  max_guests: number;
  sea_distance_m: number | null;
  cin: string | null;
  citra: string | null;
  title: I18nText;
  summary: I18nText;
  description: I18nText;
  amenities: string[];
  house_rules: I18nText;
  base_price_cents: number;
  cleaning_fee_cents: number;
  min_nights: number;
  checkin_time: string;
  checkout_time: string;
  video_url: string | null;
  booking_url: string | null;
  sort_order: number;
  photos: Photo[];
  season_prices: SeasonPrice[];
};

export type TouristTax = { cents_per_person_night: number; max_nights: number; exempt_under_age: number };

export type SiteSettings = {
  contact_email: string;
  whatsapp: string | null;
  phone: string | null;
  direct_discount_bps: number; // no longer shown: a comparison needs real Booking prices, not a formula
  tourist_tax: Partial<Record<Comune, TouristTax>>;
  company_name: string;
  company_vat: string | null;
  notify_email: string | null; // where requests arrive; empty = contact_email
  site: SiteConfig;
};

export type BusyRange = { start_date: string; end_date: string }; // end = checkout day (exclusive)

export type Promo = { code: string; discount_bps: number; description: string | null };
