import "server-only";
import { SEED_LISTINGS, SEED_SETTINGS } from "./seed";
import { hasSupabase } from "./supabase/env";
import { publicClient } from "./supabase/public";
import type { BusyRange, Listing, SiteSettings } from "./types";
import { splitConfig } from "./site-config";
import { todayRome } from "./dates";

const LISTING_SELECT =
  "*, photos:sito_photos(id,url,alt,sort_order), season_prices:sito_season_prices(id,start_date,end_date,price_cents,min_nights,label)";

function normalize(row: Record<string, unknown>): Listing {
  const l = row as unknown as Listing;
  return {
    ...l,
    amenities: l.amenities ?? [],
    photos: [...(l.photos ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    season_prices: [...(l.season_prices ?? [])].sort((a, b) => a.start_date.localeCompare(b.start_date)),
  };
}

export async function getListings(): Promise<Listing[]> {
  if (!hasSupabase()) return SEED_LISTINGS.filter((l) => l.published);
  const { data, error } = await publicClient()
    .from("sito_listings")
    .select(LISTING_SELECT)
    .eq("published", true)
    .order("sort_order");
  if (error) throw error;
  return (data ?? []).map(normalize);
}

export async function getListing(slug: string): Promise<Listing | null> {
  if (!hasSupabase()) return SEED_LISTINGS.find((l) => l.slug === slug && l.published) ?? null;
  const { data, error } = await publicClient()
    .from("sito_listings")
    .select(LISTING_SELECT)
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) throw error;
  return data ? normalize(data) : null;
}

export async function getSettings(): Promise<SiteSettings> {
  if (!hasSupabase()) return SEED_SETTINGS;
  const { data } = await publicClient().from("sito_settings").select("*").eq("id", 1).maybeSingle();
  if (!data) return SEED_SETTINGS;
  const { tax, site } = splitConfig(data.tourist_tax);
  return { ...SEED_SETTINGS, ...data, tourist_tax: tax, site };
}

/** Busy date ranges from today on (bookings from Booking.com, manual bookings, blocks). Only dates are public. */
export async function getBusy(listingId: string): Promise<BusyRange[]> {
  if (!hasSupabase()) return demoBusy();
  const { data, error } = await publicClient().rpc("sito_busy_dates", { p_listing: listingId, p_from: todayRome() });
  if (error) throw error;
  return (data ?? []) as BusyRange[];
}

export async function getBusyMany(ids: string[]): Promise<Record<string, BusyRange[]>> {
  const out: Record<string, BusyRange[]> = {};
  await Promise.all(ids.map(async (id) => (out[id] = await getBusy(id))));
  return out;
}

function demoBusy(): BusyRange[] {
  // A couple of fake bookings so the preview calendar shows how busy days look.
  const t = todayRome();
  const [y, m] = t.split("-").map(Number);
  const mm = (k: number) => {
    const d = new Date(Date.UTC(y, m - 1 + k, 1));
    return d.toISOString().slice(0, 7);
  };
  return [
    { start_date: `${mm(1)}-05`, end_date: `${mm(1)}-09` },
    { start_date: `${mm(1)}-20`, end_date: `${mm(1)}-24` },
  ];
}
