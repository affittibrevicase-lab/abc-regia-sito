import "server-only";
import { requireAdmin } from "./admin-auth";
import { SEED_LISTINGS, SEED_SETTINGS } from "./seed";
import { splitConfig } from "./site-config";
import type { Listing, SiteSettings } from "./types";

export type AdminListing = Listing & { ical_import_url: string | null; ical_export_token: string | null; ical_last_sync: string | null; ical_last_error: string | null; house_id: string | null };
export type Request = {
  id: string;
  listing_id: string | null;
  kind: "breve" | "lungo";
  checkin: string | null;
  checkout: string | null;
  adults: number;
  children: number;
  full_name: string;
  email: string;
  phone: string;
  language: string;
  message: string | null;
  source: string | null;
  invited_by: string | null;
  promo_code: string | null;
  total_cents: number | null;
  status: "nuova" | "contattata" | "confermata" | "rifiutata" | "annullata";
  admin_notes: string | null;
  created_at: string;
};
export type Block = { id: string; listing_id: string; start_date: string; end_date: string; source: string; guest_name: string | null; note: string | null };
export type PromoRow = { code: string; description: string | null; discount_bps: number; valid_from: string | null; valid_to: string | null; active: boolean; uses: number };

const SELECT = "*, photos:sito_photos(id,url,alt,sort_order), season_prices:sito_season_prices(id,start_date,end_date,price_cents,min_nights,label)";

const demoListing = (l: Listing): AdminListing => ({ ...l, ical_import_url: null, ical_export_token: null, ical_last_sync: null, ical_last_error: null, house_id: null });

export async function adminListings(): Promise<AdminListing[]> {
  const db = await requireAdmin();
  if (!db) return SEED_LISTINGS.map(demoListing);
  const { data, error } = await db.from("sito_listings").select(SELECT).order("sort_order");
  if (error) throw error;
  return (data ?? []).map(sortChildren);
}

export async function adminListing(id: string): Promise<AdminListing | null> {
  const db = await requireAdmin();
  if (!db) {
    const l = SEED_LISTINGS.find((x) => x.id === id);
    return l ? demoListing(l) : null;
  }
  const { data } = await db.from("sito_listings").select(SELECT).eq("id", id).maybeSingle();
  return data ? sortChildren(data) : null;
}

function sortChildren(row: Record<string, unknown>): AdminListing {
  const l = row as unknown as AdminListing;
  return {
    ...l,
    photos: [...(l.photos ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    season_prices: [...(l.season_prices ?? [])].sort((a, b) => a.start_date.localeCompare(b.start_date)),
  };
}

export async function adminRequests(): Promise<Request[]> {
  const db = await requireAdmin();
  if (!db) {
    return [
      {
        id: "demo-1", listing_id: "seed-casa-balbi", kind: "breve", checkin: "2027-07-10", checkout: "2027-07-17", adults: 2, children: 1,
        full_name: "Marco Rossi (esempio)", email: "marco@example.com", phone: "+39 333 000 0000", language: "it", message: "Possiamo portare il cane?",
        source: "Facebook", invited_by: null, promo_code: null, total_cents: 78000, status: "nuova", admin_notes: null, created_at: new Date().toISOString(),
      },
    ];
  }
  const { data, error } = await db.from("sito_requests").select("*").order("created_at", { ascending: false }).limit(300);
  if (error) throw error;
  return data as Request[];
}

export async function adminBlocks(listingId: string): Promise<Block[]> {
  const db = await requireAdmin();
  if (!db) return [];
  const { data, error } = await db.from("sito_blocks").select("*").eq("listing_id", listingId).order("start_date");
  if (error) throw error;
  return data as Block[];
}

export async function adminPromos(): Promise<PromoRow[]> {
  const db = await requireAdmin();
  if (!db) return [
    { code: "BENTORNATO", description: "Ospite che ritorna", discount_bps: 1200, valid_from: null, valid_to: null, active: true, uses: 0 },
    { code: "AMICO", description: "Consigliato da un amico", discount_bps: 500, valid_from: null, valid_to: null, active: true, uses: 0 },
  ];
  const { data, error } = await db.from("sito_promo_codes").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data as PromoRow[];
}

export async function adminSettings(): Promise<SiteSettings> {
  const db = await requireAdmin();
  if (!db) return SEED_SETTINGS;
  const { data, error } = await db.from("sito_settings").select("*").eq("id", 1).single();
  if (error) throw error;
  const { tax, site } = splitConfig(data.tourist_tax);
  return { ...SEED_SETTINGS, ...data, tourist_tax: tax, site };
}

export type OwnerLead = { id: string; full_name: string; phone: string | null; email: string | null; comune: string | null; bedrooms: number | null; estimate_cents: number | null; message: string | null; created_at: string };

/** Requests from the pages for owners. */
export async function adminOwnerLeads(): Promise<OwnerLead[]> {
  const db = await requireAdmin();
  if (!db)
    return [{ id: "demo-1", full_name: "Anna Bianchi (esempio)", phone: "+39 333 000 0000", email: null, comune: "Varazze", bedrooms: 2, estimate_cents: 450000, message: "Servizio: gestione, lingua: it\nTrilocale vuoto da un anno", created_at: new Date().toISOString() }];
  const { data, error } = await db.from("sito_owner_leads").select("*").order("created_at", { ascending: false }).limit(300);
  if (error) throw error;
  return data as OwnerLead[];
}
