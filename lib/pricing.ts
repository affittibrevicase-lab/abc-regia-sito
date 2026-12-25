import { addDays, nightsBetween } from "./dates";
import type { BusyRange, Listing, Promo, SiteSettings } from "./types";
import { overlaps } from "./dates";

export type Quote = {
  nights: number;
  nightly: { date: string; cents: number }[];
  stay_cents: number;
  cleaning_cents: number;
  discount_cents: number;
  promo_code: string | null;
  tourist_tax_cents: number;
  tourist_tax_known: boolean;
  total_cents: number;
  booking_compare_cents: number; // estimated price on Booking for the same stay
  min_nights: number;
};

export type QuoteError = "dates" | "min_nights" | "busy" | "guests";

/** The part of an apartment that prices a stay. */
export type Bookable = Pick<Listing, "id" | "slug" | "name" | "comune" | "max_guests" | "base_price_cents" | "cleaning_fee_cents" | "min_nights" | "season_prices">;
export type PriceSettings = Pick<SiteSettings, "tourist_tax" | "direct_discount_bps">;

export function nightlyPrice(listing: Bookable, date: string): { cents: number; min: number } {
  const sp = listing.season_prices.find((p) => p.start_date <= date && date <= p.end_date);
  return { cents: sp?.price_cents ?? listing.base_price_cents, min: sp?.min_nights ?? listing.min_nights };
}

export function isRangeFree(busy: BusyRange[], checkin: string, checkout: string): boolean {
  return !busy.some((b) => overlaps(checkin, checkout, b.start_date, b.end_date));
}

export function computeQuote(
  listing: Bookable,
  settings: PriceSettings,
  busy: BusyRange[],
  input: { checkin: string; checkout: string; adults: number; children: number; childrenAges?: number[] },
  promo: Promo | null,
): { ok: true; quote: Quote } | { ok: false; error: QuoteError; min_nights?: number } {
  const nights = nightsBetween(input.checkin, input.checkout);
  if (!(nights > 0) || nights > 365) return { ok: false, error: "dates" };
  const guests = input.adults + input.children;
  if (input.adults < 1 || guests > listing.max_guests) return { ok: false, error: "guests" };

  const nightly: Quote["nightly"] = [];
  let minNights = listing.min_nights;
  for (let i = 0; i < nights; i++) {
    const date = addDays(input.checkin, i);
    const p = nightlyPrice(listing, date);
    if (i === 0) minNights = p.min;
    nightly.push({ date, cents: p.cents });
  }
  if (nights < minNights) return { ok: false, error: "min_nights", min_nights: minNights };
  if (!isRangeFree(busy, input.checkin, input.checkout)) return { ok: false, error: "busy" };

  const stay = nightly.reduce((s, n) => s + n.cents, 0);
  const discount = promo ? Math.round((stay * promo.discount_bps) / 10000) : 0;

  const tax = settings.tourist_tax[listing.comune];
  let taxCents = 0;
  const taxKnown = !!tax && tax.cents_per_person_night > 0;
  if (taxKnown && tax) {
    const exemptAge = tax.exempt_under_age ?? 0;
    const ages = input.childrenAges ?? [];
    // Children without a stated age are counted as exempt only if an exemption age exists.
    const taxedChildren = exemptAge > 0 ? ages.filter((a) => a >= exemptAge).length : input.children;
    const taxed = input.adults + taxedChildren;
    taxCents = taxed * Math.min(nights, tax.max_nights || nights) * tax.cents_per_person_night;
  }

  const total = stay - discount + listing.cleaning_fee_cents + taxCents;
  const d = settings.direct_discount_bps;
  const compare = d > 0 && d < 10000 ? Math.round((stay + listing.cleaning_fee_cents) / (1 - d / 10000)) : 0;

  return {
    ok: true,
    quote: {
      nights,
      nightly,
      stay_cents: stay,
      cleaning_cents: listing.cleaning_fee_cents,
      discount_cents: discount,
      promo_code: promo?.code ?? null,
      tourist_tax_cents: taxCents,
      tourist_tax_known: taxKnown,
      total_cents: total,
      booking_compare_cents: compare,
      min_nights: minNights,
    },
  };
}

export function eur(cents: number, lang = "it"): string {
  const loc = lang === "ru" ? "ru-RU" : lang === "en" ? "en-IE" : "it-IT";
  return new Intl.NumberFormat(loc, {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}
